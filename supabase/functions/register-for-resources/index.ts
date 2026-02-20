import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { BrevoClient } from "../_shared/brevo.ts";

const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ResourceRegistrationRequest {
    name: string;
    email: string;
    phoneNumber: string;
    subscribeToNewsletter: boolean;
}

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
            name,
            email,
            phoneNumber,
            subscribeToNewsletter,
        }: ResourceRegistrationRequest = await req.json();

        // Validate required fields
        if (!name || !email || !phoneNumber || subscribeToNewsletter === undefined) {
            return new Response(
                JSON.stringify({
                    error: "Missing required fields. Please provide name, email, phoneNumber, and subscribeToNewsletter."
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

        console.log(`Processing resource registration for ${email}, newsletter: ${subscribeToNewsletter}`);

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
                    error: "Too many registration requests. Please try again later.",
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

        // Insert registration into database
        const { data: registrationData, error: registrationError } = await supabase
            .from("resource_registrations")
            .insert({
                name: name,
                email: email,
                phone_number: phoneNumber,
                subscribe_to_newsletter: subscribeToNewsletter
            })
            .select()
            .single();

        if (registrationError) {
            console.error("Error creating resource registration:", registrationError);
            return new Response(
                JSON.stringify({ error: "Failed to save registration. Please try again." }),
                {
                    status: 500,
                    headers: { ...corsHeaders, "Content-Type": "application/json" }
                }
            );
        }

        console.log("Resource registration created successfully:", registrationData.id);

        // Send emails and add to contact list using Brevo
        try {
            const brevo = new BrevoClient();

            // Determine contact list based on newsletter subscription
            // List 37: subscribed to newsletter
            // List 38: not subscribed to newsletter
            const contactListId = subscribeToNewsletter ? 37 : 38;

            console.log(`Adding contact to Brevo list ${contactListId} (newsletter: ${subscribeToNewsletter})`);

            // Split name into first and last
            const nameParts = name.trim().split(' ');
            const firstName = nameParts[0] || '';
            const lastName = nameParts.slice(1).join(' ') || '';

            // Add contact to appropriate list
            await brevo.createContact(
                email,
                {
                    FIRSTNAME: firstName,
                    LASTNAME: lastName,
                    SMS: phoneNumber,
                    LEAD_SOURCE: "resource_registration",
                    REGISTRATION_ID: registrationData.id,
                    NEWSLETTER_SUBSCRIBED: subscribeToNewsletter
                },
                [contactListId]
            );

            // Send User Confirmation Email
            await brevo.sendEmail(
                email,
                `Welcome to Titans Careers Resources! 🎓`,
                `
                <div style="font-family: Arial, sans-serif; color: #333;">
                    <h1>Welcome, ${firstName}!</h1>
                    <p>Thank you for registering to access our resources.</p>
                    <p>You now have access to exclusive career development materials, guides, and tools to help you succeed.</p>
                    ${subscribeToNewsletter ? '<p>You\'re also subscribed to our newsletter and will receive regular updates with valuable insights and opportunities.</p>' : ''}
                    <br>
                    <p>If you have any questions, feel free to reply to this email or contact us via WhatsApp at your registered number.</p>
                    <br>
                    <p>Best Regards,</p>
                    <p>Titans Careers Team</p>
                </div>
                `
            );

            // Send Admin Notification
            await brevo.sendEmail(
                "marketing@titanscareers.com",
                `📋 New Resource Registration${subscribeToNewsletter ? ' + Newsletter Signup' : ''}`,
                `
                <div style="font-family: Arial, sans-serif;">
                    <h2>New Resource Registration</h2>
                    <p><strong>Name:</strong> ${name}</p>
                    <p><strong>Email:</strong> ${email}</p>
                    <p><strong>Phone:</strong> <a href="https://wa.me/${phoneNumber.replace(/[^0-9]/g, '')}">${phoneNumber}</a></p>
                    <p><strong>Newsletter:</strong> ${subscribeToNewsletter ? 'Yes ✅' : 'No ❌'}</p>
                    <p><strong>Brevo List:</strong> ${contactListId}</p>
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
                registrationId: registrationData.id,
                message: "Registration successful! Check your email for confirmation."
            }),
            {
                status: 200,
                headers: { ...corsHeaders, "Content-Type": "application/json" },
            }
        );
    } catch (error) {
        console.error("Error processing resource registration:", error);
        return new Response(
            JSON.stringify({ error: String(error) }),
            {
                status: 500,
                headers: { ...corsHeaders, "Content-Type": "application/json" },
            }
        );
    }
});
