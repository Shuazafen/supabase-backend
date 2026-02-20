import { Client } from 'pg';
import dotenv from 'dotenv';
dotenv.config();

async function checkTriggers() {
    const client = new Client({
        connectionString: process.env.DATABASE_URL,
        ssl: { rejectUnauthorized: false }
    });

    try {
        await client.connect();

        console.log("Checking triggers on 'courses' table...");
        const triggers = await client.query(`
            SELECT trigger_name, event_manipulation, action_statement
            FROM information_schema.triggers 
            WHERE event_object_table = 'courses'
            AND event_object_schema = 'public';
        `);

        if (triggers.rows.length === 0) {
            console.log("No triggers found on 'courses' table.");
        } else {
            console.log("Triggers found:");
            triggers.rows.forEach(row => {
                console.log(`- ${row.trigger_name} (${row.event_manipulation})`);
                console.log(`  Action: ${row.action_statement}`);
            });
        }

        console.log("\nChecking triggers on 'course_configurations' table...");
        const configTriggers = await client.query(`
            SELECT trigger_name, event_manipulation, action_statement
            FROM information_schema.triggers 
            WHERE event_object_table = 'course_configurations'
            AND event_object_schema = 'public';
        `);

        if (configTriggers.rows.length === 0) {
            console.log("No triggers found on 'course_configurations' table.");
        } else {
            console.log("Triggers found:");
            configTriggers.rows.forEach(row => {
                console.log(`- ${row.trigger_name} (${row.event_manipulation})`);
            });
        }

        console.log("\nChecking all functions that reference 'course_configurations'...");
        const funcs = await client.query(`
            SELECT routine_name, routine_definition
            FROM information_schema.routines
            WHERE routine_definition ILIKE '%course_configurations%'
            AND routine_schema = 'public';
        `);

        if (funcs.rows.length === 0) {
            console.log("No functions reference 'course_configurations'.");
        } else {
            console.log("Functions found:");
            funcs.rows.forEach(row => {
                console.log(`- ${row.routine_name}`);
                console.log(`  ${row.routine_definition?.substring(0, 200)}...`);
            });
        }

    } catch (err) {
        console.error("Error:", err);
    } finally {
        await client.end();
    }
}
checkTriggers();
