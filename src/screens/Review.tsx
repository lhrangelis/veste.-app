import React, { useState } from "react";
import { Pressable, Text, View } from "react-native";
import Feather from "@expo/vector-icons/Feather";
import { useTheme, Btn, Photo } from "../ui";
import { formals, warms } from "../domain/looks";
import type { Doubt } from "../domain/review";
import { count } from "../domain/text";

// Aviso no Guarda-roupa, só enquanto houver peça a conferir.
export function ReviewBox({
  total,
  open,
}: {
  total: number;
  open: () => void;
}) {
  const { s } = useTheme();
  if (!total) return null;
  return (
    <View style={s.box}>
      <View style={s.row}>
        <Text style={s.sub}>Conferir peças</Text>
        <Text style={s.label}>{count(total)}</Text>
      </View>
      <Text style={s.note}>
        O nome sugere outro aquecimento ou outra formalidade. Ajustar melhora as
        sugestões de look.
      </Text>
      <Btn text="Conferir de uma vez" icon="check-square" on={open} />
    </View>
  );
}
export function Review({
  list,
  total,
  save,
}: {
  list: Doubt[];
  // Inclui as que ficam para a próxima leva.
  total: number;
  save: (chosen: string[]) => void;
}) {
  const { s, c } = useTheme();
  const [ids, choose] = useState(() => list.map((x) => x.piece.id));
  return (
    <>
      <Text style={s.body}>
        Desmarque o que já está certo. Só as peças marcadas mudam.
      </Text>
      {total > list.length && (
        <Text style={s.note}>
          Primeiras {list.length} de {total}. As outras vêm em seguida.
        </Text>
      )}
      {list.map(({ piece, warm, formal }) => {
        const on = ids.includes(piece.id);
        const changes = [
          warm === undefined
            ? ""
            : "Aquecimento: " + warms[piece.warm] + " → " + warms[warm],
          formal === undefined
            ? ""
            : "Formalidade: " + formals[piece.formal] + " → " + formals[formal],
        ].filter(Boolean);
        return (
          <Pressable
            key={piece.id}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: on }}
            accessibilityLabel={
              piece.name + ". " + changes.join(". ").replaceAll("→", "para")
            }
            onPress={() =>
              choose(
                on ? ids.filter((id) => id !== piece.id) : [...ids, piece.id],
              )
            }
            style={[s.box, s.row, { padding: 10 }]}
          >
            <Photo piece={piece} style={[s.photo, { width: 64 }]} />
            <View style={{ flex: 1, gap: 3 }}>
              <Text style={s.label}>{piece.name}</Text>
              {changes.map((text) => (
                <Text key={text} style={s.note}>
                  {text}
                </Text>
              ))}
            </View>
            <Feather
              name={on ? "check-square" : "square"}
              size={22}
              color={c.green}
            />
          </Pressable>
        );
      })}
      <Btn
        text={ids.length ? "Ajustar " + count(ids.length) : "Manter como estão"}
        kind="primary"
        icon="check"
        on={() => save(ids)}
      />
    </>
  );
}
