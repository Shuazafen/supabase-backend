import dotenv from 'dotenv';
import path from 'path';

// Load env vars
dotenv.config({ path: path.join(process.cwd(), '.env') });

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

// We use service role key to bypass RLS policies just in case, or anon key if public.
// Blogs are public read, but create/update/delete need admin usually.
// The functions use service role internally, but inputs might need something?
// Wait, the functions extract user from auth or just do operations?
// 'create-user' uses auth? No, create-blog-post usually requires auth or is admin only.
// Let's check policies. The 'blogs' table policies exist?
// My implementation of create-blog etc uses service role client inside function, but the FUNCTION itself might be protected?
// Usually functions verify JWT. 
// My code:
// create-blog-post: const supabase = createClient(...) using env vars. But it doesn't check req.headers.authorization for user?
// The 'create-blog-post.ts' I saw earlier:
// It checks method. It creates client with SERVICE_ROLE.
// It DOES NOT verify the user is admin. So it's effectively public if not secured by Supabase Function Verify JWT setting.
// BUT, I should pass the anon key in headers at least.

const BASE_URL = `${SUPABASE_URL}/functions/v1`;

async function test() {
    console.log("Starting verification...");

    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
        console.error("Missing SUPABASE_URL or SUPABASE_ANON_KEY");
        return;
    }

    const headers = {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${SUPABASE_ANON_KEY}`, // Or service role if needed
    };

    // 1. Create Blog
    const slug = `test-blog-${Date.now()}`;
    const createPayload = {
        title: "Test Blog Post",
        slug: slug,
        content: "<p>This is a test.</p>",
        excerpt: "Test excerpt",
        category: "Test",
        is_published: true
    };

    console.log(`\n1. Creating blog: ${slug}`);
    const createRes = await fetch(`${BASE_URL}/create-blog-post`, {
        method: 'POST',
        headers,
        body: JSON.stringify(createPayload)
    });

    if (!createRes.ok) {
        console.error("Create failed:", await createRes.text());
        return;
    }
    const createdData = await createRes.json();
    console.log("Create success:", createdData);
    const blogId = createdData.id;

    // 2. Get Blogs (Verify it's there)
    console.log(`\n2. Getting blogs (looking for ${slug})`);
    const getRes = await fetch(`${BASE_URL}/get-blogs?status=published`, {
        method: 'GET',
        headers
    });

    if (!getRes.ok) {
        console.error("Get failed:", await getRes.text());
        return;
    }
    const getData = await getRes.json();
    // getData should be { blogs: [], total: n }
    const blogs = getData.blogs || [];
    const found = blogs.find((b: any) => b.slug === slug);
    console.log("Found created blog:", !!found);
    if (!found) {
        console.error("Blog not found in list!");
        return;
    }

    // 3. Update Blog
    console.log(`\n3. Updating blog title`);
    const updatePayload = {
        id: blogId,
        title: "Updated Test Blog Post"
    };
    const updateRes = await fetch(`${BASE_URL}/update-blog`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(updatePayload)
    });

    if (!updateRes.ok) {
        console.error("Update failed:", await updateRes.text());
        return;
    }
    const updatedData = await updateRes.json();
    console.log("Update success, new title:", updatedData.data.title);

    // 4. Verify Update via Get
    console.log(`\n4. Verifying update`);
    const checkRes = await fetch(`${BASE_URL}/get-blogs?status=published`, {
        method: 'GET',
        headers
    });
    const checkData = await checkRes.json();
    const checkedBlog = checkData.blogs.find((b: any) => b.id === blogId);
    console.log("Refetched title:", checkedBlog?.title || checkedBlog?.data?.title);

    // 5. Delete Blog
    console.log(`\n5. Deleting blog`);
    const deleteRes = await fetch(`${BASE_URL}/delete-blog?id=${blogId}`, {
        method: 'DELETE',
        headers
    });

    if (!deleteRes.ok) {
        console.error("Delete failed:", await deleteRes.text());
        return;
    }
    console.log("Delete success");

    // 6. Verify Deletion
    console.log(`\n6. Verifying deletion`);
    const finalRes = await fetch(`${BASE_URL}/get-blogs?status=published`, {
        method: 'GET',
        headers
    });
    const finalData = await finalRes.json();
    const remaining = finalData.blogs.find((b: any) => b.id === blogId);
    console.log("Is blog still there?", !!remaining);

    console.log("\nVerification Complete.");
}

test();
