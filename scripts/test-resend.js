
// Scripts to test the send-email Edge Function
// Usage: node scripts/test-resend.js

const SUPABASE_PROJECT_REF = "bzxzsidcifkhedydujqb"; // Found in config.toml
const FUNCTIONS_BASE_URL = `https://${SUPABASE_PROJECT_REF}.supabase.co/functions/v1`;

// NOTE: You need a valid JWT (Anon key mostly works if verify_jwt=true but RLS is not involved, 
// but for functions verify_jwt verifies the signature of the Authorization header).
// If you are testing locally, you might need to use the local URL.
// Uncomment the line below for local testing with supabase start
// const FUNCTIONS_BASE_URL = "http://localhost:54321/functions/v1"; 

const ANON_KEY = process.env.SUPABASE_ANON_KEY || "YOUR_ANON_KEY_HERE";
// Best practice: Set SUPABASE_ANON_KEY env var or replace above.

const TEST_EMAIL = "test@example.com"; // Replace with your allowed test email if Resend is in sandbox mode

async function testSendEmail() {
    console.log("Testing send-email Function...");

    try {
        const res = await fetch(`${FUNCTIONS_BASE_URL}/send-email`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${ANON_KEY}`
            },
            body: JSON.stringify({
                to: TEST_EMAIL,
                subject: "Test Email from Supabase Edge Function",
                html: "<h1>It Works!</h1><p>This is a test email sent from the send-email Edge Function.</p>",
                text: "It Works! This is a test email sent from the send-email Edge Function."
            })
        });

        const data = await res.json();
        console.log("Response Status:", res.status);
        console.log("Response Body:", JSON.stringify(data, null, 2));

        if (res.ok) {
            console.log("\nSUCCESS: Email sent successfully!");
        } else {
            console.error("\nFAILURE: Failed to send email.");
        }

    } catch (error) {
        console.error("Error executing request:", error);
    }
}

testSendEmail();
