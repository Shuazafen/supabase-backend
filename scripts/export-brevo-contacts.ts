/**
 * Script to export contacts from a Brevo list to CSV
 * 
 * Usage:
 * deno run --allow-net --allow-env --allow-write scripts/export-brevo-contacts.ts <list_id>
 * 
 * Example:
 * deno run --allow-net --allow-env --allow-write scripts/export-brevo-contacts.ts 2
 */

const BREVO_API_URL = "https://api.brevo.com/v3";

interface BrevoContact {
    email: string;
    id: number;
    emailBlacklisted: boolean;
    smsBlacklisted: boolean;
    createdAt: string;
    modifiedAt: string;
    attributes: Record<string, any>;
    listIds: number[];
}

interface BrevoContactsResponse {
    contacts: BrevoContact[];
    count: number;
}

async function fetchContactsFromList(apiKey: string, listId: number, limit = 500, offset = 0): Promise<BrevoContact[]> {
    const url = `${BREVO_API_URL}/contacts/lists/${listId}/contacts?limit=${limit}&offset=${offset}`;

    const response = await fetch(url, {
        method: "GET",
        headers: {
            "Accept": "application/json",
            "api-key": apiKey,
        },
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to fetch contacts: ${response.status} - ${errorText}`);
    }

    const data: BrevoContactsResponse = await response.json();
    return data.contacts;
}

async function getAllContactsFromList(apiKey: string, listId: number): Promise<BrevoContact[]> {
    let allContacts: BrevoContact[] = [];
    let offset = 0;
    const limit = 500; // Brevo's max limit per request

    console.log(`Fetching contacts from list ${listId}...`);

    while (true) {
        const contacts = await fetchContactsFromList(apiKey, listId, limit, offset);

        if (contacts.length === 0) {
            break;
        }

        allContacts = allContacts.concat(contacts);
        console.log(`Fetched ${allContacts.length} contacts so far...`);

        if (contacts.length < limit) {
            break; // No more contacts to fetch
        }

        offset += limit;
    }

    console.log(`Total contacts fetched: ${allContacts.length}`);
    return allContacts;
}

function convertToCSV(contacts: BrevoContact[]): string {
    if (contacts.length === 0) {
        return "No contacts found";
    }

    // Collect all unique attribute keys
    const attributeKeys = new Set<string>();
    contacts.forEach(contact => {
        Object.keys(contact.attributes || {}).forEach(key => attributeKeys.add(key));
    });

    // Define CSV headers
    const headers = [
        "email",
        "id",
        "createdAt",
        "modifiedAt",
        "emailBlacklisted",
        "smsBlacklisted",
        "listIds",
        ...Array.from(attributeKeys).sort()
    ];

    // Build CSV rows
    const rows = contacts.map(contact => {
        const row: string[] = [
            escapeCsvValue(contact.email),
            contact.id.toString(),
            escapeCsvValue(contact.createdAt),
            escapeCsvValue(contact.modifiedAt),
            contact.emailBlacklisted.toString(),
            contact.smsBlacklisted.toString(),
            escapeCsvValue(contact.listIds.join(';')),
        ];

        // Add attribute values in the same order as headers
        attributeKeys.forEach(key => {
            const value = contact.attributes?.[key];
            row.push(escapeCsvValue(value !== undefined ? String(value) : ''));
        });

        return row.join(',');
    });

    // Combine headers and rows
    return [headers.join(','), ...rows].join('\n');
}

function escapeCsvValue(value: any): string {
    if (value === null || value === undefined) {
        return '';
    }

    const stringValue = String(value);

    // If the value contains comma, quote, or newline, wrap it in quotes and escape internal quotes
    if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
        return `"${stringValue.replace(/"/g, '""')}"`;
    }

    return stringValue;
}

async function main() {
    const args = Deno.args;

    if (args.length === 0) {
        console.error("Usage: deno run --allow-net --allow-env --allow-write scripts/export-brevo-contacts.ts <list_id>");
        console.error("Example: deno run --allow-net --allow-env --allow-write scripts/export-brevo-contacts.ts 2");
        Deno.exit(1);
    }

    const listId = parseInt(args[0]);
    if (isNaN(listId)) {
        console.error("Error: list_id must be a number");
        Deno.exit(1);
    }

    const apiKey = Deno.env.get("BREVO_API_KEY");
    if (!apiKey) {
        console.error("Error: BREVO_API_KEY environment variable is not set");
        Deno.exit(1);
    }

    try {
        // Fetch all contacts
        const contacts = await getAllContactsFromList(apiKey, listId);

        if (contacts.length === 0) {
            console.log("No contacts found in this list.");
            Deno.exit(0);
        }

        // Convert to CSV
        const csv = convertToCSV(contacts);

        // Generate filename with timestamp
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-').split('T')[0];
        const filename = `brevo-list-${listId}-contacts-${timestamp}.csv`;

        // Write to file
        await Deno.writeTextFile(filename, csv);

        console.log(`\n✅ Successfully exported ${contacts.length} contacts to ${filename}`);
    } catch (error) {
        console.error("Error:", error.message);
        Deno.exit(1);
    }
}

main();
