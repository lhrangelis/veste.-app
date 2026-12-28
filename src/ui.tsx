import React from "react";
import {
  Text,
  View,
  Pressable,
  Image,
  TextInput,
  StyleSheet,
  Platform,
  type ImageStyle,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import Feather from "@expo/vector-icons/Feather";
import type { Item } from "./domain/looks";
export const green = "#38543b",
  cream = "#fcfbf6",
  ink = "#252d25",
  pale = "#e4ecd9",
  sand = "#f1efe7";
export const s = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: cream,
    width: "100%",
    maxWidth: 540,
    alignSelf: "center",
  },
  row: {
    flexDirection: "row",
    gap: 9,
    alignItems: "center",
    justifyContent: "space-between",
  },
  wrap: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  brand: {
    fontFamily: "Display",
    fontSize: 32,
    color: green,
    letterSpacing: -1.3,
  },
  title: {
    fontFamily: "Display",
    fontSize: 35,
    color: ink,
    lineHeight: 42,
    letterSpacing: -0.9,
  },
  sub: { fontFamily: "Display", fontSize: 23, lineHeight: 29, color: ink },
  body: { fontSize: 15, color: ink, lineHeight: 22 },
  note: { fontSize: 13, lineHeight: 19, color: "#536152" },
  meta: {
    fontWeight: "700",
    fontSize: 11,
    letterSpacing: 1.5,
    textTransform: "uppercase",
    color: green,
  },
  box: { padding: 15, borderRadius: 18, backgroundColor: pale, gap: 8 },
  label: { fontSize: 14, color: ink, fontWeight: "600" },
  input: {
    borderRadius: 14,
    backgroundColor: sand,
    color: ink,
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 48,
    fontSize: 16,
  },
  nav: {
    flexDirection: "row",
    paddingVertical: 8,
    borderTopWidth: 1,
    borderColor: "#e0e4db",
  },
  card: {
    padding: 10,
    borderRadius: 18,
    gap: 7,
    backgroundColor: sand,
    width: "48.5%",
  },
  photo: {
    backgroundColor: "#fff",
    width: "100%",
    aspectRatio: 1,
    borderRadius: 13,
  },
});
export type Icon = React.ComponentProps<typeof Feather>["name"];
export function Btn({
  text,
  on,
  icon,
  kind = "normal",
  disabled = false,
}: {
  text: string;
  on: () => void;
  icon?: Icon;
  kind?: "primary" | "normal" | "link" | "active";
  disabled?: boolean;
}) {
  const color = kind === "primary" ? cream : green;
  return (
    <Pressable
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled, selected: kind === "active" }}
      onPress={on}
      style={({ pressed }) => ({
        backgroundColor:
          kind === "primary"
            ? green
            : kind === "link"
              ? "transparent"
              : kind === "active"
                ? pale
                : sand,
        opacity: pressed || disabled ? 0.6 : 1,
        flexDirection: "row",
        gap: 7,
        alignItems: "center",
        justifyContent: "center",
        minHeight: kind === "primary" ? 52 : 44,
        paddingHorizontal: kind === "link" ? 4 : 13,
        paddingVertical: 9,
        borderRadius: kind === "primary" ? 15 : 20,
        borderWidth: 1,
        borderColor: kind === "active" ? green : "transparent",
      })}
    >
      {icon && <Feather name={icon} size={17} color={color} />}
      <Text
        style={{
          color,
          fontWeight: "600",
          fontSize: kind === "primary" ? 16 : 14,
          flexShrink: 1,
        }}
      >
        {text}
      </Text>
    </Pressable>
  );
}
export function Field({
  label,
  value,
  set,
  number = false,
  placeholder = "",
}: {
  label: string;
  value: string;
  set: (x: string) => void;
  number?: boolean;
  placeholder?: string;
}) {
  return (
    <View
      style={{ gap: 6, flexGrow: 1, flexShrink: 1, minWidth: 0, minHeight: 73 }}
    >
      <Text style={s.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={set}
        placeholder={placeholder}
        placeholderTextColor="#636a60"
        keyboardType={
          number && Platform.OS !== "web"
            ? "numbers-and-punctuation"
            : "default"
        }
        style={s.input}
      />
    </View>
  );
}
export function Choices({
  label,
  values,
  value,
  set,
}: {
  label: string;
  values: string[];
  value: number;
  set: (n: number) => void;
}) {
  return (
    <View style={{ gap: 9 }}>
      {!!label && <Text style={s.label}>{label}</Text>}
      <View style={s.wrap}>
        {values.map((v, i) => (
          <Btn
            key={v}
            text={v}
            kind={value === i ? "active" : "normal"}
            on={() => set(i)}
          />
        ))}
      </View>
    </View>
  );
}
export function Photo({
  piece,
  style,
}: {
  piece: Item;
  style: StyleProp<ImageStyle & ViewStyle>;
}) {
  if (piece.photo)
    return (
      <Image
        accessible
        accessibilityLabel={piece.name}
        source={{ uri: piece.photo }}
        style={style}
        resizeMode="contain"
      />
    );
  return (
    <View
      accessible
      accessibilityLabel={piece.name + ", sem foto"}
      style={[
        style,
        { alignItems: "center", justifyContent: "center", gap: 6 },
      ]}
    >
      <Feather name="camera-off" size={24} color={green} />
      <Text style={s.note}>Sem foto</Text>
    </View>
  );
}
export function Flat({
  pieces,
  small = false,
}: {
  pieces: Item[];
  small?: boolean;
}) {
  return (
    <View
      style={{
        backgroundColor: "white",
        borderRadius: 22,
        padding: small ? 7 : 15,
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "space-evenly",
        alignItems: "center",
      }}
    >
      {pieces.map((x, i) => (
        <Photo
          key={x.id}
          piece={x}
          style={{
            width: i < 2 ? "49%" : pieces.length === 5 ? "32%" : "43%",
            aspectRatio: small ? 1.6 : i < 2 ? 1.1 : 1.3,
          }}
        />
      ))}
    </View>
  );
}
