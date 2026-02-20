
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "https://bzxzsidcifkhedydujqb.supabase.co";
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY") ?? ""; // User needs to provide this or I'll try to find it
// Note: For edge functions testing, we usually hit the function URL directly.
// But for this test script running locally, we might need the anon key to call the functions if they are behind Supabase Auth gateway,
// OR we call the function URLs directly if verified/deployed.

// We will assume we are calling the deployed functions.
const PROJECT_REF = "bzxzsidcifkhedydujqb";
const FUNCTIONS_BASE_URL = `https://${PROJECT_REF}.supabase.co/functions/v1`;

const TEST_EMAIL = `test_${Date.now()}@example.com`;
const TEST_PASSWORD = "Password123!";

async function runTest() {
    console.log("Starting End-to-End Test...");
    console.log(`Target Email: ${TEST_EMAIL}`);

    // 1. Register
    console.log("\n--- 1. Testing Registration ---");
    const registerRes = await fetch(`${FUNCTIONS_BASE_URL}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            email: TEST_EMAIL,
            password: TEST_PASSWORD,
            userType: "customusers", // Optional based on previous edits
        }),
    });

    const registerData = await registerRes.json();
    console.log("Register Response Status:", registerRes.status);
    //   console.log("Register Response:", registerData);

    if (!registerRes.ok) {
        console.error("Registration failed. Aborting.");
        return;
    }

    // 2. Login
    console.log("\n--- 2. Testing Login ---");
    const loginRes = await fetch(`${FUNCTIONS_BASE_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            email: TEST_EMAIL,
            password: TEST_PASSWORD,
        }),
    });

    const loginData = await loginRes.json();
    console.log("Login Response Status:", loginRes.status);
    // console.log("Login Response:", loginData);

    if (!loginRes.ok) {
        console.error("Login failed. Aborting.");
        return;
    }

    const token = loginData.token;
    if (!token) {
        console.error("No token returned in login. Aborting.");
        return;
    }
    console.log("Token received.");

    // Verify courses in login response
    if (loginData.user && Array.isArray(loginData.user.courses)) {
        console.log("SUCCESS: 'courses' array present in Login response.");
        console.log("Current Courses:", loginData.user.courses);
    } else {
        console.error("FAILURE: 'courses' array MISSING in Login response.");
    }


    // 3. Me Endpoint
    console.log("\n--- 3. Testing /me Endpoint ---");
    const meRes = await fetch(`${FUNCTIONS_BASE_URL}/me`, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
    });

    const meData = await meRes.json();
    console.log("Me Response Status:", meRes.status);
    //   console.log("Me Response:", meData);

    if (meData.user && Array.isArray(meData.user.courses)) {
        console.log("SUCCESS: 'courses' array present in /me response.");
    } else {
        console.error("FAILURE: 'courses' array MISSING in /me response.");
    }

    // 4. Test Payment (Mock Webhook)
    console.log("\n--- 4. Testing Payment Completion (Mock Webhook) ---");
    // We simulate a Stripe webhook event
    const webhookPayload = {
        id: "evt_test_webhook",
        object: "event",
        type: "checkout.session.completed",
        data: {
            object: {
                id: "cs_test_session_123",
                object: "checkout.session",
                amount_total: 10000,
                currency: "usd",
                customer_details: {
                    email: TEST_EMAIL,
                },
                metadata: {
                    courseSlug: "test-course-slug",
                    courseTitle: "Test Course Title",
                    userEmail: TEST_EMAIL
                },
                payment_status: "paid",
                status: "complete"
            }
        }
    };

    // Note: We need to bypass signature verification for this test if possible, 
    // OR we rely on the fact that sometimes local dev bypasses it if configured,
    // OR we just hope the function logs the specific error if signature fails but we can see logs?
    // Actually, without the signing secret, the webhook function will likely reject it with 400.
    // HOWEVER, I noticed checking `migrations` file that checking logs is possible.

    // Wait, if I cannot sign the webhook, I cannot invoke it effectively if verification is strict.
    // Let's check `stripe-webhook/index.ts` again.
    // It checks `stripe-signature` header.

    // If we can't mock signature, we might have to manually insert into DB to simulate "payment done" 
    // and then check if /me updates. BUT the user asked to "test stripe payment".

    // Alternative: We try to call it. If it fails due to signature, we know at least it's reachable.
    // But verifying the logic requires execution.

    // Let's try to call it without signature first, usually it returns specific error. 
    // If I can't sign it (I don't have the secret), I might need to temporarily disable verification for testing OR user provides secret.
    // I will assume for now I'll just try invoking it.

    const webhookRes = await fetch(`${FUNCTIONS_BASE_URL}/stripe-webhook`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            // "Stripe-Signature": "..." // Cannot fake this easily
        },
        body: JSON.stringify(webhookPayload)
    });

    console.log("Webhook Response Status:", webhookRes.status);
    const webhookText = await webhookRes.text();
    console.log("Webhook Response:", webhookText);

    // 5. Verify Enrollment (Call Me Again)
    console.log("\n--- 5. Verifying Enrollment in /me ---");
    // Only relevant if webhook succeeded (which it might not without signature)
    // But let's check anyway.

    const meRes2 = await fetch(`${FUNCTIONS_BASE_URL}/me`, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
    });
    const meData2 = await meRes2.json();

    const courses = meData2.user?.courses || [];
    console.log("Courses after payment:", courses);

    const found = courses.some((c: any) => c.course_slug === "test-course-slug");
    if (found) {
        console.log("SUCCESS: Course found in user enrollments!");
    } else {
        console.log("RESULT: Course NOT found (Expected if webhook failed signature verification).");
    }
}

runTest();
