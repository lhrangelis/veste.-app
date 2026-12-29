import React from "react";
import { View, Text } from "react-native";
import { useTheme, Btn, Flat } from "../ui";
import type { Item, RecordLook } from "../domain/looks";

const names = { plan: "Planejado", use: "Usado", fav: "Favorito", no: "" };
export function Records({
  list,
  items,
  blocked,
  open,
  remove,
}: {
  list: RecordLook[];
  items: Item[];
  blocked: (x: Item) => boolean;
  open: (pieces: Item[]) => void;
  remove: (record: RecordLook) => void;
}) {
  const { s } = useTheme();
  return list.map((r, i) => {
    const outfit = r.ids.flatMap((id) => items.find((x) => x.id === id) ?? []);
    return (
      <View key={i} style={s.box}>
        <Text style={s.meta}>
          {names[r.action]} · {r.date}
        </Text>
        <Flat pieces={outfit} small />
        <Text style={s.body}>{outfit.map((x) => x.name).join(" · ")}</Text>
        <View style={s.row}>
          {outfit.every((x) => !x.status && !blocked(x)) ? (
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
