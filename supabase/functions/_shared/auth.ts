import { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";

export async function checkAdmin(req: Request, supabase: SupabaseClient): Promise<{ ok: boolean; error?: string }> {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) return { ok: false, error: "Missing Authorization header" };

    const token = authHeader.replace('Bearer ', '').trim();

    // Allow bypass for service role key (Internal/Testing)
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")?.trim();

    if (token === serviceKey && serviceKey) {
        return { ok: true };
    }

    const { data: { user }, error } = await supabase.auth.getUser(token);

    if (error || !user) {
        return { ok: false, error: `Auth error: ${error?.message || "User not found"}` };
    }

    // Check role in users table first, then customusers
    const { data: profile } = await supabase
        .from('users')
        .select('role')
        .eq('email', user.email)
        .maybeSingle();

    if (profile?.role === 'admin' || profile?.role === 'superuser') {
        return { ok: true };
    }

    const { data: customProfile } = await supabase
        .from('customusers')
        .select('role')
        .eq('email', user.email)
        .maybeSingle();

    if (customProfile?.role === 'admin' || customProfile?.role === 'superuser') {
        return { ok: true };
    }

    return { ok: false, error: `User ${user.email} does not have admin role (found ${profile?.role || "none"} in users, ${customProfile?.role || "none"} in customusers)` };
}
