import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import Stripe from "npm:stripe@16.6.0";
import { createClient } from "npm:@supabase/supabase-js@2.49.1";

type ReqBody = {
  items: { product_id: string; qty: number }[];
};

Deno.serve(async (req) => {
  try {
    if (req.method !== "POST") {
      return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405 });
    }

    const STRIPE_SECRET_KEY = Deno.env.get("STRIPE_SECRET_KEY");
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!STRIPE_SECRET_KEY || !SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      return new Response(JSON.stringify({ error: "Missing env vars" }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }

    const body = (await req.json()) as ReqBody;
    if (!body?.items?.length) {
      return new Response(JSON.stringify({ error: "No items" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Validar input
    for (const it of body.items) {
      if (!it.product_id || !Number.isFinite(it.qty) || it.qty < 1 || it.qty > 20) {
        return new Response(JSON.stringify({ error: "Invalid items" }), {
          status: 400,
          headers: { "Content-Type": "application/json" },
        });
      }
    }

    // DB (service role)
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    const ids = body.items.map((x) => x.product_id);

    const { data: products, error: pErr } = await supabase
      .from("products")
      .select("id,name,price_cents,currency,active")
      .in("id", ids);

    if (pErr) throw new Error(pErr.message);
    if (!products || products.length === 0) {
      return new Response(JSON.stringify({ error: "Products not found" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const map = new Map(products.map((p: any) => [p.id, p]));

    let amount = 0;
    let currency = "mxn";
    const orderItems: any[] = [];

    for (const it of body.items) {
      const p: any = map.get(it.product_id);
      if (!p || !p.active) {
        return new Response(JSON.stringify({ error: `Invalid product: ${it.product_id}` }), {
          status: 400,
          headers: { "Content-Type": "application/json" },
        });
      }

      currency = (p.currency || "mxn").toLowerCase();
      amount += p.price_cents * it.qty;
      orderItems.push({
        product_id: p.id,
        qty: it.qty,
        name: p.name,
        price_cents: p.price_cents,
      });
    }

    // Crear order
    const { data: order, error: oErr } = await supabase
      .from("orders")
      .insert({
        status: "created",
        amount_cents: amount,
        currency,
        items: orderItems,
      })
      .select("id")
      .single();

    if (oErr) throw new Error(oErr.message);

    // Stripe PI
    const stripe = new Stripe(STRIPE_SECRET_KEY, { apiVersion: "2024-06-20" });

    const pi = await stripe.paymentIntents.create({
      amount,
      currency,
      automatic_payment_methods: { enabled: true },
      metadata: { order_id: order.id },
    });

    // Guardar PI id
    const { error: uErr } = await supabase
      .from("orders")
      .update({ stripe_payment_intent_id: pi.id })
      .eq("id", order.id);

    if (uErr) throw new Error(uErr.message);

    return new Response(
      JSON.stringify({
        paymentIntentClientSecret: pi.client_secret,
        order_id: order.id,
        amount_cents: amount,
        currency,
      }),
      { headers: { "Content-Type": "application/json" } }
    );
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e?.message ?? "Unknown error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
});
