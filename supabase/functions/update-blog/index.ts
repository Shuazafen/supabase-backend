import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders, jsonResponse, errorResponse } from "../_shared/cors.ts";

const handler = async (req: Request): Promise<Response> => {
    if (req.method === "OPTIONS") {
        return new Response(null, { headers: corsHeaders });
    }

    if (req.method !== "PUT" && req.method !== "PATCH") {
        return errorResponse("Method not allowed", 405);
    }

    try {
        const supabase = createClient(
            Deno.env.get("SUPABASE_URL")!,
            Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
        );

        let body: any = {};
        const contentType = req.headers.get("content-type") || "";

        if (contentType.includes("application/json")) {
            body = await req.json();
        } else if (contentType.includes("multipart/form-data") || contentType.includes("application/x-www-form-urlencoded")) {
            const formData = await req.formData();
            body = {};
            for (const [key, value] of formData.entries()) {
                // For update, keys are optional, but if present, parse them.
                if (body[key]) {
                    if (!Array.isArray(body[key])) {
                        body[key] = [body[key]];
                    }
                    body[key].push(value.toString());
                } else {
                    body[key] = value.toString();
                }
            }

            // Handle booleans manually
            if (body.is_published === "true") body.is_published = true;
            if (body.is_published === "false") body.is_published = false;

            // Handle tags if it came as a single string "tag1, tag2"
            if (typeof body.tags === "string" && body.tags.includes(",")) {
                body.tags = body.tags.split(",").map((t: string) => t.trim());
            } else if (typeof body.tags === "string") {
                body.tags = [body.tags];
            }
        } else {
            return errorResponse("Unsupported Content-Type", 400);
        }

        // Identifier: id or slug
        const id = body.id;
        const currentSlug = body.old_slug || body.slug; // If slug is changing, we need the old one to find it, or id.

        if (!id && !currentSlug) {
            return errorResponse("Blog ID or Slug is required to update", 400);
        }

        let query = supabase.from("blogs").select("*").single();
        if (id) {
            query = supabase.from("blogs").select("*").eq("id", id).single();
        } else {
            // Try to find by direct slug column or data->>slug
            // For update, it is safer to find the record first to get its ID
            const { data: foundBlog, error: findError } = await supabase
                .from("blogs")
                .select("id, data")
                .or(`slug.eq.${currentSlug},data->>slug.eq.${currentSlug}`)
                .limit(1)
                .single();

            if (findError || !foundBlog) {
                return errorResponse("Blog not found", 404);
            }
            query = supabase.from("blogs").select("*").eq("id", foundBlog.id).single();
        }

        // Fetch current data to merge
        const { data: currentBlog, error: fetchError } = await query;

        if (fetchError || !currentBlog) {
            return errorResponse("Blog not found", 404);
        }

        // Prepare updates
        const updates: any = {};
        const currentData = currentBlog.data || {};
        const newData = { ...currentData }; // Start with existing data

        // Fields to update potentially
        const fields = ["title", "slug", "content", "excerpt", "featured_image_url", "author_name", "category", "tags", "meta_title", "meta_description", "published_at"];

        for (const field of fields) {
            if (body[field] !== undefined) {
                updates[field] = body[field]; // Update direct column if it exists (Supabase ignores extra fields in update object usually if strict, but let's be careful)
                newData[field] = body[field]; // Update data JSON
            }
        }

        // Handle status/is_published
        if (body.is_published !== undefined) {
            const status = body.is_published ? "published" : "draft";
            updates.status = status;
            newData.status = status; // Keep sync

            if (body.is_published && !newData.published_at) {
                newData.published_at = new Date().toISOString();
                updates.published_at = newData.published_at;
            }
        } else if (body.status) {
            updates.status = body.status;
            newData.status = body.status;
        }

        // Clean up updates object to only include valid columns for 'blogs' table if we knew them strictly.
        // Assuming 'blogs' has: id, slug, title, content, excerpt, category, status, data, created_at
        // We will put everything in 'data' and also update specific columns we know exist.

        const safeUpdates: any = {
            data: newData,
            updated_at: new Date().toISOString(),
        };

        // Map known columns
        if (updates.slug) safeUpdates["slug"] = updates.slug;
        if (updates.title) safeUpdates["title"] = updates.title;
        if (updates.status) safeUpdates["status"] = updates.status;

        const { data: updatedBlog, error: updateError } = await supabase
            .from("blogs")
            .update(safeUpdates)
            .eq("id", currentBlog.id)
            .select()
            .single();

        if (updateError) {
            console.error("Error updating blog:", updateError);
            if (updateError.code === "23505") {
                return errorResponse("Slug already exists", 409);
            }
            return errorResponse(updateError.message, 500);
        }

        return jsonResponse(updatedBlog);

    } catch (error: any) {
        console.error("Error in update-blog:", error);
        return errorResponse(error.message || "Internal server error", 500);
    }
};

serve(handler);
