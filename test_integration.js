
// Node.js version of the test script

// We need a polyfill for fetch if running on older Node, but Node 18+ has it.
// We'll assume Node 18+.

const SUPABASE_URL = process.env.SUPABASE_URL || "https://bzxzsidcifkhedydujqb.supabase.co";
// const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || ""; 

const PROJECT_REF = "bzxzsidcifkhedydujqb";
const FUNCTIONS_BASE_URL = `https://${PROJECT_REF}.supabase.co/functions/v1`;

const TEST_EMAIL = `test_${Date.now()}@example.com`;
const TEST_PASSWORD = "Password123!";

async function runTest() {
    console.log("Starting End-to-End Test (Node.js)...");
    console.log(`Target Email: ${TEST_EMAIL}`);

    // 1. Register
    console.log("\n--- 1. Testing Registration ---");
    try {
        const registerRes = await fetch(`${FUNCTIONS_BASE_URL}/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email: TEST_EMAIL,
                password: TEST_PASSWORD,
                username: "Test User",
                userType: "customusers",
            }),
        });

        //   console.log("Register Response Status:", registerRes.status);
        //   console.log("Login Response Status:", loginRes.status);
        //   console.log("Me Response Status:", meRes.status);
        //   console.log("Webhook Response Status:", webhookRes.status);
        // const webhookText = await webhookRes.text();
        // console.log("Webhook Response Body:", webhookText);

        if (!registerRes.ok) {
            console.error("Registration failed. Aborting.");
            const text = await registerRes.text();
            console.error("Response:", text);
            return;
        }
    } catch (err) {
        console.error("Registration Request Failed:", err);
        return;
    }

    // 2. Login
    console.log("\n--- 2. Testing Login ---");
    let token = "";
    try {
        const loginRes = await fetch(`${FUNCTIONS_BASE_URL}/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email: TEST_EMAIL,
                password: TEST_PASSWORD,
            }),
        });

        const loginData = await loginRes.json();
        // console.log("Login Response Status:", loginRes.status);

        if (!loginRes.ok) {
            console.error("Login failed. Aborting.");
            return;
        }

        token = loginData.token;
        if (!token) {
            console.error("No token returned in login. Aborting.");
            return;
        }
        console.log("Token received.");

        // Verify courses in login response
        if (loginData.user && Array.isArray(loginData.user.courses)) {
            console.log("SUCCESS: 'courses' array present in Login response.");
            console.log("Current Courses (Login):", loginData.user.courses);
        } else {
            console.error("FAILURE: 'courses' array MISSING in Login response.");
        }
    } catch (err) {
        console.error("Login Request Failed:", err);
        return;
    }


    // 3. Me Endpoint
    console.log("\n--- 3. Testing /me Endpoint ---");
    try {
        const meRes = await fetch(`${FUNCTIONS_BASE_URL}/me`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
        });

        const meData = await meRes.json();
        // console.log("Me Response Status:", meRes.status);

        if (meData.user && Array.isArray(meData.user.courses)) {
            console.log("SUCCESS: 'courses' array present in /me response.");
            console.log("Current Courses (Me):", meData.user.courses);
        } else {
            console.error("FAILURE: 'courses' array MISSING in /me response.");
            console.log("Me Data:", JSON.stringify(meData, null, 2));
        }
    } catch (err) {
        console.error("Me Request Failed:", err);
    }

    // 4. Test Payment (Mock Webhook)
    console.log("\n--- 4. Testing Payment Completion (Mock Webhook) ---");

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

    try {
        const webhookRes = await fetch(`${FUNCTIONS_BASE_URL}/stripe-webhook`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(webhookPayload)
        });

        // console.log("Webhook Response Status:", webhookRes.status);
        const webhookText = await webhookRes.text();
        console.log("Webhook Response Body:", webhookText);
    } catch (err) {
        console.error("Webhook Request Failed:", err);
    }

    // 5. Verify Enrollment (Call Me Again)
    console.log("\n--- 5. Verifying Enrollment in /me ---");
    try {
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

        const found = courses.some(c => c.course_slug === "test-course-slug");
        if (found) {
            console.log("SUCCESS: Course found in user enrollments!");
        } else {
            console.log("RESULT: Course NOT found (Possible due to signature verification failure).");
        }
    } catch (err) {
        console.error("Final Me Request Failed:", err);
    }
}

runTest();
