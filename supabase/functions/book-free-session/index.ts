import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { BrevoClient } from "../_shared/brevo.ts";

const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface BookingRequest {
    fullName: string;
    email: string;
    whatsappNumber: string;
    courseSlug: string;
    courseTitle: string;
}

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

// Mapping of course slugs to Brevo template IDs
const COURSE_TEMPLATES: Record<string, number> = {
    "aml-kyc": 133,
    "data-analysis": 134,
    "business-analysis": 138,
    "crypto-compliance": 139,
    "data-privacy": 136,
    "digital-marketing": 137,
    // "cybersecurity": has no template yet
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
            fullName,
            email,
            whatsappNumber,
            courseSlug,
            courseTitle,
        }: BookingRequest = await req.json();

        // Validate required fields
        if (!fullName || !email || !whatsappNumber || !courseSlug || !courseTitle) {
            return new Response(
                JSON.stringify({
                    error: "Missing required fields. Please provide fullName, email, whatsappNumber, courseSlug, and courseTitle."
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

        console.log(`Processing free session booking for ${courseTitle} from ${email}`);

        // Rate limiting check - max 5 bookings per email per hour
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
                    error: "Too many booking requests. Please try again later.",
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

        // Get course information from the courses table
        const { data: courseData, error: courseError } = await supabase
            .from("courses")
            .select("id")
            .eq("data->>slug", courseSlug)
            .maybeSingle();

        if (courseError) {
            console.error("Error fetching course:", courseError);
        }

        // Insert booking into database
        const { data: bookingData, error: bookingError } = await supabase
            .from("free_session_bookings")
            .insert({
                full_name: fullName,
                email: email,
                whatsapp_number: whatsappNumber,
                course_id: courseData?.id || null,
                course_slug: courseSlug,
                course_title: courseTitle,
                status: 'pending'
            })
            .select()
            .single();

        if (bookingError) {
            console.error("Error creating booking:", bookingError);
            return new Response(
                JSON.stringify({ error: "Failed to create booking. Please try again." }),
                {
                    status: 500,
                    headers: { ...corsHeaders, "Content-Type": "application/json" }
                }
            );
        }

        console.log("Booking created successfully:", bookingData.id);

        // Send emails and add to contact list using Brevo
        try {
            const brevo = new BrevoClient();

            // Split name into first and last
            const nameParts = fullName.trim().split(' ');
            const firstName = nameParts[0] || '';
            const lastName = nameParts.slice(1).join(' ') || '';

            // Add contact to "Free Session Bookings" list (ID: 24)
            await brevo.createContact(
                email,
                {
                    FIRSTNAME: firstName,
                    LASTNAME: lastName,
                    WHATSAPP: whatsappNumber,
                    COURSE_INTEREST: courseTitle,
                    COURSE_SLUG: courseSlug,
                    BOOKING_DATE: new Date().toISOString().split('T')[0],
                    LEAD_SOURCE: "free_session_booking",
                    BOOKING_ID: bookingData.id
                },
                [24]
            );

            // Send User Confirmation Email
            const templateId = COURSE_TEMPLATES[courseSlug];

            if (templateId) {
                console.log(`Using Brevo template ${templateId} for course: ${courseSlug}`);
                await brevo.sendEmail(
                    email,
                    null, // Subject taken from template
                    null, // htmlContent ignored when templateId is used
                    undefined, // Default sender
                    templateId,
                    {
                        FIRSTNAME: firstName,
                        courseTitle: courseTitle,
                        whatsappNumber: whatsappNumber,
                        bookingDate: new Date().toLocaleDateString()
                    }
                );
            } else {
                console.warn(`No specific template found for ${courseSlug}, falling back to default HTML.`);
                await brevo.sendEmail(
                    email,
                    `Session Confirmed: ${courseTitle} ✅`,
                    `
                    <div style="font-family: Arial, sans-serif; color: #333;">
                        <h1>Booking Confirmed!</h1>
                        <p>Hi ${firstName},</p>
                        <p>Your free session for <strong>${courseTitle}</strong> has been successfully booked.</p>
                        <p>We will be in touch shortly via WhatsApp at <strong>${whatsappNumber}</strong> to schedule the exact time that works for you.</p>
                        <br>
                        <p>If you have any questions in the meantime, simply reply to this email.</p>
                        <br>
                        <p>Best,</p>
                        <p>Titans Careers Team</p>
                    </div>
                    `
                );
            }

            // Send Admin Notification
            await brevo.sendEmail(
                "marketing@titanscareers.com",
                `🎯 New Free Session Booking - ${courseTitle}`,
                `
                <div style="font-family: Arial, sans-serif;">
                    <h2>New Booking Received</h2>
                    <p><strong>Course:</strong> ${courseTitle}</p>
                    <p><strong>Name:</strong> ${fullName}</p>
                    <p><strong>Email:</strong> ${email}</p>
                    <p><strong>WhatsApp:</strong> <a href="https://wa.me/${whatsappNumber.replace(/[^0-9]/g, '')}">${whatsappNumber}</a></p>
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
                bookingId: bookingData.id,
                message: "Your free session has been booked successfully! We'll contact you within 24 hours."
            }),
            {
                status: 200,
                headers: { ...corsHeaders, "Content-Type": "application/json" },
            }
        );
    } catch (error) {
        console.error("Error processing booking:", error);
        return new Response(
            JSON.stringify({ error: String(error) }),
            {
                status: 500,
                headers: { ...corsHeaders, "Content-Type": "application/json" },
            }
        );
    }
});
