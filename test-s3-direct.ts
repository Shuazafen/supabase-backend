import { uploadToS3 } from "./supabase/functions/_shared/s3.ts";
import "https://deno.land/std@0.190.0/dotenv/load.ts";

async function testUpload() {
    console.log("Starting direct S3 upload test...");

    // Create a mock File object
    const content = new TextEncoder().encode("Hello from direct S3 test!");
    const blob = new Blob([content], { type: "text/plain" });
    const file = new File([blob], "test_direct.txt", { type: "text/plain" });

    try {
        const url = await uploadToS3(file, "test/direct_upload_test.txt");
        console.log("Success! File uploaded to:", url);
    } catch (error) {
        console.error("Upload failed:", error);
    }
}

testUpload();
