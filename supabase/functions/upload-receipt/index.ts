import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders, jsonResponse, errorResponse } from "../_shared/cors.ts";
import { uploadToS3 } from "../_shared/s3.ts";
import { sendEmail } from "../_shared/resend.ts";

const handler = async (req: Request): Promise<Response> => {
    if (req.method === "OPTIONS") {
        return new Response(null, { headers: corsHeaders });
    }

    if (req.method !== "POST") {
        return errorResponse("Method not allowed", 405);
    }

    try {
        const formData = await req.formData();
        const file = formData.get("file") as File;
        const paymentReference = formData.get("paymentReference") as string;

        if (!file) {
            return errorResponse("Missing file", 400);
        }

        if (!paymentReference) {
            return errorResponse("Missing paymentReference", 400);
        }

        console.log(`Processing receipt upload for reference: ${paymentReference}`);

        const supabaseClient = createClient(
            Deno.env.get("SUPABASE_URL") ?? "",
            Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
        );

        // Verify the bank transfer order exists
        const { data: order, error: fetchError } = await supabaseClient
            .from("bank_transfer_orders")
            .select("*")
            .eq("payment_reference", paymentReference)
            .single();

        if (fetchError || !order) {
            console.error("Error fetching order:", fetchError);
            return errorResponse("Payment reference not found", 404);
        }

        // Upload to S3
        const timestamp = Date.now();
        const safeFilename = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
        const path = `receipts/${paymentReference}/${timestamp}_${safeFilename}`;

        const receiptUrl = await uploadToS3(file, path);

        // Update database
        const { error: updateError } = await supabaseClient
            .from("bank_transfer_orders")
            .update({
                payment_proof_url: receiptUrl,
                payment_proof_urls: [...(order.payment_proof_urls || []), receiptUrl],
                status: "processing_payment",
                updated_at: new Date().toISOString()
            })
            .eq("payment_reference", paymentReference);

        if (updateError) {
            console.error("Error updating order:", updateError);
            throw updateError;
        }

        // Notify admins
        try {
            await sendEmail({
                to: "info@titanscareers.com",
                subject: `New Receipt Uploaded - ${paymentReference}`,
                html: `
                    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #ddd; padding: 20px; border-radius: 8px;">
                        <h2 style="color: #2563eb;">New Receipt Uploaded</h2>
                        <p>A new payment receipt has been uploaded for a bank transfer order.</p>
                        
                        <div style="background: #f9fafb; padding: 15px; border-radius: 6px; margin: 20px 0;">
                            <p><strong>Reference:</strong> ${paymentReference}</p>
                            <p><strong>Customer:</strong> ${order.customer_name} (${order.customer_email})</p>
                            <p><strong>Course:</strong> ${order.course_title}</p>
                            <p><strong>Amount:</strong> £${order.amount}</p>
                        </div>

                        <div style="margin: 20px 0; text-align: center;">
                            <a href="${receiptUrl}" style="display: inline-block; background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">
                                View Receipt
                            </a>
                        </div>

                        <p style="color: #6b7280; font-size: 14px;">
                            Please verify the payment in the bank account and update the order status in the admin dashboard.
                        </p>
                    </div>
                `
            });
        } catch (emailError) {
            console.error("Failed to send admin notification email:", emailError);
            // Don't fail the request if email fails
        }

        return jsonResponse({
            success: true,
            message: "Receipt uploaded successfully",
            url: receiptUrl
        }, 200);

    } catch (error: any) {
        console.error("Error in upload-receipt:", error);
        return errorResponse(error.message || "Internal server error", 500);
    }
};

serve(handler);
