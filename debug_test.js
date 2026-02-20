
import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

const SUPABASE_URL = "https://bzxzsidcifkhedydujqb.supabase.co";
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

async function runDebug() {
    const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

    console.log("Invoking create-checkout-session...");

    const { data, error } = await supabase.functions.invoke('create-checkout-session', {
        body: {
            courseSlug: "test-course",
            courseTitle: "Test Course",
            price: 10,
            userEmail: "test@example.com"
        }
    });

    const report = {
        timestamp: new Date().toISOString(),
        data,
        error: error ? {
            message: error.message,
            name: error.name,
            status: error.status,
            context: error.context ? "Context exists" : "No context"
        } : null
    };

    if (error && error.context) {
        try {
            report.contextBody = await error.context.text();
        } catch (e) {
            report.contextBody = "Could not read body";
        }
    }

    fs.writeFileSync('debug_report.json', JSON.stringify(report, null, 2));
    console.log("Debug report written to debug_report.json");
}

runDebug();
