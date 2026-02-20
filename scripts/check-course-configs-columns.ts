import { Client } from 'pg';
import dotenv from 'dotenv';
dotenv.config();

async function checkColumns() {
    const client = new Client({
        connectionString: process.env.DATABASE_URL,
        ssl: { rejectUnauthorized: false }
    });

    try {
        await client.connect();

        console.log("Checking columns for 'course_configurations' table...");
        const res = await client.query(`
            SELECT column_name, data_type
            FROM information_schema.columns 
            WHERE table_name = 'course_configurations' 
            AND table_schema = 'public'
            ORDER BY ordinal_position;
        `);

        if (res.rows.length === 0) {
            console.log("Table 'course_configurations' does not exist or has no columns.");
        } else {
            console.log("Columns found:");
            res.rows.forEach(row => console.log(`- ${row.column_name} (${row.data_type})`));
        }

    } catch (err) {
        console.error("Error checking columns:", err);
    } finally {
        await client.end();
    }
}
checkColumns();
