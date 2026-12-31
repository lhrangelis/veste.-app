import React from "react";
import { View, Text } from "react-native";
import Feather from "@expo/vector-icons/Feather";
import { useTheme, Btn, Flat } from "../ui";
import type { Item, RecordLook } from "../domain/looks";
import { outfit } from "../domain/wardrobe";
import { some } from "../domain/text";

const names = { plan: "Planejado", use: "Usado", fav: "Favorito", no: "" };
export function Records({
  list,
  items,
  avoid,
  open,
  remove,
  used,
  weather,
}: {
  list: RecordLook[];
  items: Item[];
  avoid: string;
  open: (pieces: Item[]) => void;
  remove: (record: RecordLook) => void;
  // Confirma o uso de um look agendado. Null quando não se aplica.
  used: (record: RecordLook) => (() => void) | null;
  // Previsão e avisos de um look agendado.
  weather?: (
    record: RecordLook,
    pieces: Item[],
  ) => { text: string; warnings: string[] } | null;
}) {
  const { s, c } = useTheme();
  return list.map((r, i) => {
    const { pieces, lost, whole, ready } = outfit(r.ids, items, avoid),
      sky = r.action === "plan" ? weather?.(r, pieces) : null,
      confirm = whole ? used(r) : null;
    return (
      <View key={i} style={s.box}>
        <Text style={s.meta}>
          {names[r.action]} · {r.date}
        </Text>
        {!!pieces.length && <Flat pieces={pieces} small />}
        <Text style={s.body}>
          {[
            ...pieces.map((x) => x.name),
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
        {confirm && <Btn text="Usei este look" icon="check" on={confirm} />}
        <View style={s.row}>
          {!whole ? (
            <Text style={s.note}>Look incompleto</Text>
          ) : ready ? (
            <Btn text="Abrir look" on={() => open(pieces)} />
          ) : (
            <Text style={s.note}>Peça indisponível</Text>
          )}
          <Btn text="Remover" kind="link" on={() => remove(r)} />
        </View>
      </View>
    );
  });
}
