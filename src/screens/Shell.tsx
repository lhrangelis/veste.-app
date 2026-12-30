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
export function Notice({ text, close }: { text: string; close: () => void }) {
  const { s, c } = useTheme();
  return (
    <Pressable onPress={close} style={[s.box, s.row, { margin: 8 }]}>
      <Text accessibilityLiveRegion="polite" style={[s.body, { flex: 1 }]}>
        {text}
      </Text>
      <Feather name="x" size={16} color={c.ink} />
    </Pressable>
  );
}
export function LeaveDialog({
  name,
  stay,
  leave,
}: {
  // Nome da peça já cadastrada, ou null para uma nova.
  name: string | null;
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
          {name !== null ? "Descartar as mudanças?" : "Descartar esta peça?"}
        </Text>
        <Text style={s.body}>
          {name !== null
            ? "O que você mudou em " + name + " ainda não foi salvo."
            : "A foto e os dados ainda não foram salvos."}
        </Text>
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
