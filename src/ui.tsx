import React, { createContext, useContext } from "react";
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
import { dark, light, type Palette } from "./domain/palette";
const build = (c: Palette) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: c.cream,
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
      color: c.green,
      letterSpacing: -1.3,
    },
    title: {
      fontFamily: "Display",
      fontSize: 35,
      color: c.ink,
      lineHeight: 42,
      letterSpacing: -0.9,
    },
    sub: { fontFamily: "Display", fontSize: 23, lineHeight: 29, color: c.ink },
    body: { fontSize: 15, color: c.ink, lineHeight: 22 },
    note: { fontSize: 13, lineHeight: 19, color: c.note },
    meta: {
      fontWeight: "700",
      fontSize: 11,
      letterSpacing: 1.5,
      textTransform: "uppercase",
      color: c.green,
    },
    box: { padding: 15, borderRadius: 18, backgroundColor: c.pale, gap: 8 },
    label: { fontSize: 14, color: c.ink, fontWeight: "600" },
    input: {
      borderRadius: 14,
      backgroundColor: c.sand,
      color: c.ink,
      paddingHorizontal: 14,
      paddingVertical: 12,
      minHeight: 48,
      fontSize: 16,
    },
    nav: {
      flexDirection: "row",
      paddingVertical: 8,
      borderTopWidth: 1,
      borderColor: c.line,
    },
    card: {
      padding: 10,
      borderRadius: 18,
      gap: 7,
      backgroundColor: c.sand,
      width: "48.5%",
    },
    photo: {
      backgroundColor: c.plate,
      width: "100%",
      aspectRatio: 1,
      borderRadius: 13,
    },
  });
export const themes = {
  light: { c: light, s: build(light) },
  dark: { c: dark, s: build(dark) },
};
export const Theme = createContext(themes.light);
export const useTheme = () => useContext(Theme);
export function Title({ text, meta }: { text: string; meta?: string }) {
  const { s } = useTheme();
  return (
    <View style={{ gap: 7 }}>
      {!!meta && <Text style={s.meta}>{meta}</Text>}
      <Text style={s.title}>{text}</Text>
    </View>
  );
}
export type Icon = React.ComponentProps<typeof Feather>["name"];
export function Btn({
  text,
  on,
  icon,
  kind = "normal",
  disabled = false,
  label,
}: {
  text: string;
  on: () => void;
  icon?: Icon;
  kind?: "primary" | "normal" | "link" | "active";
  disabled?: boolean;
  // Para botões só com ícone.
  label?: string;
}) {
  const { c } = useTheme();
  const color = kind === "primary" ? c.cream : c.green;
  return (
    <Pressable
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled, selected: kind === "active" }}
      onPress={on}
      style={({ pressed }) => ({
        backgroundColor:
          kind === "primary"
            ? c.green
            : kind === "link"
              ? "transparent"
              : kind === "active"
                ? c.pale
                : c.sand,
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
        borderColor: kind === "active" ? c.green : "transparent",
      })}
    >
      {icon && <Feather name={icon} size={17} color={color} />}
      {!!text && (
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
      )}
    </Pressable>
  );
}
export function Field({
  label,
  value,
  set,
  number = false,
  secret = false,
  placeholder = "",
}: {
  label: string;
  value: string;
  set: (x: string) => void;
  number?: boolean;
  // Esconde o que foi digitado.
  secret?: boolean;
  placeholder?: string;
}) {
  const { c, s } = useTheme();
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
        secureTextEntry={secret}
        {...(secret
          ? { autoCapitalize: "none", autoCorrect: false, autoComplete: "off" }
          : {})}
        placeholderTextColor={c.hint}
        keyboardType={
          number && Platform.OS !== "web"
            ? // No Android, "numeric" aceita sinal e vírgula.
              Platform.OS === "ios"
              ? "numbers-and-punctuation"
              : "numeric"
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
  const { s } = useTheme();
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
  const { c, s } = useTheme();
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
      <Feather name="camera-off" size={24} color={c.plateInk} />
      <Text style={[s.note, { color: c.plateInk }]}>Sem foto</Text>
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
  const { c } = useTheme();
  // As duas primeiras em destaque. As outras em linhas de duas ou de três.
  const rest = pieces.length - 2,
    third = rest === 3 || rest > 4;
  return (
    <View
      style={{
        backgroundColor: c.plate,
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
            width: i < 2 ? "49%" : third ? "32%" : "43%",
            aspectRatio: small ? 1.6 : i < 2 ? 1.1 : 1.3,
          }}
        />
      ))}
    </View>
  );
}
