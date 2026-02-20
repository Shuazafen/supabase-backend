import { Client } from 'pg';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
dotenv.config();

async function applyMigration() {
    const client = new Client({
        connectionString: process.env.DATABASE_URL,
        ssl: { rejectUnauthorized: false }
    });

    const migrationFile = path.join(process.cwd(), 'supabase/migrations/20260112161000_create_events_table.sql');
    const sql = fs.readFileSync(migrationFile, 'utf8');

    try {
        await client.connect();
        console.log("Applying migration...");
        await client.query(sql);
        console.log("Migration applied successfully.");
    } catch (err) {
        console.error("Error applying migration:", err);
    } finally {
        await client.end();
    }
}
applyMigration();
