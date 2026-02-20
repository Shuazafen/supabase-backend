
export interface SendEmailParams {
    to: string | string[];
    subject: string;
    html: string;
    text?: string;
    from?: string;
}

export const sendEmail = async ({
    to,
    subject,
    html,
    text,
    from = "New Titans <onboarding@resend.dev>", // TODO: Update to your verified sender
}: SendEmailParams) => {
    const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
    if (!RESEND_API_KEY) {
        throw new Error("Missing RESEND_API_KEY environment variable");
    }

    const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${RESEND_API_KEY}`,
        },
        body: JSON.stringify({
            from,
            to,
            subject,
            html,
            text,
        }),
    });

    const data = await res.json();

    if (!res.ok) {
        console.error("Resend API Error:", data);
        throw new Error(`Failed to send email: ${JSON.stringify(data)}`);
    }

    return data;
};
