import React from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import Feather from "@expo/vector-icons/Feather";
import { themes, useTheme, Btn, type Icon } from "../ui";

// Moldura do app: marca, abas, avisos e janelas por cima das telas.
const tabs = [
  "Início",
  "Guarda-roupa",
  "Montar look",
  "Planejamento",
  "Perfil",
];
const icons: Icon[] = ["home", "grid", "plus", "calendar", "user"];
export function Brand({
  home,
  named,
  go,
}: {
  // Em Favoritos, o botão volta ao Início.
  home: boolean;
  named: boolean;
  go: () => void;
}) {
  const { s } = useTheme();
  return (
    <View style={s.row}>
      <Text style={s.brand}>Veste.</Text>
      {named ? (
        <Btn
          text={home ? "Início" : "Favoritos"}
          icon={home ? "home" : "heart"}
          kind="link"
          on={go}
        />
      ) : null}
    </View>
  );
}
export function Nav({
  active,
  go,
}: {
  active: number;
  go: (page: number) => void;
}) {
  const { s, c } = useTheme();
  return (
    <View style={s.nav}>
      {tabs.map((tab, i) => (
        <Pressable
          accessibilityRole="tab"
          accessibilityState={{ selected: active === i }}
          key={tab}
          onPress={() => go(i)}
          style={{
            flex: 1,
            alignItems: "center",
            gap: 4,
            borderRadius: 14,
            paddingVertical: 6,
            backgroundColor: active === i ? c.pale : c.cream,
          }}
        >
          <View
            style={{
              backgroundColor: i === 2 ? c.green : "transparent",
              padding: 4,
              borderRadius: 10,
            }}
          >
            <Feather
              name={icons[i]}
              size={21}
              color={i === 2 ? c.cream : c.green}
            />
          </View>
          <Text
            // Cinco abas em 360 dp: a fonte ampliada quebraria os nomes.
            maxFontSizeMultiplier={1.1}
            numberOfLines={1}
            style={{
              fontSize: 10,
              color: c.green,
              fontWeight: "600",
              letterSpacing: -0.35,
            }}
          >
            {tab}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
export function Notice({
  text,
  undo,
  close,
}: {
  text: string;
  // Volta ao que era antes da última ação.
  undo?: () => void;
  close: () => void;
}) {
  const { s, c } = useTheme();
  return (
    <View style={[s.box, s.row, { margin: 8 }]}>
      <Pressable onPress={close} style={{ flex: 1 }}>
        <Text accessibilityLiveRegion="polite" style={s.body}>
          {text}
        </Text>
      </Pressable>
      {undo && (
        <Btn text="Desfazer" icon="corner-up-left" kind="link" on={undo} />
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Fechar aviso"
        hitSlop={14}
        onPress={close}
      >
        <Feather name="x" size={16} color={c.ink} />
      </Pressable>
    </View>
  );
}
export function LeaveDialog({
  title,
  text,
  stay,
  leave,
}: {
  title: string;
  // O que se perde ao sair.
  text: string;
  stay: () => void;
  leave: () => void;
}) {
  const { s, c } = useTheme();
  return (
    <View
      accessibilityViewIsModal
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: c.veil,
        justifyContent: "center",
        padding: 20,
      }}
    >
      <View style={[s.box, { padding: 20, gap: 12 }]}>
        <Text accessibilityRole="header" style={s.sub}>
          {title}
        </Text>
        <Text style={s.body}>{text}</Text>
        <Btn kind="primary" text="Continuar editando" on={stay} />
        <Btn text="Descartar" icon="trash-2" on={leave} />
      </View>
    </View>
  );
}
export function Busy({ text }: { text: string }) {
  const { s, c } = useTheme();
  return (
    <View
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: c.veil,
        alignItems: "center",
        justifyContent: "center",
        gap: 14,
      }}
    >
      <ActivityIndicator color={c.green} />
      <Text style={s.body}>{text}</Text>
    </View>
  );
}
export function Opening({ text }: { text: string }) {
  const { s } = themes.light;
  return (
    // Mesma cor da abertura: o tema salvo ainda não foi lido.
    <SafeAreaView
      style={{
        flex: 1,
        justifyContent: "center",
        backgroundColor: "#38543b",
      }}
    >
      <StatusBar style="light" />
      <Text style={[s.body, { color: "#fcfbf6", textAlign: "center" }]}>
        {text}
      </Text>
    </SafeAreaView>
  );
}
