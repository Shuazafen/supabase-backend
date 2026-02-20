import { Client } from 'pg';
import dotenv from 'dotenv';
dotenv.config();

async function reloadSchema() {
    const client = new Client({
        connectionString: process.env.DATABASE_URL,
        ssl: { rejectUnauthorized: false }
    });

    try {
        await client.connect();
        console.log("Sending reload schema notification to PostgREST...");
        await client.query("NOTIFY pgrst, 'reload schema'");
        console.log("Notification sent successfully.");
    } catch (err) {
        console.error("Error reloading schema:", err);
    } finally {
        await client.end();
    }
}
reloadSchema();
