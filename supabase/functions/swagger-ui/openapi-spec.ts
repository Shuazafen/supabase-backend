/**
 * OpenAPI 3.0 Specification for Titans Careers API
 * This file contains the complete API documentation for all Supabase Edge Functions
 */

export const openApiSpec = {
    openapi: "3.0.0",
    info: {
        title: "Titans Careers API",
        version: "1.0.0",
        description: "Complete API documentation for Titans Careers backend services including payment processing, email campaigns, analytics, and more.",
        contact: {
            name: "Titans Careers",
            url: "https://titanscareer.com",
        },
    },
    servers: [
        {
            url: "https://bzxzsidcifkhedydujqb.supabase.co/functions/v1",
            description: "Supabase Edge Functions",
            variables: {
                "project-id": {
                    default: "bzxzsidcifkhedydujqb",
                    description: "Your Supabase project ID",
                },
            },
        },
    ],
    tags: [
        { name: "Payment", description: "Payment processing endpoints" },
        { name: "Webhooks", description: "Webhook handlers for external services" },
        { name: "Email", description: "Email and notification services" },
        { name: "Analytics", description: "Tracking and analytics endpoints" },
        { name: "Campaigns", description: "Campaign management and automation" },
        { name: "Leads", description: "Lead management and nurturing" },
        { name: "Automation", description: "Automated processes and cron jobs" },
        { name: "AI", description: "AI-powered features" },
        { name: "User Management", description: "User and role management" },
        { name: "Alerts", description: "Alert and notification systems" },
        { name: "Courses", description: "Course management and content" },
        { name: "Jobs", description: "Job listings" },
        { name: "Blogs", description: "Blog posts and articles" },
        { name: "Consultations", description: "Consultation requests" },
        { name: "Registrations", description: "Course registrations" },
        { name: "Events", description: "Event management" },
        { name: "Monitoring", description: "AML/KYC monitoring" },
        { name: "Authentication", description: "User authentication and authorization" },
        { name: "Admin", description: "Admin-only operations" },
        { name: "Resources", description: "Resource and file management" },
    ],
    paths: {
        "/newsletter-signup": {
            post: {
                tags: ["Email"],
                summary: "Subscribe to newsletter",
                description: "Subscribe a user to the Titans Careers newsletter with optional metadata",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["email"],
                                properties: {
                                    email: { type: "string", format: "email", example: "user@example.com" },
                                    name: { type: "string", example: "John Doe" },
                                    whatsapp: { type: "string", example: "+44 7700 900000" },
                                    interest: { type: "string", example: "AML Compliance" },
                                    consent: { type: "boolean", example: true },
                                    source: { type: "string", example: "homepage" },
                                },
                            },
                        },
                    },
                },
                responses: {
                    "200": {
                        description: "Successfully subscribed",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        message: { type: "string" },
                                        success: { type: "boolean" },
                                    },
                                },
                            },
                        },
                    },
                    "400": { description: "Invalid email or validation error" },
                    "500": { description: "Internal server error" },
                },
            },
        },
        "/create-checkout-session": {
            post: {
                tags: ["Payment"],
                summary: "Create Stripe checkout session",
                description: "Create a Stripe checkout session for course enrollment with optional voucher code",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["courseSlug", "courseTitle", "price"],
                                properties: {
                                    courseSlug: { type: "string", example: "aml-compliance-course" },
                                    courseTitle: { type: "string", example: "AML Compliance Professional" },
                                    price: { type: "number", example: 499.99 },
                                    voucherCode: { type: "string", example: "SAVE20" },
                                    userEmail: { type: "string", format: "email", example: "user@example.com" },
                                },
                            },
                        },
                    },
                },
                responses: {
                    "200": {
                        description: "Checkout session created",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        url: { type: "string", format: "uri", example: "https://checkout.stripe.com/..." },
                                    },
                                },
                            },
                        },
                    },
                    "400": { description: "Missing required fields or invalid voucher" },
                },
            },
        },
        "/create-bank-transfer": {
            post: {
                tags: ["Payment"],
                summary: "Create bank transfer payment",
                description: "Initiate a bank transfer payment for course enrollment",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["courseSlug", "courseTitle", "price", "userEmail"],
                                properties: {
                                    courseSlug: { type: "string" },
                                    courseTitle: { type: "string" },
                                    price: { type: "number" },
                                    userEmail: { type: "string", format: "email" },
                                    voucherCode: { type: "string" },
                                },
                            },
                        },
                    },
                },
                responses: {
                    "200": { description: "Bank transfer initiated" },
                    "400": { description: "Invalid request" },
                },
            },
        },
        "/upload-receipt": {
            post: {
                tags: ["Payment"],
                summary: "Upload bank transfer receipt",
                description: "Upload a payment receipt (image/PDF) for a bank transfer order",
                requestBody: {
                    required: true,
                    content: {
                        "multipart/form-data": {
                            schema: {
                                type: "object",
                                required: ["file", "paymentReference"],
                                properties: {
                                    file: {
                                        type: "string",
                                        format: "binary",
                                        description: "The receipt file (image or PDF)"
                                    },
                                    paymentReference: {
                                        type: "string",
                                        description: "The bank transfer payment reference"
                                    }
                                }
                            }
                        }
                    }
                },
                responses: {
                    "200": {
                        description: "Receipt uploaded successfully",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        success: { type: "boolean" },
                                        message: { type: "string" },
                                        url: { type: "string", format: "uri" }
                                    }
                                }
                            }
                        }
                    },
                    "400": { description: "Missing required fields" },
                    "404": { description: "Payment reference not found" },
                    "500": { description: "Internal server error" }
                }
            }
        },
        "/resources": {
            get: {
                tags: ["Resources"],
                summary: "Get all resources",
                description: "Retrieve a list of all resources, optionally filtered by series",
                parameters: [
                    {
                        name: "series",
                        in: "query",
                        required: false,
                        schema: { type: "string" },
                        description: "Filter resources by series name"
                    }
                ],
                responses: {
                    "200": {
                        description: "A list of resources",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "array",
                                    items: {
                                        type: "object",
                                        properties: {
                                            id: { type: "string", format: "uuid" },
                                            title: { type: "string" },
                                            description: { type: "string" },
                                            file_url: { type: "string", format: "uri" },
                                            file_path: { type: "string" },
                                            file_type: { type: "string" },
                                            file_size: { type: "integer" },
                                            series: { type: "string" },
                                            created_at: { type: "string", format: "date-time" },
                                            updated_at: { type: "string", format: "date-time" }
                                        }
                                    }
                                }
                            }
                        }
                    },
                    "500": { description: "Internal server error" }
                }
            },
            post: {
                tags: ["Resources"],
                summary: "Upload a new resource",
                description: "Upload a file to S3 and store its metadata in the database",
                requestBody: {
                    required: true,
                    content: {
                        "multipart/form-data": {
                            schema: {
                                type: "object",
                                required: ["file", "title"],
                                properties: {
                                    file: {
                                        type: "string",
                                        format: "binary",
                                        description: "The file to upload"
                                    },
                                    title: {
                                        type: "string",
                                        description: "Title of the resource"
                                    },
                                    description: {
                                        type: "string",
                                        description: "Optional description"
                                    },
                                    series: {
                                        type: "string",
                                        description: "Optional series grouping"
                                    }
                                }
                            }
                        }
                    }
                },
                responses: {
                    "201": {
                        description: "Resource created successfully",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        success: { type: "boolean" },
                                        message: { type: "string" },
                                        data: { type: "object" }
                                    }
                                }
                            }
                        }
                    },
                    "400": { description: "Missing required fields" },
                    "500": { description: "Internal server error" }
                }
            }
        },
        "/create-paypal-order": {
            post: {
                tags: ["Payment"],
                summary: "Create PayPal order",
                description: "Create a PayPal order for course enrollment",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["courseSlug", "courseTitle", "price"],
                                properties: {
                                    courseSlug: { type: "string" },
                                    courseTitle: { type: "string" },
                                    price: { type: "number" },
                                    voucherCode: { type: "string" },
                                },
                            },
                        },
                    },
                },
                responses: {
                    "200": {
                        description: "PayPal order created",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        orderId: { type: "string" },
                                    },
                                },
                            },
                        },
                    },
                },
            },
        },
        "/create-payl8r-application": {
            post: {
                tags: ["Payment"],
                summary: "Create Payl8r application",
                description: "Create a Payl8r finance application for course enrollment",
                responses: {
                    "200": { description: "Payl8r application created" },
                },
            },
        },
        "/validate-voucher": {
            post: {
                tags: ["Payment"],
                summary: "Validate voucher code",
                description: "Validate a voucher code and return discount information",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["code"],
                                properties: {
                                    code: { type: "string", example: "SAVE20" },
                                    courseSlug: { type: "string" },
                                    price: { type: "number" },
                                    userEmail: { type: "string", format: "email" },
                                },
                            },
                        },
                    },
                },
                responses: {
                    "200": {
                        description: "Voucher validation result",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        valid: { type: "boolean" },
                                        discountAmount: { type: "number" },
                                        finalPrice: { type: "number" },
                                    },
                                },
                            },
                        },
                    },
                },
            },
        },
        "/stripe-webhook": {
            post: {
                tags: ["Webhooks"],
                summary: "Stripe webhook handler",
                description: "Handle Stripe webhook events for payment processing",
                responses: {
                    "200": { description: "Webhook processed" },
                },
            },
        },
        "/paypal-webhook": {
            post: {
                tags: ["Webhooks"],
                summary: "PayPal webhook handler",
                description: "Handle PayPal webhook events",
                responses: {
                    "200": { description: "Webhook processed" },
                },
            },
        },
        "/payl8r-webhook": {
            post: {
                tags: ["Webhooks"],
                summary: "Payl8r webhook handler",
                description: "Handle Payl8r webhook events",
                responses: {
                    "200": { description: "Webhook processed" },
                },
            },
        },
        "/email-webhook": {
            post: {
                tags: ["Webhooks"],
                summary: "Email service webhook handler",
                description: "Handle email service webhook events (Brevo, etc.)",
                responses: {
                    "200": { description: "Webhook processed" },
                },
            },
        },
        "/track-behavior": {
            post: {
                tags: ["Analytics"],
                summary: "Track user behavior",
                description: "Track user behavior and update lead scoring",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["email", "behaviorType"],
                                properties: {
                                    email: { type: "string", format: "email" },
                                    behaviorType: { type: "string", example: "page_view" },
                                    scoreValue: { type: "number", example: 5 },
                                    behaviorData: { type: "object" },
                                },
                            },
                        },
                    },
                },
                responses: {
                    "200": {
                        description: "Behavior tracked",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        success: { type: "boolean" },
                                        score: { type: "number" },
                                        status: { type: "string" },
                                        triggeredActions: { type: "array", items: { type: "string" } },
                                    },
                                },
                            },
                        },
                    },
                },
            },
        },
        "/track-email-open": {
            get: {
                tags: ["Analytics"],
                summary: "Track email open",
                description: "Track email opens via tracking pixel (returns 1x1 transparent GIF)",
                parameters: [
                    {
                        name: "id",
                        in: "query",
                        required: true,
                        schema: { type: "string" },
                        description: "Tracking ID",
                    },
                ],
                responses: {
                    "200": {
                        description: "Tracking pixel",
                        content: {
                            "image/gif": {
                                schema: { type: "string", format: "binary" },
                            },
                        },
                    },
                },
            },
        },
        "/track-email-click": {
            get: {
                tags: ["Analytics"],
                summary: "Track email link click",
                description: "Track email link clicks and redirect to target URL",
                parameters: [
                    {
                        name: "id",
                        in: "query",
                        required: true,
                        schema: { type: "string" },
                        description: "Tracking ID",
                    },
                    {
                        name: "url",
                        in: "query",
                        required: true,
                        schema: { type: "string", format: "uri" },
                        description: "Target URL",
                    },
                ],
                responses: {
                    "302": { description: "Redirect to target URL" },
                },
            },
        },
        "/track-email-link": {
            post: {
                tags: ["Analytics"],
                summary: "Track email link interaction",
                description: "Track email link interactions",
                responses: {
                    "200": { description: "Link tracked" },
                },
            },
        },
        "/update-engagement-scores": {
            post: {
                tags: ["Analytics"],
                summary: "Update engagement scores",
                description: "Update user engagement scores based on activity",
                responses: {
                    "200": { description: "Scores updated" },
                },
            },
        },
        "/send-ab-test": {
            post: {
                tags: ["Campaigns"],
                summary: "Send A/B test campaign",
                description: "Send A/B test email campaign to segment",
                responses: {
                    "200": { description: "A/B test sent" },
                },
            },
        },
        "/select-ab-winner": {
            post: {
                tags: ["Campaigns"],
                summary: "Select A/B test winner",
                description: "Automatically select winning variant based on performance",
                responses: {
                    "200": { description: "Winner selected" },
                },
            },
        },
        "/select-email-ab-winner": {
            post: {
                tags: ["Campaigns"],
                summary: "Select email A/B test winner",
                description: "Select winning email variant",
                responses: {
                    "200": { description: "Winner selected" },
                },
            },
        },
        "/select-nurture-ab-winner": {
            post: {
                tags: ["Campaigns"],
                summary: "Select nurture A/B test winner",
                description: "Select winning nurture campaign variant",
                responses: {
                    "200": { description: "Winner selected" },
                },
            },
        },
        "/send-ab-winner": {
            post: {
                tags: ["Campaigns"],
                summary: "Send A/B test winner",
                description: "Send winning variant to remaining audience",
                responses: {
                    "200": { description: "Winner sent" },
                },
            },
        },
        "/process-scheduled-campaigns": {
            post: {
                tags: ["Campaigns"],
                summary: "Process scheduled campaigns",
                description: "Process and send scheduled email campaigns",
                responses: {
                    "200": { description: "Campaigns processed" },
                },
            },
        },
        "/populate-campaign-content": {
            post: {
                tags: ["Campaigns"],
                summary: "Populate campaign content",
                description: "Generate and populate campaign content",
                responses: {
                    "200": { description: "Content populated" },
                },
            },
        },
        "/send-weekly-campaign": {
            post: {
                tags: ["Campaigns"],
                summary: "Send weekly campaign",
                description: "Send weekly newsletter campaign",
                responses: {
                    "200": { description: "Campaign sent" },
                },
            },
        },
        "/lead-nurture": {
            post: {
                tags: ["Leads"],
                summary: "Nurture leads",
                description: "Execute lead nurturing workflows",
                responses: {
                    "200": { description: "Leads nurtured" },
                },
            },
        },
        "/lead-scoring-automation": {
            post: {
                tags: ["Leads"],
                summary: "Lead scoring automation",
                description: "Automatically update lead scores based on behavior",
                responses: {
                    "200": { description: "Scores updated" },
                },
            },
        },
        "/optimize-send-times": {
            post: {
                tags: ["Leads"],
                summary: "Optimize email send times",
                description: "Determine optimal send times for each lead",
                responses: {
                    "200": { description: "Send times optimized" },
                },
            },
        },
        "/process-abandoned-checkouts": {
            post: {
                tags: ["Automation"],
                summary: "Process abandoned checkouts",
                description: "Send recovery emails for abandoned checkouts",
                responses: {
                    "200": { description: "Abandoned checkouts processed" },
                },
            },
        },
        "/check-expired-payments": {
            post: {
                tags: ["Automation"],
                summary: "Check expired payments",
                description: "Check for and handle expired payment intents",
                responses: {
                    "200": { description: "Expired payments checked" },
                },
            },
        },
        "/check-recovery-alerts": {
            post: {
                tags: ["Automation"],
                summary: "Check recovery alerts",
                description: "Check and send recovery alerts",
                responses: {
                    "200": { description: "Recovery alerts checked" },
                },
            },
        },
        "/maintain-event-lifecycle": {
            post: {
                tags: ["Automation"],
                summary: "Maintain event lifecycle",
                description: "Maintain and clean up event data",
                responses: {
                    "200": { description: "Events maintained" },
                },
            },
        },
        "/auto-send-summaries": {
            post: {
                tags: ["Automation"],
                summary: "Auto-send summaries",
                description: "Automatically send summary emails",
                responses: {
                    "200": { description: "Summaries sent" },
                },
            },
        },
        "/create-event": {
            post: {
                tags: ["Events"],
                summary: "Create a new event",
                description: "Create a new event in the database",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["title", "date", "time", "location"],
                                properties: {
                                    title: { type: "string" },
                                    date: { type: "string", format: "date" },
                                    time: { type: "string", format: "time" },
                                    location: { type: "string" },
                                    description: { type: "string" },
                                },
                            },
                        },
                    },
                },
                responses: {
                    "201": {
                        description: "Event created successfully",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        title: { type: "string" },
                                        date: { type: "string" },
                                        time: { type: "string" },
                                        location: { type: "string" },
                                        description: { type: "string" },
                                        id: { type: "string" },
                                        created_at: { type: "string" }
                                    },
                                },
                            },
                        },
                    },
                    "400": { description: "Missing required fields or invalid input" },
                    "500": { description: "Internal server error" },
                },
            },
        },
        "/ai-course-advisor": {
            post: {
                tags: ["AI"],
                summary: "AI course advisor",
                description: "Get AI-powered course recommendations",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                properties: {
                                    userProfile: { type: "object" },
                                    preferences: { type: "object" },
                                },
                            },
                        },
                    },
                },
                responses: {
                    "200": {
                        description: "Course recommendations",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        recommendations: { type: "array", items: { type: "object" } },
                                    },
                                },
                            },
                        },
                    },
                },
            },
        },
        "/predict-alerts": {
            post: {
                tags: ["AI"],
                summary: "Predict alerts",
                description: "Use AI to predict when alerts should be sent",
                responses: {
                    "200": { description: "Predictions generated" },
                },
            },
        },
        "/validate-predictions": {
            post: {
                tags: ["AI"],
                summary: "Validate predictions",
                description: "Validate AI prediction accuracy",
                responses: {
                    "200": { description: "Predictions validated" },
                },
            },
        },
        "/admin-enroll": {
            post: {
                tags: ["Admin"],
                summary: "Admin Manual Enrollment",
                description: "Manually enroll a user in a course. Requires Admin role.",
                security: [{ bearerAuth: [] }],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["userId", "courseId"],
                                properties: {
                                    userId: {
                                        type: "string",
                                        format: "uuid",
                                        description: "UUID of the user to enroll"
                                    },
                                    courseId: {
                                        type: "string",
                                        format: "uuid",
                                        description: "UUID of the course"
                                    },
                                },
                            },
                        },
                    },
                },
                responses: {
                    "200": {
                        description: "Enrollment successful",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        success: { type: "boolean" },
                                        message: { type: "string" },
                                        enrollment: { type: "object" }
                                    }
                                }
                            }
                        }
                    },
                    "400": { description: "Missing required fields" },
                    "401": { description: "Unauthorized" },
                    "403": { description: "Forbidden: Admin role required" },
                    "404": { description: "User or Course not found" }
                },
            },
        },
        "/manage-user-roles": {
            post: {
                tags: ["User Management"],
                summary: "Manage user roles",
                description: "Update user roles and permissions",
                responses: {
                    "200": { description: "Roles updated" },
                },
            },
        },
        "/submit-course-inquiry": {
            post: {
                tags: ["User Management"],
                summary: "Submit course inquiry",
                description: "Submit a course inquiry form",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["name", "email", "course"],
                                properties: {
                                    name: { type: "string" },
                                    email: { type: "string", format: "email" },
                                    course: { type: "string" },
                                    message: { type: "string" },
                                },
                            },
                        },
                    },
                },
                responses: {
                    "200": { description: "Inquiry submitted" },
                },
            },
        },
        "/contact-chat": {
            post: {
                tags: ["User Management"],
                summary: "Contact chat",
                description: "Send a message via contact chat",
                responses: {
                    "200": { description: "Message sent" },
                },
            },
        },
        "/form-analytics-alerts": {
            post: {
                tags: ["Alerts"],
                summary: "Form analytics alerts",
                description: "Send alerts based on form analytics",
                responses: {
                    "200": { description: "Alerts sent" },
                },
            },
        },
        "/send-sla-alert": {
            post: {
                tags: ["Alerts"],
                summary: "Send SLA alert",
                description: "Send SLA breach alerts",
                responses: {
                    "200": { description: "Alert sent" },
                },
            },
        },
        "/send-admin-notification": {
            post: {
                tags: ["Email"],
                summary: "Send admin notification",
                description: "Send notification to administrators",
                responses: {
                    "200": { description: "Notification sent" },
                },
            },
        },
        "/send-bank-transfer-instructions": {
            post: {
                tags: ["Email"],
                summary: "Send bank transfer instructions",
                description: "Send bank transfer payment instructions",
                responses: {
                    "200": { description: "Instructions sent" },
                },
            },
        },
        "/send-campaign-approval-notification": {
            post: {
                tags: ["Email"],
                summary: "Send campaign approval notification",
                description: "Notify about campaign approval status",
                responses: {
                    "200": { description: "Notification sent" },
                },
            },
        },
        "/send-chat-transcript": {
            post: {
                tags: ["Email"],
                summary: "Send chat transcript",
                description: "Email chat transcript to user",
                responses: {
                    "200": { description: "Transcript sent" },
                },
            },
        },
        "/send-conversation-summary": {
            post: {
                tags: ["Email"],
                summary: "Send conversation summary",
                description: "Send conversation summary email",
                responses: {
                    "200": { description: "Summary sent" },
                },
            },
        },
        "/send-daily-digest": {
            post: {
                tags: ["Email"],
                summary: "Send daily digest",
                description: "Send daily digest email",
                responses: {
                    "200": { description: "Digest sent" },
                },
            },
        },
        "/send-digest-emails": {
            post: {
                tags: ["Email"],
                summary: "Send digest emails",
                description: "Send digest emails to subscribers",
                responses: {
                    "200": { description: "Digests sent" },
                },
            },
        },
        "/send-discussion-email": {
            post: {
                tags: ["Email"],
                summary: "Send discussion email",
                description: "Send discussion notification email",
                responses: {
                    "200": { description: "Email sent" },
                },
            },
        },
        "/send-payment-reminder": {
            post: {
                tags: ["Email"],
                summary: "Send payment reminder",
                description: "Send payment reminder email",
                responses: {
                    "200": { description: "Reminder sent" },
                },
            },
        },
        "/send-test-notification": {
            post: {
                tags: ["Email"],
                summary: "Send test notification",
                description: "Send test notification email",
                responses: {
                    "200": { description: "Test sent" },
                },
            },
        },
        "/send-voucher-email": {
            post: {
                tags: ["Email"],
                summary: "Send voucher email",
                description: "Send voucher code via email",
                responses: {
                    "200": { description: "Voucher sent" },
                },
            },
        },
        "/get-courses": {
            get: {
                tags: ["Courses"],
                summary: "Get all courses",
                description: "Retrieve a list of courses with filtering and pagination",
                parameters: [
                    { name: "category", in: "query", schema: { type: "string" } },
                    { name: "level", in: "query", schema: { type: "string" } },
                    { name: "search", in: "query", schema: { type: "string" } },
                    { name: "limit", in: "query", schema: { type: "integer", default: 50 } },
                    { name: "offset", in: "query", schema: { type: "integer", default: 0 } },
                ],
                responses: {
                    "200": { description: "List of courses" },
                },
            },
        },
        "/get-course": {
            get: {
                tags: ["Courses"],
                summary: "Get course details",
                description: "Retrieve details for a specific course by ID",
                parameters: [
                    { name: "id", in: "query", required: true, schema: { type: "string" } },
                ],
                responses: {
                    "200": { description: "Course details" },
                    "404": { description: "Course not found" },
                },
            },
        },
        "/get-course-by-slug": {
            get: {
                tags: ["Courses"],
                summary: "Get course by slug",
                description: "Retrieve details for a specific course by its slug identifier",
                parameters: [
                    { name: "slug", in: "query", required: true, schema: { type: "string" }, description: "Course slug (e.g., 'aml-compliance-course')" },
                ],
                responses: {
                    "200": {
                        description: "Course details",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        course: { type: "object" },
                                    },
                                },
                            },
                        },
                    },
                    "404": { description: "Course not found" },
                    "400": { description: "Course slug is required" },
                },
            },
        },
        "/get-jobs": {
            get: {
                tags: ["Jobs"],
                summary: "Get all jobs",
                description: "Retrieve a list of jobs with filtering",
                parameters: [
                    { name: "status", in: "query", schema: { type: "string", default: "active" } },
                    { name: "type", in: "query", schema: { type: "string" } },
                    { name: "location", in: "query", schema: { type: "string" } },
                    { name: "search", in: "query", schema: { type: "string" } },
                    { name: "limit", in: "query", schema: { type: "integer", default: 50 } },
                    { name: "offset", in: "query", schema: { type: "integer", default: 0 } },
                ],
                responses: {
                    "200": { description: "List of jobs" },
                },
            },
        },
        "/get-job": {
            get: {
                tags: ["Jobs"],
                summary: "Get job details",
                description: "Retrieve details for a specific job by ID",
                parameters: [
                    { name: "id", in: "query", required: true, schema: { type: "string" } },
                ],
                responses: {
                    "200": { description: "Job details" },
                    "404": { description: "Job not found" },
                },
            },
        },

        "/get-blog": {
            get: {
                tags: ["Blogs"],
                summary: "Get blog details",
                description: "Retrieve details for a specific blog by slug",
                parameters: [
                    { name: "slug", in: "query", required: true, schema: { type: "string" } },
                ],
                responses: {
                    "200": { description: "Blog details" },
                    "404": { description: "Blog not found" },
                },
            },
        },
        "/upload-asset": {
            post: {
                tags: ["Blogs"],
                summary: "Upload asset",
                description: "Upload an image or file to S3 and get the CloudFront URL",
                requestBody: {
                    required: true,
                    content: {
                        "multipart/form-data": {
                            schema: {
                                type: "object",
                                required: ["file"],
                                properties: {
                                    file: { type: "string", format: "binary", description: "The file to upload" },
                                    prefix: { type: "string", example: "blog/images", description: "S3 path prefix" },
                                },
                            },
                        },
                    },
                },
                responses: {
                    "201": {
                        description: "Asset uploaded successfully",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        url: { type: "string", format: "uri" },
                                        path: { type: "string" },
                                        filename: { type: "string" },
                                    },
                                },
                            },
                        },
                    },
                    "400": { description: "No file provided" },
                    "500": { description: "Internal server error" },
                },
            },
        },
        "/create-blog-post": {
            post: {
                tags: ["Blogs"],
                summary: "Create blog post",
                description: "Create a new blog post article",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["title", "slug", "content"],
                                properties: {
                                    title: { type: "string", example: "My New Blog Post" },
                                    slug: { type: "string", example: "my-new-blog-post" },
                                    content: { type: "string", example: "<p>Hello world!</p>" },
                                    excerpt: { type: "string" },
                                    featured_image_url: { type: "string", format: "uri" },
                                    author_name: { type: "string", default: "Titans Careers Team" },
                                    category: { type: "string" },
                                    tags: { type: "array", items: { type: "string" } },
                                    is_published: { type: "boolean", default: false },
                                    published_at: { type: "string", format: "date-time" },
                                    meta_title: { type: "string" },
                                    meta_description: { type: "string" },
                                },
                            },
                        },
                        "multipart/form-data": {
                            schema: {
                                type: "object",
                                required: ["title", "slug", "content"],
                                properties: {
                                    title: { type: "string", description: "Blog title" },
                                    slug: { type: "string", description: "URL friendly slug" },
                                    content: { type: "string", description: "HTML content" },
                                    excerpt: { type: "string", description: "Short summary" },
                                    featured_image_url: { type: "string", description: "Image URL" },
                                    author_name: { type: "string", default: "Titans Careers Team" },
                                    category: { type: "string" },
                                    tags: { type: "string", description: "Comma separated tags (e.g. tech, news)" },
                                    is_published: { type: "boolean", default: false },
                                    published_at: { type: "string", format: "date-time" },
                                    meta_title: { type: "string" },
                                    meta_description: { type: "string" },
                                },
                            },
                        },
                    },
                },
                responses: {
                    "201": {
                        description: "Blog post created successfully",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        id: { type: "string", format: "uuid" },
                                        slug: { type: "string" },
                                        title: { type: "string" },
                                    },
                                },
                            },
                        },
                    },
                    "400": { description: "Missing required fields" },
                    "409": { description: "Slug already exists" },
                    "500": { description: "Internal server error" },
                },
            },
        },
        "/get-consultations": {
            get: {
                tags: ["Consultations"],
                summary: "Get consultations",
                description: "Retrieve consultation requests",
                parameters: [
                    { name: "status", in: "query", schema: { type: "string" } },
                    { name: "limit", in: "query", schema: { type: "integer", default: 50 } },
                    { name: "offset", in: "query", schema: { type: "integer", default: 0 } },
                ],
                responses: {
                    "200": { description: "List of consultations" },
                },
            },
        },
        "/get-registrations": {
            get: {
                tags: ["Registrations"],
                summary: "Get registrations",
                description: "Retrieve course registrations",
                parameters: [
                    { name: "status", in: "query", schema: { type: "string" } },
                    { name: "course_name", in: "query", schema: { type: "string" } },
                    { name: "limit", in: "query", schema: { type: "integer", default: 50 } },
                    { name: "offset", in: "query", schema: { type: "integer", default: 0 } },
                ],
                responses: {
                    "200": { description: "List of registrations" },
                },
            },
        },
        "/get-events": {
            get: {
                tags: ["Events"],
                summary: "Get events",
                description: "Retrieve events",
                parameters: [
                    { name: "is_active", in: "query", schema: { type: "boolean" } },
                    { name: "limit", in: "query", schema: { type: "integer", default: 50 } },
                    { name: "offset", in: "query", schema: { type: "integer", default: 0 } },
                ],
                responses: {
                    "200": { description: "List of events" },
                },
            },
        },
        "/get-monitoring-alerts": {
            get: {
                tags: ["Monitoring"],
                summary: "Get monitoring alerts",
                description: "Retrieve AML/KYC monitoring alerts",
                parameters: [
                    { name: "status", in: "query", schema: { type: "string" } },
                    { name: "severity", in: "query", schema: { type: "string" } },
                    { name: "monitoring_type", in: "query", schema: { type: "string" } },
                    { name: "limit", in: "query", schema: { type: "integer", default: 50 } },
                    { name: "offset", in: "query", schema: { type: "integer", default: 0 } },
                ],
                responses: {
                    "200": { description: "List of alerts" },
                },
            },
        },
        "/get-monitoring-cases": {
            get: {
                tags: ["Monitoring"],
                summary: "Get monitoring cases",
                description: "Retrieve AML/KYC monitoring cases",
                parameters: [
                    { name: "status", in: "query", schema: { type: "string" } },
                    { name: "priority", in: "query", schema: { type: "string" } },
                    { name: "assign_to", in: "query", schema: { type: "string" } },
                    { name: "limit", in: "query", schema: { type: "integer", default: 50 } },
                    { name: "offset", in: "query", schema: { type: "integer", default: 0 } },
                ],
                responses: {
                    "200": { description: "List of cases" },
                },
            },
        },
        "/get-modules": {
            get: {
                tags: ["Courses"],
                summary: "Get course modules",
                description: "Retrieve course modules/sections",
                parameters: [
                    { name: "course_id", in: "query", schema: { type: "string" } },
                    { name: "search", in: "query", schema: { type: "string" } },
                    { name: "limit", in: "query", schema: { type: "integer", default: 50 } },
                    { name: "offset", in: "query", schema: { type: "integer", default: 0 } },
                ],
                responses: {
                    "200": { description: "List of modules" },
                },
            },
        },
        "/get-course-library": {
            get: {
                tags: ["Courses"],
                summary: "Get course library",
                description: "Retrieve course videos and materials",
                parameters: [
                    { name: "course_id", in: "query", schema: { type: "string" } },
                    { name: "search", in: "query", schema: { type: "string" } },
                    { name: "limit", in: "query", schema: { type: "integer", default: 50 } },
                    { name: "offset", in: "query", schema: { type: "integer", default: 0 } },
                ],
                responses: {
                    "200": { description: "List of library items" },
                },
            },
        },
        "/get-quiz-questions": {
            get: {
                tags: ["Courses"],
                summary: "Get quiz questions",
                description: "Retrieve quiz questions",
                parameters: [
                    { name: "quiz_id", in: "query", schema: { type: "string" } },
                    { name: "type", in: "query", schema: { type: "string" } },
                    { name: "limit", in: "query", schema: { type: "integer", default: 50 } },
                    { name: "offset", in: "query", schema: { type: "integer", default: 0 } },
                ],
                responses: {
                    "200": { description: "List of questions" },
                },
            },
        },
        "/get-users": {
            get: {
                tags: ["User Management"],
                summary: "Get users",
                description: "Retrieve user profiles",
                parameters: [
                    { name: "role", in: "query", schema: { type: "string" } },
                    { name: "search", in: "query", schema: { type: "string" } },
                    { name: "limit", in: "query", schema: { type: "integer", default: 50 } },
                    { name: "offset", in: "query", schema: { type: "integer", default: 0 } },
                ],
                responses: {
                    "200": { description: "List of users" },
                },
            },
        },
        "/get-teachers": {
            get: {
                tags: ["User Management"],
                summary: "Get teachers",
                description: "Retrieve teacher profiles",
                parameters: [
                    { name: "is_verified", in: "query", schema: { type: "boolean" } },
                    { name: "search", in: "query", schema: { type: "string" } },
                    { name: "limit", in: "query", schema: { type: "integer", default: 50 } },
                    { name: "offset", in: "query", schema: { type: "integer", default: 0 } },
                ],
                responses: {
                    "200": { description: "List of teachers" },
                },
            },
        },
        "/get-course-progress": {
            get: {
                tags: ["Courses"],
                summary: "Get course progress",
                description: "Retrieve student progress tracking",
                parameters: [
                    { name: "user_id", in: "query", schema: { type: "string" } },
                    { name: "course_id", in: "query", schema: { type: "string" } },
                    { name: "limit", in: "query", schema: { type: "integer", default: 50 } },
                    { name: "offset", in: "query", schema: { type: "integer", default: 0 } },
                ],
                responses: {
                    "200": { description: "List of progress records" },
                },
            },
        },
        "/create-course": {
            post: {
                tags: ["Courses"],
                summary: "Create a new course",
                description: "Create a new course (Public)",

                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["title"],
                                properties: {
                                    // Title (will be mapped to name)
                                    title: {
                                        type: "string",
                                        description: "Course title (required, will be mapped to name)",
                                        example: "Advanced Software Testing"
                                    },
                                    // Alternative to title
                                    name: {
                                        type: "string",
                                        description: "Course name (alternative to title)",
                                        example: "Advanced Software Testing"
                                    },
                                    // Slug (auto-generated from title if not provided)
                                    slug: {
                                        type: "string",
                                        description: "URL slug (auto-generated from title if not provided)",
                                        example: "advanced-software-testing"
                                    },

                                    // Basic course info
                                    level: {
                                        type: "string",
                                        description: "Course difficulty level",
                                        enum: ["Beginner", "Beginner Friendly", "Intermediate", "Advanced"],
                                        example: "Intermediate"
                                    },
                                    price: {
                                        type: "number",
                                        description: "Current course price",
                                        example: 799
                                    },
                                    original_price: {
                                        type: "number",
                                        description: "Original price before discount",
                                        example: 1200
                                    },
                                    description: {
                                        type: "string",
                                        description: "Full course description",
                                        example: "Learn end-to-end QA from manual testing to automation. Write test cases, manage defects in Jira, test APIs, and understand Agile delivery."
                                    },
                                    preview_description: {
                                        type: "string",
                                        description: "Short preview description for course cards",
                                        example: "Master essential methodologies to ensure software quality and become a job-ready QA professional."
                                    },
                                    course_image: {
                                        type: "string",
                                        format: "uri",
                                        description: "URL to course image",
                                        example: "https://titanscareers.s3.eu-north-1.amazonaws.com/software-testing.webp"
                                    },
                                    estimated_time: {
                                        type: "string",
                                        description: "Course duration",
                                        example: "12 weeks"
                                    },

                                    // Category object
                                    category: {
                                        type: "object",
                                        description: "Course category information",
                                        properties: {
                                            id: {
                                                type: "integer",
                                                description: "Category ID",
                                                example: 1
                                            },
                                            name: {
                                                type: "string",
                                                description: "Category name",
                                                example: "Software Skill"
                                            }
                                        }
                                    },

                                    // Course includes object
                                    course_include: {
                                        type: "object",
                                        description: "What's included in the course",
                                        properties: {
                                            include: {
                                                type: "string",
                                                description: "Main include item",
                                                example: "Live instructor-led sessions covering testing theory and real-world bug hunting scenarios"
                                            },
                                            include2: {
                                                type: "string",
                                                description: "Second include item",
                                                example: "Hands-on training with manual testing techniques and test management tools (JIRA, TestRail)"
                                            },
                                            include3: {
                                                type: "string",
                                                description: "Third include item",
                                                example: "Practical exposure to test automation fundamentals with Selenium WebDriver and Python/Java basics"
                                            },
                                            include4: {
                                                type: "string",
                                                description: "Fourth include item",
                                                example: "Interactive bug bashes, test case creation workshops, and Agile testing simulations"
                                            },
                                            include5: {
                                                type: "string",
                                                description: "Fifth include item",
                                                example: "Portfolio building with real bug reports, test plans, and interview prep for Junior QA roles"
                                            },
                                            include6: {
                                                type: "string",
                                                description: "Sixth include item",
                                                example: "Access to downloadable test case templates, bug report formats, and checklist frameworks"
                                            },
                                            include7: {
                                                type: "string",
                                                description: "Seventh include item",
                                                example: "Industry-recognized certificate of completion validating your testing competencies"
                                            }
                                        }
                                    },

                                    // Target audience object
                                    target_audience: {
                                        type: "object",
                                        description: "Target audience information",
                                        properties: {
                                            audiences: {
                                                type: "array",
                                                description: "List of target audiences",
                                                items: { type: "string" },
                                                example: [
                                                    "Beginners and career changers looking to enter the high-demand field of software quality assurance",
                                                    "IT support, computer science graduates, or developers wanting to understand testing perspectives",
                                                    "Professionals in non-technical roles seeking to transition into a structured tech career path",
                                                    "Aspiring Manual Testers, QA Analysts, Automation Test Engineers, or Software Testers"
                                                ]
                                            }
                                        }
                                    },

                                    // Learning outcomes object
                                    learning_outcomes: {
                                        type: "object",
                                        description: "Learning outcomes",
                                        properties: {
                                            outcomes: {
                                                type: "array",
                                                description: "List of learning outcomes",
                                                items: { type: "string" },
                                                example: [
                                                    "How to design, execute, and document comprehensive test cases for various software applications",
                                                    "Techniques for identifying, reporting, and tracking bugs using industry-standard tools and methodologies",
                                                    "How to apply Software Development Life Cycle (SDLC) and testing principles in Agile/Scrum environments",
                                                    "How to implement basic test automation scripts to enhance testing efficiency and coverage"
                                                ]
                                            }
                                        }
                                    },

                                    // Required materials object
                                    required_materials: {
                                        type: "object",
                                        description: "Required materials and prerequisites",
                                        properties: {
                                            requirements: {
                                                type: "array",
                                                description: "List of requirements",
                                                items: { type: "string" },
                                                example: [
                                                    "No prior programming or testing experience required",
                                                    "Basic computer literacy and consistent internet access",
                                                    "A logical mindset, attention to detail, and a willingness to learn systematic approaches",
                                                    "An interest in software quality, problem-solving, and technology"
                                                ]
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                },
                responses: {
                    "201": {
                        description: "Course created successfully",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        id: {
                                            type: "string",
                                            format: "uuid",
                                            example: "a31f3cdd-9337-4a0e-82ed-69a97d5f1499"
                                        },
                                        mongo_id: {
                                            type: "string",
                                            nullable: true,
                                            example: null
                                        },
                                        name: {
                                            type: "string",
                                            example: "Software Testing"
                                        },
                                        slug: {
                                            type: "string",
                                            example: "software-testing"
                                        },
                                        data: {
                                            type: "object",
                                            description: "JSON object containing all course details"
                                        },
                                        created_at: {
                                            type: "string",
                                            format: "date-time",
                                            example: "2026-01-07T20:01:50.042093+00:00"
                                        },
                                        updated_at: {
                                            type: "string",
                                            format: "date-time",
                                            example: "2026-01-07T20:01:50.042093+00:00"
                                        }
                                    }
                                }
                            }
                        }
                    },
                    "400": {
                        description: "Bad request - missing required fields",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        error: {
                                            type: "string",
                                            example: "Title is required"
                                        }
                                    }
                                }
                            }
                        }
                    },
                    "401": {
                        description: "Unauthorized - Admin access required",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        error: {
                                            type: "string",
                                            example: "Unauthorized: Admin access required"
                                        }
                                    }
                                }
                            }
                        }
                    },
                    "405": {
                        description: "Method not allowed - Use POST",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        error: {
                                            type: "string",
                                            example: "Method not allowed. Use POST to create courses."
                                        }
                                    }
                                }
                            }
                        }
                    },
                    "500": {
                        description: "Internal server error",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        error: {
                                            type: "string",
                                            example: "Database error or internal server error"
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        },
        "/update-course": {
            patch: {
                tags: ["Courses"],
                summary: "Update course",
                description: "Update an existing course (Admin only)",
                security: [{ bearerAuth: [] }],
                requestBody: {
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["id", "updates"],
                                properties: {
                                    id: {
                                        type: "string",
                                        format: "uuid",
                                        example: "a31f3cdd-9337-4a0e-82ed-69a97d5f1499"
                                    },
                                    updates: {
                                        type: "object",
                                        description: "Fields to update. Top-level fields (name, slug) update the course table directly. All other fields update the data JSON object.",
                                        properties: {
                                            // Top-level fields (direct table columns)
                                            name: {
                                                type: "string",
                                                description: "Course name (top-level field)",
                                                example: "Advanced Software Testing"
                                            },
                                            slug: {
                                                type: "string",
                                                description: "URL slug (top-level field)",
                                                example: "advanced-software-testing"
                                            },

                                            // Fields that go inside the data JSON object
                                            level: {
                                                type: "string",
                                                description: "Course difficulty level",
                                                example: "Intermediate"
                                            },
                                            price: {
                                                type: "number",
                                                description: "Current course price",
                                                example: 799
                                            },
                                            original_price: {
                                                type: "number",
                                                description: "Original price before discount",
                                                example: 1200
                                            },
                                            description: {
                                                type: "string",
                                                description: "Full course description",
                                                example: "Updated course description with new content..."
                                            },
                                            preview_description: {
                                                type: "string",
                                                description: "Short preview description",
                                                example: "Master essential methodologies to ensure software quality"
                                            },
                                            course_image: {
                                                type: "string",
                                                format: "uri",
                                                description: "URL to course image",
                                                example: "https://titanscareers.s3.eu-north-1.amazonaws.com/updated-image.webp"
                                            },
                                            estimated_time: {
                                                type: "string",
                                                description: "Course duration",
                                                example: "14 weeks"
                                            },

                                            // Complex nested objects
                                            category: {
                                                type: "object",
                                                description: "Course category information",
                                                properties: {
                                                    id: { type: "integer", example: 1 },
                                                    name: { type: "string", example: "Software Skill" }
                                                }
                                            },

                                            course_include: {
                                                type: "object",
                                                description: "What's included in the course",
                                                properties: {
                                                    include: { type: "string", example: "Live instructor-led sessions" },
                                                    include2: { type: "string", example: "Hands-on training" },
                                                    include3: { type: "string", example: "Practical exposure" },
                                                    include4: { type: "string", example: "Interactive workshops" },
                                                    include5: { type: "string", example: "Portfolio building" },
                                                    include6: { type: "string", example: "Access to templates" },
                                                    include7: { type: "string", example: "Certificate of completion" }
                                                }
                                            },

                                            target_audience: {
                                                type: "object",
                                                description: "Target audience information",
                                                properties: {
                                                    audiences: {
                                                        type: "array",
                                                        items: { type: "string" },
                                                        example: [
                                                            "Beginners and career changers",
                                                            "IT support professionals",
                                                            "Recent graduates"
                                                        ]
                                                    }
                                                }
                                            },

                                            learning_outcomes: {
                                                type: "object",
                                                description: "Learning outcomes",
                                                properties: {
                                                    outcomes: {
                                                        type: "array",
                                                        items: { type: "string" },
                                                        example: [
                                                            "How to design test cases",
                                                            "Techniques for bug tracking",
                                                            "Apply SDLC principles"
                                                        ]
                                                    }
                                                }
                                            },

                                            required_materials: {
                                                type: "object",
                                                description: "Required materials and prerequisites",
                                                properties: {
                                                    requirements: {
                                                        type: "array",
                                                        items: { type: "string" },
                                                        example: [
                                                            "No prior experience required",
                                                            "Basic computer literacy",
                                                            "Logical mindset"
                                                        ]
                                                    }
                                                }
                                            }
                                        },
                                        additionalProperties: false
                                    }
                                }
                            }
                        }
                    }
                },
                responses: {
                    "200": {
                        description: "Course updated successfully",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        id: { type: "string", format: "uuid" },
                                        mongo_id: { type: "string", nullable: true },
                                        name: { type: "string" },
                                        slug: { type: "string" },
                                        data: { type: "object" },
                                        created_at: { type: "string", format: "date-time" },
                                        updated_at: { type: "string", format: "date-time" }
                                    }
                                }
                            }
                        }
                    },
                    "400": {
                        description: "Bad request - missing ID or no updates provided"
                    },
                    "401": {
                        description: "Unauthorized - Admin access required"
                    },
                    "404": {
                        description: "Course not found"
                    },
                    "405": {
                        description: "Method not allowed - Use PATCH"
                    },
                    "500": {
                        description: "Internal server error"
                    }
                }
            }
        },
        "/delete-course": {
            delete: {
                tags: ["Courses"],
                summary: "Delete course",
                description: "Delete a course (Admin only)",
                security: [{ bearerAuth: [] }],
                parameters: [
                    { name: "id", in: "query", schema: { type: "string" }, required: true },
                ],
                responses: {
                    "200": { description: "Course deleted" },
                    "401": { description: "Unauthorized" },
                },
            },
        },
        "/create-job": {
            post: {
                tags: ["Jobs"],
                summary: "Create job",
                description: "Create a new job (Admin only)",
                security: [{ bearerAuth: [] }],
                requestBody: {
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["title"],
                                properties: {
                                    title: { type: "string" },
                                    // Add other properties
                                },
                            },
                        },
                    },
                },
                responses: {
                    "201": { description: "Job created" },
                    "401": { description: "Unauthorized" },
                },
            },
        },
        "/update-job": {
            put: {
                tags: ["Jobs"],
                summary: "Update job",
                description: "Update an existing job (Admin only)",
                security: [{ bearerAuth: [] }],
                requestBody: {
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["id"],
                                properties: {
                                    id: { type: "string" },
                                    // Add other properties
                                },
                            },
                        },
                    },
                },
                responses: {
                    "200": { description: "Job updated" },
                    "401": { description: "Unauthorized" },
                },
            },
        },
        "/delete-job": {
            delete: {
                tags: ["Jobs"],
                summary: "Delete job",
                description: "Delete a job (Admin only)",
                security: [{ bearerAuth: [] }],
                parameters: [
                    { name: "id", in: "query", schema: { type: "string" }, required: true },
                ],
                responses: {
                    "200": { description: "Job deleted" },
                    "401": { description: "Unauthorized" },
                },
            },
        },
        "/academy-integration": {
            post: {
                tags: ["User Management"],
                summary: "Academy integration",
                description: "Integrate with academy platform",
                responses: {
                    "200": { description: "Integration successful" },
                },
            },
        },
        "/register": {
            post: {
                tags: ["Authentication"],
                summary: "Register new user",
                description: "Register a new user account with optional profile details",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["email", "password", "username"],
                                properties: {
                                    email: { type: "string", format: "email", example: "user@example.com" },
                                    password: { type: "string", format: "password", example: "strong-password" },
                                    username: { type: "string", example: "johndoe" },
                                    userType: {
                                        type: "string",
                                        enum: ["customusers", "bloguser", "teacherprofiles"],
                                        default: "customusers",
                                        description: "Type of user profile to create"
                                    },
                                    firstName: { type: "string", example: "John" },
                                    lastName: { type: "string", example: "Doe" },
                                    role: { type: "string", description: "Specific role override (optional)" },
                                },
                            },
                        },
                    },
                },
                responses: {
                    "201": {
                        description: "User registered successfully",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        success: { type: "boolean", example: true },
                                        message: { type: "string", example: "User registered successfully" },
                                        token: { type: "string" },
                                        user: {
                                            type: "object",
                                            properties: {
                                                id: { type: "string", format: "uuid" },
                                                email: { type: "string" },
                                                username: { type: "string" },
                                                role: { type: "string" },
                                                userType: { type: "string" },
                                            },
                                        },
                                    },
                                },
                            },
                        },
                    },
                    "400": { description: "Missing required fields or invalid input" },
                    "409": { description: "Email already registered" },
                    "500": { description: "Internal server error" },
                },
            },
        },
        "/login": {
            post: {
                tags: ["Authentication"],
                summary: "User login",
                description: "Authenticate user with email and password, returns JWT token",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["email", "password"],
                                properties: {
                                    email: { type: "string", format: "email", example: "user@example.com" },
                                    password: { type: "string", format: "password", example: "your-password" },
                                },
                            },
                        },
                    },
                },
                responses: {
                    "200": {
                        description: "Login successful",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        success: { type: "boolean", example: true },
                                        token: { type: "string", example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." },
                                        user: {
                                            type: "object",
                                            properties: {
                                                id: { type: "string", format: "uuid" },
                                                email: { type: "string", format: "email" },
                                                username: { type: "string" },
                                                role: { type: "string" },
                                                userType: { type: "string", example: "bloguser" },
                                            },
                                        },
                                    },
                                },
                            },
                        },
                    },
                    "401": { description: "Invalid email or password" },
                    "400": { description: "Missing required fields" },
                },
            },
        },
        "/me": {
            get: {
                tags: ["Authentication"],
                summary: "Get current user",
                description: "Get authenticated user information (requires JWT token)",
                security: [{ BearerAuth: [] }],
                responses: {
                    "200": {
                        description: "User information",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        message: { type: "string" },
                                        user: {
                                            type: "object",
                                            properties: {
                                                id: { type: "string", format: "uuid" },
                                                email: { type: "string", format: "email" },
                                                username: { type: "string" },
                                                role: { type: "string" },
                                            },
                                        },
                                    },
                                },
                            },
                        },
                    },
                    "401": { description: "Unauthorized - Invalid or missing token" },
                },
            },
        },
        "/book-free-session": {
            post: {
                tags: ["Leads"],
                summary: "Book a free session",
                description: "Book a free session for a course",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["fullName", "email", "whatsappNumber", "courseSlug", "courseTitle"],
                                properties: {
                                    fullName: { type: "string", example: "John Doe" },
                                    email: { type: "string", format: "email", example: "john@example.com" },
                                    whatsappNumber: { type: "string", example: "+1234567890" },
                                    courseSlug: { type: "string", example: "introduction-to-programming" },
                                    courseTitle: { type: "string", example: "Introduction to Programming" },
                                },
                            },
                        },
                    },
                },
                responses: {
                    "200": {
                        description: "Booking successful",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        success: { type: "boolean", example: true },
                                        bookingId: { type: "string", format: "uuid" },
                                        message: { type: "string" },
                                    },
                                },
                            },
                        },
                    },
                    "400": { description: "Missing required fields or invalid email" },
                    "429": { description: "Too many booking requests" },
                    "500": { description: "Internal server error" },
                },
            },
        },
        "/career-insights": {
            post: {
                tags: ["Leads"],
                summary: "Submit career insights",
                description: "Submit career interest for a course",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["firstName", "email", "whatsappNo", "interestedCourse"],
                                properties: {
                                    firstName: { type: "string", example: "John" },
                                    email: { type: "string", format: "email", example: "john@example.com" },
                                    whatsappNo: { type: "string", example: "+1234567890" },
                                    interestedCourse: { type: "string", example: "aml-kyc" },
                                },
                            },
                        },
                    },
                },
                responses: {
                    "200": {
                        description: "Submission successful",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        success: { type: "boolean", example: true },
                                        submissionId: { type: "string", format: "uuid" },
                                        message: { type: "string" },
                                    },
                                },
                            },
                        },
                    },
                    "400": { description: "Missing required fields or invalid email" },
                    "429": { description: "Too many submission requests" },
                    "500": { description: "Internal server error" },
                },
            },
        },
        "/register-for-resources": {
            post: {
                tags: ["Leads"],
                summary: "Register for resources",
                description: "Register to access career resources. Contacts are added to Brevo list 37 if subscribed to newsletter, or list 38 if not.",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["name", "email", "phoneNumber", "subscribeToNewsletter"],
                                properties: {
                                    name: { type: "string", example: "John Doe" },
                                    email: { type: "string", format: "email", example: "john@example.com" },
                                    phoneNumber: { type: "string", example: "+1234567890" },
                                    subscribeToNewsletter: { type: "boolean", default: false },
                                },
                            },
                        },
                    },
                },
                responses: {
                    "200": {
                        description: "Registration successful",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        success: { type: "boolean", example: true },
                                        registrationId: { type: "string", format: "uuid" },
                                        message: { type: "string" },
                                    },
                                },
                            },
                        },
                    },
                    "400": { description: "Missing required fields or invalid email" },
                    "429": { description: "Too many registration requests" },
                    "500": { description: "Internal server error" },
                },
            },
        },
        "/get-blogs": {
            "get": {
                "tags": ["Blogs"],
                "summary": "Get all blog posts",
                "description": "Retrieves all blog posts with optional filtering.",
                "operationId": "getBlogs",
                "parameters": [
                    {
                        "name": "category",
                        "in": "query",
                        "description": "Filter by category",
                        "required": false,
                        "schema": {
                            "type": "string"
                        }
                    },
                    {
                        "name": "status",
                        "in": "query",
                        "description": "Filter by status (default: 'published')",
                        "required": false,
                        "schema": {
                            "type": "string",
                            "enum": [
                                "published",
                                "draft"
                            ]
                        }
                    },
                    {
                        "name": "search",
                        "in": "query",
                        "description": "Search term for title, content, or excerpt",
                        "required": false,
                        "schema": {
                            "type": "string"
                        }
                    }
                ],
                "responses": {
                    "200": {
                        "description": "List of blogs",
                        "content": {
                            "application/json": {
                                "schema": {
                                    "type": "object",
                                    "properties": {
                                        "blogs": {
                                            "type": "array",
                                            "items": {
                                                "$ref": "#/components/schemas/BlogPost"
                                            }
                                        },
                                        "total": {
                                            "type": "integer"
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        },
        "/update-blog": {
            "put": {
                "tags": ["Blogs"],
                "summary": "Update a blog post",
                "description": "Updates an existing blog post by ID or Slug.",
                "operationId": "updateBlog",
                requestBody: {
                    "required": true,
                    "content": {
                        "application/json": {
                            "schema": {
                                "allOf": [
                                    {
                                        "$ref": "#/components/schemas/BlogPost"
                                    },
                                    {
                                        "type": "object",
                                        "properties": {
                                            "id": { "type": "string" },
                                            "old_slug": { "type": "string" }
                                        }
                                    }
                                ]
                            }
                        },
                        "multipart/form-data": {
                            "schema": {
                                "type": "object",
                                "properties": {
                                    "id": { "type": "string", "description": "ID of blog to update (optional if old_slug provided)" },
                                    "old_slug": { "type": "string", "description": "Current slug of blog to update (optional if id provided)" },
                                    "title": { "type": "string", "description": "New title" },
                                    "slug": { "type": "string", "description": "New slug" },
                                    "content": { "type": "string", "description": "New content" },
                                    "excerpt": { "type": "string", "description": "New excerpt" },
                                    "featured_image_url": { "type": "string", "description": "New image URL" },
                                    "author_name": { "type": "string" },
                                    "category": { "type": "string" },
                                    "tags": { "type": "string", "description": "Comma separated tags" },
                                    "is_published": { "type": "boolean" },
                                    "published_at": { "type": "string", "format": "date-time" },
                                    "meta_title": { "type": "string" },
                                    "meta_description": { "type": "string" }
                                }
                            }
                        }
                    }
                },
                "responses": {
                    "200": {
                        "description": "Blog updated successfully",
                        "content": {
                            "application/json": {
                                "schema": {
                                    "$ref": "#/components/schemas/BlogPost"
                                }
                            }
                        }
                    }
                }
            }
        },
        "/delete-blog": {
            "delete": {
                "tags": ["Blogs"],
                "summary": "Delete a blog post",
                "description": "Deletes a blog post by ID.",
                "operationId": "deleteBlog",
                "parameters": [
                    {
                        "name": "id",
                        "in": "query",
                        "required": true,
                        "schema": { "type": "string" },
                        "description": "The unique ID of the blog post to delete"
                    }
                ],
                "responses": {
                    "200": {
                        "description": "Blog deleted successfully"
                    }
                }
            }
        },
        "/get-event": {
            get: {
                tags: ["Events"],
                summary: "Get event by ID",
                description: "Retrieve a single event by its ID",
                parameters: [
                    {
                        name: "id",
                        in: "query",
                        required: true,
                        schema: { type: "string", format: "uuid" },
                        description: "Event ID",
                    },
                ],
                responses: {
                    "200": {
                        description: "Event details",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        event: { type: "object" },
                                    },
                                },
                            },
                        },
                    },
                    "404": { description: "Event not found" },
                    "400": { description: "Event ID is required" },
                },
            },
        },
    },
    components: {
        schemas: {
            BlogPost: {
                type: "object",
                properties: {
                    id: { type: "string", format: "uuid" },
                    title: { type: "string" },
                    slug: { type: "string" },
                    content: { type: "string" },
                    excerpt: { type: "string" },
                    featured_image_url: { type: "string", format: "uri" },
                    author_name: { type: "string" },
                    category: { type: "string" },
                    tags: { type: "array", items: { type: "string" } },
                    status: { type: "string", enum: ["published", "draft"] },
                    created_at: { type: "string", format: "date-time" },
                    updated_at: { type: "string", format: "date-time" },
                    meta_title: { type: "string" },
                    meta_description: { type: "string" }
                }
            }
        },
        securitySchemes: {
            ApiKeyAuth: {
                type: "apiKey",
                in: "header",
                name: "apikey",
                description: "Supabase API key",
            },
            BearerAuth: {
                type: "http",
                scheme: "bearer",
                description: "JWT token from Supabase Auth",
            },
        },
    },
    security: [
        {
            ApiKeyAuth: [],
        },
    ],
};
