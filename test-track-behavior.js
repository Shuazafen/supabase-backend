
import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
import fs from "fs";

// Load env vars
dotenv.config();

// Configuration
// Try to load from .env file if not in process.env
const SUPABASE_URL = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.VITE_SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    console.error("Error: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in .env or environment.");
    // Attempt to read .env manually if dotenv didn't pick it up or it's named differently
    process.exit(1);
}

const FUNCTION_URL = `${SUPABASE_URL}/functions/v1/track-behavior`;
// Function usage often requires the anon key or service role key in Authorization header
// For Admin/Service level tasks, Service Role Key is best.

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

async function testTrackBehavior() {
    const testEmail = `test.behavior.${Date.now()}@example.com`;
    const behaviorType = "view_pricing";
    const scoreValue = 10;

    console.log(`Testing track-behavior for ${testEmail}...`);
    console.log(`Target URL: ${FUNCTION_URL}`);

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
                // Use Service Role Key to bypass any RLS on the function side if feasible, 
                // or Anon Key if testing public access. 
                // The function checks for 'authorization' header.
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
        console.log("✅ Behavior record found (full data):", JSON.stringify(behaviorData, null, 2));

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
        process.exit(1);
    }
}

testTrackBehavior();
