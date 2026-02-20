import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { BrevoClient } from "../_shared/brevo.ts";

const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface CareerInsightsRequest {
    firstName: string;
    email: string;
    whatsappNo: string;
    interestedCourse: string;
}

// Course slug to Brevo contact list ID mapping
const COURSE_CONTACT_LISTS: Record<string, number> = {
    "aml-kyc": 26,
    "data-analysis": 27,
    "software-testing": 28,
    "data-privacy": 29,
    "digital-marketing": 30,
    "crypto-assets": 31,
    "cv-drafting": 32,
    "interview-preparation": 33,
    "cyber-security": 34,
    "business-analysis": 35,
};

serve(async (req) => {
    if (req.method === "OPTIONS") {
        return new Response(null, { headers: corsHeaders });
    }

    try {
        const supabase = createClient(
            Deno.env.get("SUPABASE_URL") ?? "",
            Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
        );

        const {
            firstName,
            email,
            whatsappNo,
            interestedCourse,
        }: CareerInsightsRequest = await req.json();

        // Validate required fields
        if (!firstName || !email || !whatsappNo || !interestedCourse) {
            return new Response(
                JSON.stringify({
                    error: "Missing required fields. Please provide firstName, email, whatsappNo, and interestedCourse."
                }),
                {
                    status: 400,
                    headers: { ...corsHeaders, "Content-Type": "application/json" }
                }
            );
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return new Response(
                JSON.stringify({ error: "Invalid email format." }),
                {
                    status: 400,
                    headers: { ...corsHeaders, "Content-Type": "application/json" }
                }
            );
        }

        console.log(`Processing career insights submission for ${interestedCourse} from ${email}`);

        // Rate limiting check - max 5 submissions per email per hour
        const oneHourAgo = new Date(Date.now() - 3600000).toISOString();
        const { data: rateLimitData, error: rateLimitError } = await supabase
            .from("inquiry_rate_limits")
            .select("*")
            .eq("identifier", email)
            .gte("first_attempt_at", oneHourAgo)
            .maybeSingle();

        if (rateLimitError) {
            console.error("Rate limit check error:", rateLimitError);
        }

        if (rateLimitData && rateLimitData.inquiry_count >= 5) {
            console.log(`Rate limit exceeded for ${email}`);
            return new Response(
                JSON.stringify({
                    error: "Too many submission requests. Please try again later.",
                    rateLimited: true
                }),
                {
                    status: 429,
                    headers: { ...corsHeaders, "Content-Type": "application/json" }
                }
            );
        }

        // Update or insert rate limit record
        if (rateLimitData) {
            await supabase
                .from("inquiry_rate_limits")
                .update({
                    inquiry_count: rateLimitData.inquiry_count + 1,
                    last_attempt_at: new Date().toISOString()
                })
                .eq("id", rateLimitData.id);
        } else {
            await supabase
                .from("inquiry_rate_limits")
                .insert({
                    identifier: email,
                    inquiry_count: 1
                });
        }

        // Insert submission into database
        const { data: submissionData, error: submissionError } = await supabase
            .from("career_insights")
            .insert({
                first_name: firstName,
                email: email,
                whatsapp_no: whatsappNo,
                interested_course: interestedCourse
            })
            .select()
            .single();

        if (submissionError) {
            console.error("Error creating career insight submission:", submissionError);
            return new Response(
                JSON.stringify({ error: "Failed to save submission. Please try again." }),
                {
                    status: 500,
                    headers: { ...corsHeaders, "Content-Type": "application/json" }
                }
            );
        }

        console.log("Career insight submission created successfully:", submissionData.id);

        // Send emails and add to contact list using Brevo
        try {
            const brevo = new BrevoClient();

            // Get the appropriate contact list ID based on the course slug
            const contactListId = COURSE_CONTACT_LISTS[interestedCourse] || 24; // Fallback to 24 if course not found

            console.log(`Adding contact to Brevo list ${contactListId} for course: ${interestedCourse}`);

            // Add contact to course-specific list
            await brevo.createContact(
                email,
                {
                    FIRSTNAME: firstName,
                    WHATSAPP: whatsappNo,
                    COURSE_INTEREST: interestedCourse,
                    LEAD_SOURCE: "career_insights_submission",
                    SUBMISSION_ID: submissionData.id
                },
                [contactListId]
            );

            // Send User Confirmation Email
            await brevo.sendEmail(
                email,
                `Career Insights Received: ${interestedCourse} 🚀`,
                `
                <div style="font-family: Arial, sans-serif; color: #333;">
                    <h1>Thank you for your interest!</h1>
                    <p>Hi ${firstName},</p>
                    <p>We've received your career interest in <strong>${interestedCourse}</strong>.</p>
                    <p>Our team will review your details and be in touch shortly via WhatsApp at <strong>${whatsappNo}</strong> to provide you with more insights and guidance.</p>
                    <br>
                    <p>In the meantime, feel free to explore our other courses or reply to this email if you have any immediate questions.</p>
                    <br>
                    <p>Best Regards,</p>
                    <p>Titans Careers Team</p>
                </div>
                `
            );

            // Send Admin Notification
            await brevo.sendEmail(
                "marketing@titanscareers.com",
                `🚀 New Career Insight Submission - ${interestedCourse}`,
                `
                <div style="font-family: Arial, sans-serif;">
                    <h2>New Career Interest Received</h2>
                    <p><strong>Course:</strong> ${interestedCourse}</p>
                    <p><strong>First Name:</strong> ${firstName}</p>
                    <p><strong>Email:</strong> ${email}</p>
                    <p><strong>WhatsApp:</strong> <a href="https://wa.me/${whatsappNo.replace(/[^0-9]/g, '')}">${whatsappNo}</a></p>
                    <p><strong>Date:</strong> ${new Date().toLocaleString()}</p>
                </div>
                `
            );

        } catch (emailError) {
            console.error("Error sending emails via Brevo:", emailError);
            // Don't fail the request if email sending fails
        }

        return new Response(
            JSON.stringify({
                success: true,
                submissionId: submissionData.id,
                message: "Thank you! Your career insights submission has been received. We'll contact you soon."
            }),
            {
                status: 200,
                headers: { ...corsHeaders, "Content-Type": "application/json" },
            }
        );
    } catch (error) {
        console.error("Error processing career insight:", error);
        return new Response(
            JSON.stringify({ error: String(error) }),
            {
                status: 500,
                headers: { ...corsHeaders, "Content-Type": "application/json" },
            }
        );
    }
});
