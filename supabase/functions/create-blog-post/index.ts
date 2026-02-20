import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders, jsonResponse, errorResponse } from "../_shared/cors.ts";

const handler = async (req: Request): Promise<Response> => {
    if (req.method === "OPTIONS") {
        return new Response(null, { headers: corsHeaders });
    }

    if (req.method !== "POST") {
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
                // If key already exists (array), convert to array of strings
                // We handle 'tags' specially below if needed, but for generic
                if (body[key]) {
                    if (!Array.isArray(body[key])) {
                        body[key] = [body[key]];
                    }
                    body[key].push(value.toString());
                } else {
                    body[key] = value.toString();
                }
            }

            // Handle booleans manually as form data sends strings "true"/"false"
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

        // Validation
        const requiredFields = ["title", "slug", "content"];
        for (const field of requiredFields) {
            if (!body[field]) {
                return errorResponse(`${field} is required`, 400);
            }
        }

        // Insert into blogs table (using status and data columns)
        // Mapping:
        // is_published -> status ('published' or 'draft')
        // other fields -> data jsonb column (and direct columns if they match)

        // Construct the record
        const status = body.is_published ? "published" : "draft";

        const blogData = {
            slug: body.slug,
            title: body.title,
            content: body.content,
            excerpt: body.excerpt,
            featured_image_url: body.featured_image_url,
            author_name: body.author_name || "Titans Careers Team",
            category: body.category,
            tags: body.tags || [],
            published_at: body.is_published ? (body.published_at || new Date().toISOString()) : null,
            meta_title: body.meta_title,
            meta_description: body.meta_description,
        };

        const { data, error } = await supabase
            .from("blogs")
            .insert({
                slug: body.slug,
                title: body.title,
                status: status,
                data: blogData // Store everything in data as backup/structure
            })
            .select()
            .single();

        if (error) {
            console.error("Error creating blog post:", error);
            // Handle unique constraint violation for slug
            if (error.code === "23505") {
                return errorResponse("A blog post with this slug already exists", 409);
            }
            return errorResponse(error.message, 500);
        }

        return jsonResponse(data, 201);
    } catch (error: any) {
        console.error("Error in create-blog-post:", error);
        return errorResponse(error.message || "Internal server error", 500);
    }
};

serve(handler);
