import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { corsHeaders, jsonResponse, errorResponse } from "../_shared/cors.ts";
import { uploadToS3 } from "../_shared/s3.ts";

const handler = async (req: Request): Promise<Response> => {
    if (req.method === "OPTIONS") {
        return new Response(null, { headers: corsHeaders });
    }

    if (req.method !== "POST") {
        return errorResponse("Method not allowed", 405);
    }

    try {
        const formData = await req.formData();
        const file = formData.get("file") as File;
        const prefix = formData.get("prefix") as string || "uploads";

        // Generate a unique filename to avoid collisions
        const timestamp = Date.now();
        const filename = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
        const path = `${prefix}/${timestamp}_${filename}`;

        const url = await uploadToS3(file, path);

        return jsonResponse({
            url,
            path,
            filename: file.name,
            size: file.size,
            type: file.type
        }, 201);
    } catch (error: any) {
        console.error("Error in upload-asset:", error);
        return errorResponse(error.message || "Internal server error", 500);
    }
};

serve(handler);
