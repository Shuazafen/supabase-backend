
const SUPABASE_URL = "https://bzxzsidcifkhedydujqb.supabase.co";
const WEBHOOK_URL = `${SUPABASE_URL}/functions/v1/stripe-webhook`;

async function simulateWebhook() {
    console.log("----------------------------------------------------------------");
    console.log("             MOCK STRIPE WEBHOOK SIMULATION                     ");
    console.log("----------------------------------------------------------------");

    // Corrected newest ID from DB
    const mockPayload = {
        type: "checkout.session.completed",
        data: {
            object: {
                id: "cs_mock_" + Math.random().toString(36).substring(7),
                customer_details: {
                    email: "newtest@example.com"
                },
                amount_total: 79900,
                metadata: {
                    courseSlug: "aml-crypto-compliance",
                    courseTitle: "AML/KYC Compliance",
                    paymentIntentId: "bbe1abf3-4808-4903-8cfb-bbe7884ec811"
                }
            }
        }
    };

    console.log("Sending mock webhook payload to:", WEBHOOK_URL);

    const response = await fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(mockPayload)
    });

    const result = await response.json();
    console.log("FULL RESPONSE:", JSON.stringify(result, null, 2));
}

simulateWebhook();
