import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import Stripe from 'https://esm.sh/stripe@14.21.0';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Robust environment variable lookup
    const stripeKey = Deno.env.get('secrete_livekeys') || Deno.env.get('STRIPE_SECRET_KEY') || Deno.env.get('SECRETE_KEY') || Deno.env.get('SECRET_KEY');
    const resendKey = Deno.env.get('RESEND_API_KEY') || Deno.env.get('BREVO_API_KEY');
    const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET');
    const supabaseUrl = Deno.env.get('SUPABASE_URL') || `https://${Deno.env.get('SUPABASE_PROJECT_REF') || 'bzxzsidcifkhedydujqb'}.supabase.co`;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!stripeKey) throw new Error('Stripe secret key not configured');
    if (!supabaseUrl || !supabaseServiceKey) throw new Error('Supabase configuration missing');

    const stripe = new Stripe(stripeKey.trim(), {
      apiVersion: '2023-10-16',
    });

    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    console.log('Supabase client initialized with URL:', supabaseUrl, 'Service Key present:', !!supabaseServiceKey);

    const signature = req.headers.get('stripe-signature');
    const body = await req.text();

    let event: Stripe.Event;
    if (webhookSecret && signature) {
      try {
        event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
      } catch (err) {
        console.error('Webhook signature verification failed:', err);
        return new Response(JSON.stringify({ error: 'Signature verification failed' }), { status: 400 });
      }
    } else {
      console.warn('Handling unverified webhook event (no secret or signature)');
      event = JSON.parse(body);
    }

    let debugInfo: any = { event: event.type };
    let sessionObj: any = null;

    console.log('Processing event:', event.type);

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;
      sessionObj = session;
      const customerEmail = session.customer_details?.email;
      const { courseSlug, courseTitle, paymentIntentId, userEmail } = session.metadata || {};
      const amountTotal = session.amount_total ? session.amount_total / 100 : 0;

      debugInfo.intentId = paymentIntentId;
      debugInfo.metadata = session.metadata;

      console.log('Parsed session data:', { customerEmail, courseSlug, paymentIntentId, amountTotal });

      // Update payment intent
      if (paymentIntentId) {
        console.log('STRICT CHECK: Attempting to update payment intent ID:', `"${paymentIntentId}"`);

        // Check if it exists first
        const { data: existing, error: checkError } = await supabase
          .from('payment_intents')
          .select('id, payment_status')
          .eq('id', paymentIntentId.trim())
          .single();

        debugInfo.existing = existing;
        debugInfo.checkError = checkError;
        console.log('STRICT CHECK: Existing record found:', existing, 'Check error:', checkError);

        const { data: updateData, error: updateError } = await supabase
          .from('payment_intents')
          .update({
            payment_status: 'completed',
            completed_at: new Date().toISOString(),
            provider_session_id: session.id
          })
          .eq('id', paymentIntentId.trim())
          .select();

        debugInfo.updateData = updateData;
        debugInfo.updateError = updateError;
        console.log('Update result:', { updateData, updateError });
      }

      // Record enrollment transaction
      if (customerEmail) {
        console.log('Attempting to create enrollment transaction for:', customerEmail);

        // 1. Create Transaction Record
        const transactionData = {
          customer_email: customerEmail,
          course_slug: courseSlug || 'unknown',
          course_title: courseTitle || 'Unknown Course',
          price: amountTotal,
          currency: session.currency,
          stripe_session_id: session.id,
          metadata: session.metadata,
          payment_intent: paymentIntentId
        };

        const { data: transData, error: transError } = await supabase
          .from('enrollments_transactions')
          .insert({
            status: 'completed',
            data: transactionData
          })
          .select()
          .single();

        if (transError) {
          console.error('Failed to create enrollment transaction:', transError);
          debugInfo.transactionError = transError;
        } else {
          console.log('Enrollment transaction created:', transData);
        }

        // 2. Create Enrollment Record (Unlock Content)
        // Only proceed if transaction logging didn't fail hard, or maybe proceed anyway to ensure user gets access?
        // User said "when completed it should show up in enrollment table". 
        // We will treat the successful creation of transaction (or just the fact we have the data) as trigger.

        console.log('Attempting to create enrollment for:', customerEmail);
        try {
          // Extract additional details
          const customerName = session.customer_details?.name;
          const paymentStatus = session.payment_status;
          const paymentMethod = session.payment_method_types?.[0]; // e.g., 'card'
          const { courseId } = session.metadata || {}; // Assuming courseId is in metadata now

          const { data: enrollData, error: enrollmentError } = await supabase
            .from('enrollments')
            .insert({
              customer_email: customerEmail,
              customer_name: customerName,
              course_slug: courseSlug || 'unknown',
              course_id: courseId, // Might be undefined if not in metadata yet
              course_title: courseTitle || 'Unknown Course',
              price: amountTotal,
              payment_status: paymentStatus,
              payment_method: paymentMethod,
              enrolled_at: new Date().toISOString(),
              stripe_session_id: session.id,
            })
            .select();

          debugInfo.enrollData = enrollData;
          debugInfo.enrollmentError = enrollmentError;
          console.log('Enrollment result:', { enrollData, enrollmentError });
        } catch (enrollErr: any) {
          console.error('Safe Catch: Enrollment table likely missing:', enrollErr.message);
          debugInfo.enrollmentCaughtError = enrollErr.message;
        }

        // Send confirmation email
        if (resendKey) {
          try {
            await fetch('https://api.resend.com/emails', {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${resendKey}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                from: 'Titans Careers <onboarding@resend.dev>',
                to: [customerEmail],
                subject: `Welcome to ${courseTitle || 'your course'}!`,
                html: `<h1>Thank you for enrolling!</h1><p>You now have access to ${courseTitle || 'the course'}.</p>`,
              }),
            });
          } catch (e) {
            console.error('Email send error:', e);
          }
        }
      }
    }

    return new Response(JSON.stringify({
      received: true,
      debug: debugInfo
    }), { status: 200 });
  } catch (error) {
    console.error('Webhook error:', error);
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
});
