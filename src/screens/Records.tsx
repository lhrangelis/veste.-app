import React from "react";
import { View, Text } from "react-native";
import Feather from "@expo/vector-icons/Feather";
import { useTheme, Btn, Flat } from "../ui";
import type { Item, RecordLook } from "../domain/looks";
import { gone } from "../domain/history";
import { some } from "../domain/text";

const names = { plan: "Planejado", use: "Usado", fav: "Favorito", no: "" };
export function Records({
  list,
  items,
  blocked,
  open,
  remove,
  weather,
}: {
  list: RecordLook[];
  items: Item[];
  blocked: (x: Item) => boolean;
  open: (pieces: Item[]) => void;
  remove: (record: RecordLook) => void;
  // Previsão e avisos de um look agendado.
  weather?: (
    record: RecordLook,
    pieces: Item[],
  ) => { text: string; warnings: string[] } | null;
}) {
  const { s, c } = useTheme();
  return list.map((r, i) => {
    const outfit = r.ids.flatMap((id) => items.find((x) => x.id === id) ?? []),
      lost = gone(r, items),
      sky = r.action === "plan" ? weather?.(r, outfit) : null;
    return (
      <View key={i} style={s.box}>
        <Text style={s.meta}>
          {names[r.action]} · {r.date}
        </Text>
        {!!outfit.length && <Flat pieces={outfit} small />}
        <Text style={s.body}>
          {[
            ...outfit.map((x) => x.name),
            ...(lost ? [some(lost, "peça excluída", "peças excluídas")] : []),
          ].join(" · ")}
        </Text>
        {sky && <Text style={s.note}>{sky.text}</Text>}
        {sky?.warnings.map((text) => (
          <View key={text} style={[s.row, { justifyContent: "flex-start" }]}>
            <Feather name="alert-circle" size={16} color={c.green} />
            <Text style={[s.label, { flex: 1 }]}>{text}</Text>
          </View>
        ))}
        <View style={s.row}>
          {lost ? (
            <Text style={s.note}>Look incompleto</Text>
          ) : outfit.every((x) => !x.status && !blocked(x)) ? (
            <Btn text="Abrir look" on={() => open(outfit)} />
          ) : (
            <Text style={s.note}>Peça indisponível</Text>
          )}
          <Btn text="Remover" kind="link" on={() => remove(r)} />
        </View>
      </View>
    );
  });
}
