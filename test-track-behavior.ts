
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// Configuration
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const FUNCTION_URL = `${SUPABASE_URL}/functions/v1/track-behavior`;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    console.error("Error: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set.");
    Deno.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

async function testTrackBehavior() {
    const testEmail = `test.behavior.${Date.now()}@example.com`;
    const behaviorType = "view_pricing";
    const scoreValue = 10;

    console.log(`Testing track-behavior for ${testEmail}...`);

    const payload = {
        email: testEmail,
        behaviorType: behaviorType,
        scoreValue: scoreValue,
        behaviorData: { page: "pricing", duration: 120 }
    };

    try {
        // 1. Call the function
        console.log("Invoking function...");
        const response = await fetch(FUNCTION_URL, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const text = await response.text();
            throw new Error(`Function call failed: ${response.status} ${response.statusText} - ${text}`);
        }

        const data = await response.json();
        console.log("Function response:", data);

        // 2. Verify Database Changes
        console.log("Verifying database records...");

        // Check user_behaviors
        const { data: behaviorData, error: behaviorError } = await supabase
            .from("user_behaviors")
            .select("*")
            .eq("email", testEmail)
            .eq("behavior_type", behaviorType)
            .single();

        if (behaviorError) {
            throw new Error(`Failed to find behavior record: ${behaviorError.message}`);
        }
        console.log("✅ Behavior record found:", behaviorData.id);

        // Check lead_scores
        const { data: leadData, error: leadError } = await supabase
            .from("lead_scores")
            .select("*")
            .eq("email", testEmail)
            .single();

        if (leadError) {
            throw new Error(`Failed to find lead score record: ${leadError.message}`);
        }

        if (leadData.total_score !== scoreValue) {
            throw new Error(`Lead score mismatch. Expected ${scoreValue}, got ${leadData.total_score}`);
        }
        console.log("✅ Lead score record correct:", leadData.total_score);

        console.log("\nSUCCESS: User activity tracking verified!");

    } catch (err) {
        console.error("\n❌ FAILED:", err);
        Deno.exit(1);
    }
}

testTrackBehavior();
