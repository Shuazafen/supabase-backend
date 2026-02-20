import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders, jsonResponse, errorResponse } from "../_shared/cors.ts";

const handler = async (req: Request): Promise<Response> => {
    if (req.method === "OPTIONS") {
        return new Response(null, { headers: corsHeaders });
    }

    if (req.method !== "DELETE") {
        return errorResponse("Method not allowed", 405);
    }

    try {
        const supabase = createClient(
            Deno.env.get("SUPABASE_URL")!,
            Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
        );

        const url = new URL(req.url);
        let id = url.searchParams.get("id");

        if (!id) {
            // Try body
            try {
                const body = await req.json();
                if (body && body.id) {
                    id = body.id;
                }
            } catch (e) {
                // Ignore json parse error if body is empty
            }
        }

        if (!id) {
            return errorResponse("Blog ID is required", 400);
        }

        return await deleteById(supabase, id);

    } catch (error: any) {
        console.error("Error in delete-blog:", error);
        return jsonResponse({
            error: error.message || "Internal server error",
            details: error
        }, 500);
    }
};

async function deleteById(supabase: any, id: string) {
    const { error } = await supabase
        .from("blogs")
        .delete()
        .eq("id", id);

    if (error) {
        console.error("Error deleting blog by id:", error);
        return jsonResponse({
            error: error.message,
            details: error
        }, 500);
    }

    return jsonResponse({ message: "Blog deleted successfully" });
}

serve(handler);
