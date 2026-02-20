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

        console.log("Checking columns for 'courses' table...");
        const res = await client.query(`
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name = 'courses' 
            AND table_schema = 'public'
            ORDER BY column_name;
        `);

        console.log("Columns found:");
        res.rows.forEach(row => console.log(`- ${row.column_name}`));

    } catch (err) {
        console.error("Error checking columns:", err);
    } finally {
        await client.end();
    }
}
checkColumns();
