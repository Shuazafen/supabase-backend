import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL!;
const supabaseKey = process.env.VITE_SUPABASE_SERVICE_ROLE_KEY!;

console.log("Supabase URL:", supabaseUrl);
console.log("Supabase Key (masked):", supabaseKey.substring(0, 10) + "...");

const supabase = createClient(supabaseUrl, supabaseKey);

async function testUpdateCourse() {
    console.log("Fetching a course for testing...");
    const { data: course, error: fetchError } = await supabase
        .from('courses')
        .select('*')
        .limit(1)
        .single();

    if (fetchError || !course) {
        console.error("No course found to test with:", fetchError);
        return;
    }

    console.log(`Testing update for course: ${course.title} (${course.id})`);

    const updatePayload = {
        id: course.id,
        updates: {
            title: (course.name || course.title || "Unnamed Course") + " (Final Test Mapping)"
        }
    };

    try {
        const functionUrl = `${process.env.VITE_SUPABASE_URL}/functions/v1/update-course`;
        const response = await fetch(functionUrl, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${process.env.VITE_SUPABASE_SERVICE_ROLE_KEY}`
            },
            body: JSON.stringify(updatePayload)
        });

        const result = await response.json();
        console.log("Response Status:", response.status);
        console.log("Response Data:", JSON.stringify(result, null, 2));

        if (response.status === 200) {
            console.log("SUCCESS: Course updated successfully via PATCH.");
        } else {
            console.error("FAILURE: Course update failed.");
        }
    } catch (err) {
        console.error("Error during test:", err);
    }
}

testUpdateCourse();
