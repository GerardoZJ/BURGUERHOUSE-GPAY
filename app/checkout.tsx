import React, { useEffect, useMemo, useState } from "react";
import { Alert, Pressable, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  PlatformPay,
  PlatformPayButton,
  usePlatformPay,
} from "@stripe/stripe-react-native";

import { MENU } from "../src/data/menu";
import { theme } from "../src/ui/theme";
import { createPaymentIntent } from "../src/api/payments";

// IMPORTANTE: usa mayúsculas en currencyCode
const CURRENCY_CODE = "MXN";
const MERCHANT_COUNTRY = "MX";
const MERCHANT_NAME = "BurgerHouse";

export default function Checkout() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();

  const item = useMemo(() => {
    const found = MENU.find((x) => x.id === params.id);
    return found ?? MENU[0];
  }, [params.id]);

  const [qty] = useState(1);
  const [loading, setLoading] = useState(false);
  const [gpaySupported, setGpaySupported] = useState(false);

  const { isPlatformPaySupported, confirmPlatformPayPayment } = usePlatformPay();

  // Total en PESOS (número)
  const totalMXN = useMemo(() => Number(item.price) * qty, [item.price, qty]);

  useEffect(() => {
    (async () => {
      const ok = await isPlatformPaySupported({
        googlePay: { testEnv: true },
      });
      setGpaySupported(!!ok);
    })();
  }, [isPlatformPaySupported]);

  const payWithGooglePay = async () => {
    try {
      setLoading(true);

      // 1) Crear PaymentIntent en tu Supabase Function
      const pi = await createPaymentIntent({
        items: [{ product_id: item.id, qty }],
      });

      // 2) Confirmar el pago con Google Pay (NO pasamos amount aquí)
      const { error, paymentIntent } = await confirmPlatformPayPayment(
        pi.paymentIntentClientSecret,
        {
          googlePay: {
            testEnv: true, // en producción: false
            merchantName: MERCHANT_NAME,
            merchantCountryCode: MERCHANT_COUNTRY,
            currencyCode: CURRENCY_CODE,
            billingAddressConfig: {
              format: PlatformPay.BillingAddressFormat.Full,
              isRequired: false,
              isPhoneNumberRequired: false,
            },
          },
        }
      );

      if (error) {
        Alert.alert("Google Pay falló", error.message);
        return;
      }

      // paymentIntent.status normalmente: "Succeeded"
      Alert.alert("Pago OK", "Pago confirmado correctamente.");
      router.replace({ pathname: "/success", params: { order_id: pi.order_id } });
    } catch (e: any) {
      Alert.alert("Error", e?.message ?? "Error desconocido");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg, padding: 18, paddingTop: 44 }}>
      <Text style={{ color: theme.text, fontSize: 34, fontWeight: "900" }}>Checkout</Text>

      <View
        style={{
          marginTop: 18,
          padding: 16,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: theme.border,
          backgroundColor: "rgba(255,255,255,0.04)",
          gap: 6,
        }}
      >
        <Text style={{ color: theme.text, fontSize: 22, fontWeight: "800" }}>{item.name}</Text>
        <Text style={{ color: theme.muted }}>Cantidad: {qty}</Text>
        <Text style={{ color: theme.accent, fontSize: 22, fontWeight: "900" }}>
          Total: ${totalMXN.toFixed(2)} {CURRENCY_CODE}
        </Text>

        <Text style={{ color: theme.muted, marginTop: 8 }}>
          Google Pay soportado en este dispositivo:{" "}
          <Text style={{ color: gpaySupported ? "#7CFC00" : "#FF6B6B", fontWeight: "900" }}>
            {gpaySupported ? "sí" : "no"}
          </Text>
        </Text>
      </View>

      <View style={{ marginTop: 18, gap: 12 }}>
        {gpaySupported ? (
          <PlatformPayButton
            type={PlatformPay.ButtonType.Pay}
            onPress={payWithGooglePay}
            disabled={loading}
            style={{ width: "100%", height: 50 }}
          />
        ) : (
          <Pressable
            onPress={() => Alert.alert("Google Pay", "No disponible en este dispositivo")}
            style={{
              backgroundColor: "#333",
              paddingVertical: 14,
              borderRadius: 14,
              opacity: 0.7,
            }}
          >
            <Text style={{ textAlign: "center", color: "white", fontWeight: "900" }}>
              Google Pay no disponible
            </Text>
          </Pressable>
        )}

        <Pressable
          onPress={() => router.back()}
          style={{ paddingVertical: 14, borderRadius: 14 }}
        >
          <Text style={{ textAlign: "center", color: theme.muted }}>Volver</Text>
        </Pressable>
      </View>
    </View>
  );
}
