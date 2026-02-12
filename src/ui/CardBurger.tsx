import React from "react";
import { View, Text, Image, Pressable } from "react-native";
import { theme } from "./theme";
import type { MenuItem } from "../data/menu";

export function CardBurger({
  item,
  selected,
  onPress,
}: {
  item: MenuItem;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        flex: 1,
        backgroundColor: theme.card,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: selected ? theme.accent : theme.border,
        padding: 12,
        gap: 10,
      }}
    >
      <View style={{ borderRadius: 14, overflow: "hidden", height: 140 }}>
        <Image source={item.image} style={{ width: "100%", height: "100%" }} resizeMode="cover" />
      </View>

      <View style={{ gap: 4 }}>
        <Text style={{ color: theme.muted, fontSize: 12, letterSpacing: 1 }}>
          {selected ? "SELECTED" : "BURGER"}
        </Text>
        <Text style={{ color: theme.text, fontSize: 14, fontWeight: "700" }}>
          {item.name}
        </Text>
        <Text style={{ color: theme.accent, fontSize: 14, fontWeight: "800" }}>
          ${item.price}.00 MXN
        </Text>
      </View>
    </Pressable>
  );
}
