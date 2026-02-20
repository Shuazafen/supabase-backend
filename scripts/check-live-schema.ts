import { Client } from 'pg';
import dotenv from 'dotenv';
dotenv.config();

async function checkLiveSchema() {
    const client = new Client({
        connectionString: process.env.DATABASE_URL,
        ssl: { rejectUnauthorized: false }
    });

    try {
        await client.connect();

        // Check all columns in course_configurations
        console.log("=== course_configurations columns ===");
        const cols = await client.query(`
            SELECT column_name, data_type, is_nullable, column_default
            FROM information_schema.columns 
            WHERE table_name = 'course_configurations' 
            AND table_schema = 'public'
            ORDER BY ordinal_position;
        `);
        cols.rows.forEach(row => console.log(`- ${row.column_name} (${row.data_type})`));

        // Check if there's a view or materialized view that wraps course_configurations
        console.log("\n=== Views referencing course_configurations ===");
        const views = await client.query(`
            SELECT table_name, view_definition
            FROM information_schema.views
            WHERE view_definition ILIKE '%course_configurations%'
            AND table_schema = 'public';
        `);
        if (views.rows.length === 0) {
            console.log("No views reference course_configurations.");
        } else {
            views.rows.forEach(row => console.log(`- ${row.table_name}`));
        }

        // Reload PostgREST schema cache
        console.log("\n=== Reloading PostgREST schema cache ===");
        await client.query("NOTIFY pgrst, 'reload schema'");
        console.log("Schema cache reloaded.");

    } catch (err) {
        console.error("Error:", err);
    } finally {
        await client.end();
    }
}
checkLiveSchema();
