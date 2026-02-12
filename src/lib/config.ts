import Constants from "expo-constants";

const extra = (Constants.expoConfig?.extra ?? {}) as Record<string, string>;

export const SUPABASE_URL = extra.SUPABASE_URL;
export const SUPABASE_ANON_KEY = extra.SUPABASE_ANON_KEY;
export const STRIPE_PUBLISHABLE_KEY = extra.STRIPE_PUBLISHABLE_KEY;
export const MERCHANT_COUNTRY = extra.MERCHANT_COUNTRY || "MX";
