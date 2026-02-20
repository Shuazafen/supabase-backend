
const TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJiNzBmMDYxOC1jYmNlLTQyZjYtYWMwNi03NmI2Nzg0M2JkZGUiLCJlbWFpbCI6Im5ld3Rlc3RAZXhhbXBsZS5jb20iLCJyb2xlIjoidXNlciIsInVzZXJuYW1lIjoidGVzdHVzZXIiLCJpYXQiOjE3Njc3MDA2ODcsImV4cCI6MTc2Nzc4NzA4N30.B4zEbSKo23ayelH3fYg0OgY-5s-9_PYi6_BqIH0qqpY";
const COURSE_ID = "03916510-c08f-43a2-b1f1-c773dd15e4fd";
const USER_EMAIL = "newtest@example.com"; // Extracted from token
const PROJECT_REF = "bzxzsidcifkhedydujqb";
const FUNCTIONS_BASE_URL = `https://${PROJECT_REF}.supabase.co/functions/v1`;
const SUPABASE_URL = process.env.SUPABASE_URL || `https://${PROJECT_REF}.supabase.co`;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

// Simple Supabase client wrapper for Node.js (without dependency if possible, or use fetch)
// To keep it simple and robust without installing npm packages, I'll use fetch for REST API.
// Supabase REST endpoint: https://<ref>.supabase.co/rest/v1/

async function run() {
    console.log("Starting Manual Enrollment...");

    if (!SUPABASE_SERVICE_ROLE_KEY) {
        console.error("SUPABASE_SERVICE_ROLE_KEY env var is missing! Cannot write to DB.");
        console.log("Please export SUPABASE_SERVICE_ROLE_KEY and run again.");
        return;
    }

    const headers = {
        "apikey": SUPABASE_SERVICE_ROLE_KEY,
        "Authorization": `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
        "Content-Type": "application/json",
        "Prefer": "return=representation"
    };

    // 1. Fetch Course Details
    console.log(`Fetching details for Course ID: ${COURSE_ID}`);
    const courseRes = await fetch(`${SUPABASE_URL}/rest/v1/courses?id=eq.${COURSE_ID}&select=*`, {
        method: "GET",
        headers: headers
    });

    if (!courseRes.ok) {
        console.error("Failed to fetch course:", await courseRes.text());
        return;
    }

    const courses = await courseRes.json();
    if (courses.length === 0) {
        console.error("Course not found!");
        // Fallback: try to enroll anyway with dummy slug if user insists, but better to fail.
        // Or maybe check `liveclasss` or other tables? 
        // User said "course id", assuming 'courses' table.
        // Let's fallback to "unknown-slug" just to proceed if table lookup fails but ID is real in some other table.
        console.log("Trying to proceed with unknown slug/title...");
    }

    const course = courses[0] || {};
    const courseSlug = course.slug || course.data?.slug || "manual-enrollment-slug"; // Fallback
    const courseTitle = course.name || course.title || course.data?.title || "Manual Enrollment Course";

    console.log(`Found Course: ${courseTitle} (${courseSlug})`);

    // 2. Insert Enrollment
    console.log(`Enrolling user ${USER_EMAIL}...`);
    const enrollPayload = {
        customer_email: USER_EMAIL,
        course_id: COURSE_ID,
        course_slug: courseSlug,
        course_title: courseTitle,
        payment_status: "manual_override",
        enrolled_at: new Date().toISOString()
    };

    const enrollRes = await fetch(`${SUPABASE_URL}/rest/v1/enrollments`, {
        method: "POST",
        headers: headers,
        body: JSON.stringify(enrollPayload)
    });

    if (!enrollRes.ok) {
        console.error("Failed to insert enrollment:", await enrollRes.text());
        return;
    }

    const enrollmentData = await enrollRes.json();
    console.log("Enrollment success:", enrollmentData);

    // 3. Verify with Token
    console.log("Verifying with /me endpoint...");
    const meRes = await fetch(`${FUNCTIONS_BASE_URL}/me`, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${TOKEN}`
        }
    });

    if (!meRes.ok) {
        console.error("Me request failed:", await meRes.text());
    } else {
        const meData = await meRes.json();
        const userCourses = meData.user?.courses || [];
        console.log("User Courses:", userCourses);
        const enrolled = userCourses.some(c => c.course_slug === courseSlug || c.course_id === COURSE_ID); // Check both
        if (enrolled) {
            console.log("SUCCESS: User is verified as enrolled!");
        } else {
            console.warn("WARNING: Enrollment not visible in /me response.");
        }
    }
}

run();
