import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders, jsonResponse, errorResponse } from "../_shared/cors.ts";
import { uploadToS3 } from "../_shared/s3.ts";

const handler = async (req: Request): Promise<Response> => {
    // Handle CORS
    if (req.method === "OPTIONS") {
        return new Response(null, { headers: corsHeaders });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // GET: Retrieve resources
    if (req.method === "GET") {
        try {
            const url = new URL(req.url);
            const series = url.searchParams.get("series");

            let query = supabase
                .from("resources")
                .select("*")
                .order("created_at", { ascending: false });

            if (series) {
                query = query.eq("series", series);
            }

            const { data, error } = await query;

            if (error) {
                console.error("Error fetching resources:", error);
                return errorResponse(error.message, 500);
            }

            return jsonResponse(data, 200);
        } catch (error: any) {
            console.error("Error in GET /resources:", error);
            return errorResponse(error.message || "Internal server error", 500);
        }
    }

    // POST: Upload and create resource
    if (req.method === "POST") {
        try {
            const formData = await req.formData();
            const file = formData.get("file") as File;
            const title = formData.get("title") as string;
            const description = formData.get("description") as string || "";
            const series = formData.get("series") as string || null;

            if (!file) {
                return errorResponse("Missing file", 400);
            }
            if (!title) {
                return errorResponse("Missing title", 400);
            }

            // Upload to S3
            const timestamp = Date.now();
            const safeFilename = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
            const path = `resources/${timestamp}_${safeFilename}`;

            console.log(`Uploading file to S3: ${path}`);
            const fileUrl = await uploadToS3(file, path);

            // Save to Database
            const { data, error } = await supabase
                .from("resources")
                .insert({
                    title,
                    description,
                    file_url: fileUrl,
                    file_path: path,
                    file_type: file.type,
                    file_size: file.size,
                    series,
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
                })
                .select()
                .single();

            if (error) {
                console.error("Error saving resource to DB:", error);
                return errorResponse(error.message, 500);
            }

            return jsonResponse({
                success: true,
                message: "Resource uploaded and created successfully",
                data
            }, 201);

        } catch (error: any) {
            console.error("Error in POST /resources:", error);
            return errorResponse(error.message || "Internal server error", 500);
        }
    }

    return errorResponse("Method not allowed", 405);
};

serve(handler);
