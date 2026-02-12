import React from "react";
import { View, Text, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { theme } from "../src/ui/theme";

export default function Success() {
  const router = useRouter();
  return (
    <View style={{ flex: 1, backgroundColor: theme.bg, justifyContent: "center", padding: 18, gap: 12 }}>
      <Text style={{ color: theme.text, fontSize: 24, fontWeight: "900", textAlign: "center" }}>
        ✅ Compra completada
      </Text>
      <Text style={{ color: theme.muted, textAlign: "center" }}>
        Tu hamburguesa fue pagada con Google Pay.
      </Text>

      <Pressable
        onPress={() => router.replace("/")}
        style={{ backgroundColor: theme.accent, paddingVertical: 14, borderRadius: 14 }}
      >
        <Text style={{ textAlign: "center", fontWeight: "900" }}>Volver al menú</Text>
      </Pressable>
    </View>
  );
}
