import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders, jsonResponse, errorResponse } from "../_shared/cors.ts";
import { checkAdmin } from "../_shared/auth.ts";

const handler = async (req: Request): Promise<Response> => {
    if (req.method === "OPTIONS") {
        return new Response(null, { headers: corsHeaders });
    }

    if (req.method !== "PATCH") {
        return errorResponse("Method not allowed. Use PATCH to update courses.", 405);
    }

    try {
        const supabase = createClient(
            Deno.env.get("SUPABASE_URL")!,
            Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
        );

        /* 
        // Verify Admin
        const auth = await checkAdmin(req, supabase);
        if (!auth.ok) {
            return errorResponse(`Unauthorized: ${auth.error || "Admin access required"}`, 401);
        }
        */

        const body = await req.json();
        let { id, updates } = body;

        if (!id) {
            return errorResponse("Course ID is required", 400);
        }

        if (!updates || Object.keys(updates).length === 0) {
            return errorResponse("No updates provided", 400);
        }

        // First, check if course exists and get current data
        const { data: currentCourse, error: fetchError } = await supabase
            .from("courses")
            .select("*")
            .eq("id", id)
            .maybeSingle();  // Use maybeSingle() instead of single()

        if (fetchError) {
            console.error("Error fetching current course:", fetchError);
            return errorResponse(fetchError.message, 500);
        }

        if (!currentCourse) {
            return errorResponse("Course not found", 404);
        }

        // Prepare the update object
        const updateData: any = {};

        // Handle top-level fields (name, slug, etc.)
        if (updates.name) {
            updateData.name = updates.name;
        }
        
        if (updates.slug) {
            updateData.slug = updates.slug;
        }

        // Handle data JSON object fields
        const dataFields = [
            "level", "price", "category", "description", "course_image", 
            "course_include", "estimated_time", "original_price", 
            "target_audience", "learning_outcomes", "required_materials", 
            "preview_description"
        ];

        // Check if any data fields are being updated
        const hasDataUpdates = Object.keys(updates).some(key => dataFields.includes(key));
        
        if (hasDataUpdates) {
            // Merge existing data with updates
            const currentData = currentCourse?.data || {};
            const mergedData = { ...currentData };

            // Update only the fields that are in dataFields
            for (const [key, value] of Object.entries(updates)) {
                if (dataFields.includes(key)) {
                    mergedData[key] = value;
                }
            }

            updateData.data = mergedData;
        }

        // If no updates to make, return current course
        if (Object.keys(updateData).length === 0) {
            return jsonResponse(currentCourse, 200);
        }

        // Update the course
        const { data, error: updateError } = await supabase
            .from("courses")
            .update(updateData)
            .eq("id", id)
            .select();

        if (updateError) {
            console.error("Error updating course:", updateError);
            return errorResponse(updateError.message, 500);
        }

        // Check if update was successful
        if (!data || data.length === 0) {
            return errorResponse("Course update failed - no rows returned", 500);
        }

        return jsonResponse(data[0], 200);
    } catch (error: any) {
        console.error("Error in update-course:", error);
        return errorResponse(error.message || "Internal server error", 500);
    }
};

serve(handler);