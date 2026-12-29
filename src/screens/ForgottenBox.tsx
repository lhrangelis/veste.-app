import React from "react";
import { View, Text, Pressable } from "react-native";
import { useTheme, Btn, Photo } from "../ui";
import { limit, type Forgotten } from "../domain/forgotten";
import { count } from "../domain/text";

const shown = 8;
export function ForgottenBox({
  list,
  suggest,
}: {
  list: Forgotten[];
  // Sem peça, escolhe a que mais combina com o dia.
  suggest: (piece?: Forgotten) => void;
}) {
  const { s } = useTheme();
  if (!list.length) return null;
  return (
    <View style={s.box}>
      <View style={s.row}>
        <Text style={s.sub}>Esquecidas</Text>
        <Text style={s.label}>{count(list.length)}</Text>
      </View>
      <Text style={s.note}>
        Sem uso há {limit} dias ou mais. Toque em uma para montar um look com
        ela.
      </Text>
      <View style={s.wrap}>
        {list.slice(0, shown).map((x) => (
          <Pressable
            key={x.piece.id}
            accessibilityRole="button"
            accessibilityLabel={
              "Montar look com " + x.piece.name + ", " + x.days + " dias"
            }
            onPress={() => suggest(x)}
            style={{ width: 72, gap: 4 }}
          >
            <Photo piece={x.piece} style={s.photo} />
            <Text style={s.note} numberOfLines={1}>
              {x.days} dias
            </Text>
          </Pressable>
        ))}
      </View>
      {list.length > shown && (
        <Text style={s.note}>E mais {count(list.length - shown)}.</Text>
      )}
      <Btn
        text="Sugerir look com uma delas"
        icon="refresh-cw"
        kind="primary"
        on={() => suggest()}
      />
    </View>
  );
}
