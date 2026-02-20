export const BREVO_API_URL = "https://api.brevo.com/v3";

export interface BrevoContactAttributes {
    FIRSTNAME?: string;
    LASTNAME?: string;
    WHATSAPP?: string;
    COURSE_INTEREST?: string;
    COURSE_SLUG?: string;
    BOOKING_DATE?: string;
    LEAD_SOURCE?: string;
    BOOKING_ID?: string;
    [key: string]: string | number | undefined;
}

export class BrevoClient {
    private apiKey: string;

    constructor(apiKey?: string) {
        this.apiKey = apiKey || Deno.env.get("BREVO_API_KEY") || "";
        if (!this.apiKey) {
            console.warn("BREVO_API_KEY is not set. Brevo integration will be skipped.");
        }
    }

    async createContact(
        email: string,
        attributes: BrevoContactAttributes,
        listIds: number[]
    ): Promise<boolean> {
        if (!this.apiKey) return false;

        try {
            console.log(`Adding contact ${email} to Brevo lists: ${listIds.join(", ")}`);
            const response = await fetch(`${BREVO_API_URL}/contacts`, {
                method: "POST",
                headers: {
                    "Accept": "application/json",
                    "Content-Type": "application/json",
                    "api-key": this.apiKey,
                },
                body: JSON.stringify({
                    email,
                    attributes,
                    listIds,
                    updateEnabled: true,
                }),
            });

            if (!response.ok) {
                const errorText = await response.text();
                // If the contact already exists, Brevo might return an error even with updateEnabled=true in some cases,
                // or we might want to handle specific error codes.
                // For now, logging the error is sufficient.
                console.error("Brevo contact creation error:", errorText);
                return false;
            }

            if (response.status === 204) {
                console.log("Contact updated in Brevo successfully (204 No Content)");
            } else {
                const data = await response.json();
                console.log("Contact added to Brevo successfully:", data);
            }
            return true;
        } catch (error) {
            console.error("Error adding contact to Brevo:", error);
            return false;
        }
    }

    async sendEmail(
        to: string,
        subject: string | null,
        htmlContent: string | null,
        sender: { name: string; email: string } = { name: "Titans Careers", email: "info@titanscareers.com" },
        templateId?: number,
        params?: Record<string, any>
    ): Promise<boolean> {
        if (!this.apiKey) return false;

        try {
            console.log(`Sending email to ${to}: ${subject || (templateId ? `Template ${templateId}` : "No Subject")}`);

            const body: any = {
                to: [{ email: to }],
            };

            if (templateId) {
                body.templateId = templateId;
                if (params) {
                    body.params = params;
                }
            } else {
                if (sender) body.sender = sender;
                if (subject) body.subject = subject;
                if (htmlContent) body.htmlContent = htmlContent;
            }

            const response = await fetch(`${BREVO_API_URL}/smtp/email`, {
                method: "POST",
                headers: {
                    "Accept": "application/json",
                    "Content-Type": "application/json",
                    "api-key": this.apiKey,
                },
                body: JSON.stringify(body),
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error("Brevo email sending error:", errorText);
                return false;
            }

            const data = await response.json();
            console.log("Email sent successfully via Brevo:", data);
            return true;
        } catch (error) {
            console.error("Error sending email via Brevo:", error);
            return false;
        }
    }
}
