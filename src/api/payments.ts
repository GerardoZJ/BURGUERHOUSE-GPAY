import { supabase } from "../lib/supabase";

export async function createPaymentIntent(params: {
  items: { product_id: string; qty: number }[];
}) {
  const { data, error } = await supabase.functions.invoke("create-payment-intent", {
    body: params,
  });

  if (error) throw new Error(error.message);
  return data as {
    paymentIntentClientSecret: string;
    order_id: string;
    amount_cents: number;
    currency: string;
  };
}
