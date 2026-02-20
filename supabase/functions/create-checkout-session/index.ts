import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import Stripe from 'https://esm.sh/stripe@14.21.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    let authenticatedEmail = null;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      try {
        const token = authHeader.split(' ')[1];
        const payloadBase64 = token.split('.')[1];
        const payload = JSON.parse(atob(payloadBase64));
        authenticatedEmail = payload.email;
        console.log('Authenticated user email from JWT:', authenticatedEmail);
      } catch (e) {
        console.warn('Failed to parse JWT for email extraction:', e.message);
      }
    }

    const body = await req.json();
    const { courseSlug, courseTitle, price, voucherCode } = body;
    const userEmail = authenticatedEmail || body.userEmail;

    if (!courseSlug || !courseTitle || !price) {
      throw new Error('Missing required fields: courseSlug, courseTitle, or price');
    }

    // Try multiple names for the secret key as configured by the user
    const stripeKey = Deno.env.get('secrete_livekeys') ||
      Deno.env.get('STRIPE_SECRET_KEY') ||
      Deno.env.get('SECRETE_KEY') ||
      Deno.env.get('SECRET_KEY') ||
      Deno.env.get('SECRET__KEY');

    if (!stripeKey) {
      console.error('Environment keys available:', Object.keys(Deno.env.toObject()));
      throw new Error('Stripe secret key not configured. Please check SECRETE_KEY or STRIPE_SECRET_KEY in dashboard.');
    }

    const stripe = new Stripe(stripeKey.trim(), {
      apiVersion: '2023-10-16',
    });

    console.log('Creating checkout session for:', { courseSlug, courseTitle, price, voucherCode });

    // Supabase Setup - Use internal fallback if SUPABASE_URL is missing
    const supabaseUrl = Deno.env.get('SUPABASE_URL') || `https://${Deno.env.get('SUPABASE_PROJECT_REF') || 'bzxzsidcifkhedydujqb'}.supabase.co`;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2.81.1');
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Validate and apply voucher if provided
    let finalPrice = price;
    let discountAmount = 0;
    let voucherData = null;

    if (voucherCode) {
      const { data: voucher, error: voucherError } = await supabase
        .from('vouchers')
        .select('*')
        .eq('code', voucherCode.toUpperCase())
        .eq('is_active', true)
        .single();

      if (voucher && !voucherError) {
        const now = new Date();
        const validFrom = new Date(voucher.valid_from);
        const validUntil = new Date(voucher.valid_until);

        if (now >= validFrom && now <= validUntil) {
          const withinUsageLimit = !voucher.usage_limit || voucher.usage_count < voucher.usage_limit;

          let withinPerUserLimit = true;
          if (voucher.per_user_limit && userEmail) {
            const { count } = await supabase
              .from('voucher_usage')
              .select('*', { count: 'exact', head: true })
              .eq('voucher_id', voucher.id)
              .eq('user_email', userEmail);
            withinPerUserLimit = !count || count < voucher.per_user_limit;
          }

          const courseApplicable = !voucher.applicable_courses ||
            voucher.applicable_courses.length === 0 ||
            voucher.applicable_courses.includes(courseSlug);

          const meetsMinimum = !voucher.min_purchase_amount || price >= voucher.min_purchase_amount;

          if (withinUsageLimit && withinPerUserLimit && courseApplicable && meetsMinimum) {
            if (voucher.discount_type === 'percentage') {
              discountAmount = (price * voucher.discount_value) / 100;
              if (voucher.max_discount_amount) {
                discountAmount = Math.min(discountAmount, voucher.max_discount_amount);
              }
            } else {
              discountAmount = Math.min(voucher.discount_value, price);
            }

            finalPrice = Math.max(0, price - discountAmount);
            voucherData = {
              id: voucher.id,
              code: voucher.code,
              name: voucher.name,
              discountAmount,
              originalPrice: price,
              finalPrice
            };
          }
        }
      }
    }

    // Create payment intent
    const { data: paymentIntent, error: intentError } = await supabase
      .from('payment_intents')
      .insert({
        customer_email: userEmail || '',
        course_slug: courseSlug,
        course_title: courseTitle,
        original_price: price,
        final_price: finalPrice,
        voucher_code: voucherData?.code || null,
        payment_method: 'stripe',
        payment_status: 'pending',
        metadata: voucherData ? {
          voucherId: voucherData.id,
          voucherCode: voucherData.code,
          discountAmount: discountAmount
        } : {}
      })
      .select()
      .single();

    if (intentError) {
      console.error('Error creating payment intent:', intentError);
      throw new Error('Failed to create payment intent');
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'gbp',
            product_data: {
              name: courseTitle,
              description: voucherData
                ? `Enroll in ${courseTitle} (Discount: £${discountAmount.toFixed(2)})`
                : `Enroll in ${courseTitle}`,
            },
            unit_amount: Math.round(finalPrice * 100),
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${req.headers.get('origin') || 'https://titanstraininggroup.com'}/thank-you?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${req.headers.get('origin') || 'https://titanstraininggroup.com'}/courses`,
      metadata: {
        courseSlug,
        courseTitle,
        paymentIntentId: paymentIntent.id,
        userEmail: userEmail || ''
      },
    });

    await supabase
      .from('payment_intents')
      .update({ provider_session_id: session.id })
      .eq('id', paymentIntent.id);

    return new Response(
      JSON.stringify({ url: session.url, paymentIntentId: paymentIntent.id }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    );
  }
});
