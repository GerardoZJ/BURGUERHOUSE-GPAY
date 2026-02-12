import React, { useMemo, useState } from "react";
import { View, Text, FlatList, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { theme } from "../src/ui/theme";
import { MENU, MenuItem } from "../src/data/menu";
import { CardBurger } from "../src/ui/CardBurger";

export default function Home() {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState<string>(MENU[0].id);

  const selected = useMemo(
    () => MENU.find((x) => x.id === selectedId) as MenuItem,
    [selectedId]
  );

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg, paddingTop: 44 }}>
      {/* Top bar */}
      <View style={{ paddingHorizontal: 18, paddingBottom: 14 }}>
        <Text style={{ color: theme.accent, fontWeight: "800", letterSpacing: 2, fontSize: 12 }}>
          PROMOTIONS
        </Text>

        <View style={{ marginTop: 22, alignItems: "center", gap: 6 }}>
          <Text style={{ color: theme.text, fontSize: 34, fontWeight: "900", letterSpacing: 2 }}>
            BURGER
          </Text>
          <Text style={{ color: theme.muted, fontSize: 16, letterSpacing: 5 }}>
            HOUSE
          </Text>
        </View>
      </View>

      {/* Grid */}
      <View style={{ flex: 1, paddingHorizontal: 14 }}>
        <FlatList
          data={MENU}
          numColumns={2}
          keyExtractor={(x) => x.id}
          columnWrapperStyle={{ gap: 12 }}
          contentContainerStyle={{ gap: 12, paddingBottom: 140 }}
          renderItem={({ item }) => (
            <CardBurger
              item={item}
              selected={item.id === selectedId}
              onPress={() => setSelectedId(item.id)}
            />
          )}
        />
      </View>

      {/* Bottom CTA */}
      <View
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          padding: 16,
          backgroundColor: "rgba(0,0,0,0.85)",
          borderTopWidth: 1,
          borderTopColor: theme.border,
          gap: 10,
        }}
      >
        <Text style={{ color: theme.text, fontSize: 14 }}>
          Seleccionado: <Text style={{ fontWeight: "800" }}>{selected.name}</Text> —{" "}
          <Text style={{ color: theme.accent, fontWeight: "900" }}>${selected.price}.00</Text>
        </Text>

        <Pressable
          onPress={() => router.push({ pathname: "/checkout", params: { id: selected.id } })}
          style={{
            backgroundColor: theme.accent,
            paddingVertical: 14,
            borderRadius: 14,
          }}
        >
          <Text style={{ textAlign: "center", fontWeight: "900" }}>
            Comprar con Google Pay
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
