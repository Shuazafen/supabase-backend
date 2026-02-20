import { Client } from 'pg';
import dotenv from 'dotenv';
dotenv.config();

async function applyMigration() {
    const client = new Client({
        connectionString: process.env.DATABASE_URL,
        ssl: { rejectUnauthorized: false }
    });

    try {
        await client.connect();

        console.log("Adding missing columns to course_configurations...");
        await client.query(`
            ALTER TABLE public.course_configurations 
            ADD COLUMN IF NOT EXISTS start_date DATE,
            ADD COLUMN IF NOT EXISTS end_date DATE,
            ADD COLUMN IF NOT EXISTS price NUMERIC,
            ADD COLUMN IF NOT EXISTS max_students INTEGER,
            ADD COLUMN IF NOT EXISTS instructor_name TEXT,
            ADD COLUMN IF NOT EXISTS location TEXT,
            ADD COLUMN IF NOT EXISTS mode TEXT;
        `);
        console.log("Columns added successfully.");

        // Reload PostgREST schema cache
        await client.query("NOTIFY pgrst, 'reload schema'");
        console.log("PostgREST schema cache reloaded.");

        // Verify
        const cols = await client.query(`
            SELECT column_name, data_type
            FROM information_schema.columns 
            WHERE table_name = 'course_configurations' 
            AND table_schema = 'public'
            ORDER BY ordinal_position;
        `);
        console.log("\nUpdated columns:");
        cols.rows.forEach(row => console.log(`- ${row.column_name} (${row.data_type})`));

    } catch (err) {
        console.error("Error:", err);
    } finally {
        await client.end();
    }
}
applyMigration();
