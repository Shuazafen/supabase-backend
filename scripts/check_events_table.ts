import { Client } from 'pg';
import dotenv from 'dotenv';
dotenv.config();

import { writeFileSync } from 'fs';

async function checkEventsTable() {
    const client = new Client({
        connectionString: process.env.DATABASE_URL,
        ssl: { rejectUnauthorized: false }
    });
    try {
        await client.connect();
        const res = await client.query(`
            SELECT column_name, data_type 
            FROM information_schema.columns
            WHERE table_schema = 'public' 
            AND table_name = 'events';
        `);

        const existingColumns = res.rows.map(r => r.column_name);
        const requiredColumns = ['title', 'date', 'time', 'location', 'description'];
        const missingColumns = requiredColumns.filter(c => !existingColumns.includes(c));

        const output = {
            existingColumns,
            missingColumns
        };

        writeFileSync('events_check_output.json', JSON.stringify(output, null, 2));
        console.log("Done writing output.");
    } catch (err) {
        console.error("Error:", err);
    } finally {
        await client.end();
    }
}
checkEventsTable();
