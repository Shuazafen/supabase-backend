import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders, jsonResponse, errorResponse } from "../_shared/cors.ts";


const handler = async (req: Request): Promise<Response> => {
    if (req.method === "OPTIONS") {
        return new Response(null, { headers: corsHeaders });
    }

    if (req.method !== "POST") {
        return errorResponse("Method not allowed. Use POST to create courses.", 405);
    }

    try {
        const supabase = createClient(
            Deno.env.get("SUPABASE_URL")!,
            Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
        );



        const body = await req.json();

        // Basic validation
        if (!body.title && !body.name) {
            return errorResponse("Title or name is required", 400);
        }

        // Generate slug from title if not provided
        if (!body.slug && body.title) {
            body.slug = body.title
                .toLowerCase()
                .replace(/[^\w\s]/g, '')  // Remove special characters
                .replace(/\s+/g, '-')      // Replace spaces with hyphens
                .replace(/-+/g, '-')       // Replace multiple hyphens with single
                .trim();
        }

        // Prepare the course data structure
        const courseData: any = {
            // Top-level fields
            name: body.name || body.title,  // Use name if provided, otherwise title
            slug: body.slug,
        };

        // Handle fields that go into the data JSON object
        const dataFields = [
            "level", "price", "category", "description", "course_image",
            "course_include", "estimated_time", "original_price",
            "target_audience", "learning_outcomes", "required_materials",
            "preview_description"
        ];

        // Build the data object
        const dataObject: any = {};

        // Map title to description if no description provided (optional)
        if (body.title && !body.description) {
            dataObject.description = body.title;
        }

        // Populate data object with allowed fields
        for (const field of dataFields) {
            if (body[field] !== undefined) {
                dataObject[field] = body[field];
            }
        }

        // Only add data object if it has content
        if (Object.keys(dataObject).length > 0) {
            courseData.data = dataObject;
        }

        // Add timestamps
        courseData.created_at = new Date().toISOString();
        courseData.updated_at = new Date().toISOString();

        console.log("Inserting course with data:", JSON.stringify(courseData, null, 2));

        const { data, error } = await supabase
            .from("courses")
            .insert(courseData)
            .select()
            .maybeSingle();  // Use maybeSingle() to avoid "Cannot coerce" error

        if (error) {
            console.error("Error creating course:", error);
            return errorResponse(error.message, 500);
        }

        if (!data) {
            return errorResponse("Course creation failed - no data returned", 500);
        }

        return jsonResponse(data, 201);
    } catch (error: any) {
        console.error("Error in create-course:", error);
        return errorResponse(error.message || "Internal server error", 500);
    }
};

serve(handler);