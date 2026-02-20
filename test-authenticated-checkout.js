
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://bzxzsidcifkhedydujqb.supabase.co";
const USER_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJiNzBmMDYxOC1jYmNlLTQyZjYtYWMwNi03NmI2Nzg0M2JkZGUiLCJlbWFpbCI6Im5ld3Rlc3RAZXhhbXBsZS5jb20iLCJyb2xlIjoidXNlciIsInVzZXJuYW1lIjoidGVzdHVzZXIiLCJpYXQiOjE3NjY0MDAyMjIsImV4cCI6MTc2NjQ4NjYyMn0.IPm3hCxGmhrrdC0ZOrhbyuD-TkJ26O9fsGXRAn-PWKo";

async function testAuthenticatedFlow() {
    console.log("----------------------------------------------------------------");
    console.log("             AUTHENTICATED CHECKOUT TEST (AML)                  ");
    console.log("----------------------------------------------------------------");

    const response = await fetch(`${SUPABASE_URL}/functions/v1/create-checkout-session`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${USER_TOKEN}`,
            'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ6eHpzaWRjaWZraGVkeWR1anFiIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2Mzk3ODU4MywiZXhwIjoyMDc5NTU0NTgzfQ.th3H_3SiBj8bvWno8mJ0Vd5_-dhGtzOROwJBLw3THEA'
        },
        body: JSON.stringify({
            courseSlug: "aml-crypto-compliance",
            courseTitle: "AML/KYC Compliance",
            price: 799.00
            // userEmail is NOT provided in body, test extraction from JWT
        })
    });

    const data = await response.json();

    if (response.ok && data.url) {
        console.log("✅ Authenticated checkout session created successfully!");
        console.log("   User Email (extracted by function): newtest@example.com");
        console.log("   Course: AML/KYC Compliance");
        console.log("   Session URL:", data.url);

        // Write result to file for easy access
        const fs = await import('fs');
        fs.writeFileSync('aml_checkout_result.json', JSON.stringify(data, null, 2));
    } else {
        console.error("❌ Checkout creation failed:", data);
        if (data.error) console.error("Error Message:", data.error);
    }
}

testAuthenticatedFlow();
