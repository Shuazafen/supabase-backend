import { S3Client, PutObjectCommand } from "npm:@aws-sdk/client-s3";

const BUCKET_NAME = Deno.env.get("S3_BUCKET") || "";
const CLOUDFRONT_DOMAIN = Deno.env.get("S3_CLOUDFRONT_DOMAIN") || "d2907c0nlcl1a.cloudfront.net";

export async function uploadToS3(file: File, path: string): Promise<string> {
    const s3Client = new S3Client({
        region: Deno.env.get("S3_REGION") || "us-east-1",
        credentials: {
            accessKeyId: Deno.env.get("S3_ACCESS_KEY_ID") || "",
            secretAccessKey: Deno.env.get("S3_SECRET_ACCESS_KEY") || "",
        },
    });

    const arrayBuffer = await file.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);

    const command = new PutObjectCommand({
        Bucket: BUCKET_NAME,
        Key: path,
        Body: uint8Array,
        ContentType: file.type,
    });

    try {
        await s3Client.send(command);
        // Normalize CloudFront domain (remove trailing slash if present)
        const domain = CLOUDFRONT_DOMAIN.replace(/\/$/, "");
        return `https://${domain}/${path}`;
    } catch (error) {
        console.error("S3 Upload Error:", error);
        throw error;
    }
}
