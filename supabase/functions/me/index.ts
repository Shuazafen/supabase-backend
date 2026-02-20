import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders, jsonResponse } from "../_shared/cors.ts";
import { requireAuth } from "../_shared/auth-middleware.ts";

const handler = async (req: Request): Promise<Response> => {
    if (req.method === "OPTIONS") {
        return new Response(null, { headers: corsHeaders });
    }

    // Verify authentication
    const authResult = await requireAuth(req);

    // If authResult is a Response, it means authentication failed
    // authResult is the authenticated user
    const user = authResult;

    // Initialize Supabase client to fetch enrollments
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Fetch enrollments
    const { data: enrollments } = await supabase
        .from("enrollments")
        .select("course_slug, course_title")
        .eq("customer_email", user.email);

    return jsonResponse({
        message: "You are authenticated!",
        user: {
            id: user.id,
            email: user.email,
            username: user.username,
            role: user.role,
            courses: enrollments || []
        }
    });
};

serve(handler);
