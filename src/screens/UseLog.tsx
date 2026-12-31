import React, { useState } from "react";
import { Text, View } from "react-native";
import { include } from "../domain/adjust";
import { categories, type Item } from "../domain/looks";
import { outfit } from "../domain/wardrobe";
import { useTheme, Btn } from "../ui";
import { Tiles } from "./Tiles";

// Escolha do que foi usado em um dia. Entra qualquer peça do armário, porque a
// roupa de ontem pode estar para lavar.
export function UseLog({
  items,
  start,
  date,
  save,
}: {
  items: Item[];
  // Look agendado para o dia, ou vazio.
  start: Item[];
  date: string;
  save: (ids: string[]) => void;
}) {
  const { s } = useTheme();
  const [pieces, choose] = useState(start);
  const ids = pieces.map((x) => x.id),
    { whole } = outfit(ids, items, "");
  return (
    <>
      <Text style={s.body}>
        Toque nas peças que você usou. Vale também o que está para lavar.
      </Text>
      {categories.map((name, category) => {
        const list = items.filter((x) => x.category === category);
        return list.length ? (
          <View key={name} style={{ gap: 8 }}>
            <Text style={s.meta}>{name}</Text>
            <Tiles
              pieces={list}
              chosen={ids}
              action="Usei"
              tap={(x) =>
                choose(
                  ids.includes(x.id)
                    ? pieces.filter((p) => p.id !== x.id)
                    : include(pieces, x),
                )
              }
            />
          </View>
        ) : null;
      })}
      {!whole && (
        <Text style={s.note}>
          Escolha uma parte de cima com uma de baixo, ou uma peça única, e um
          calçado.
        </Text>
      )}
      <Btn
        text={"Registrar uso em " + date.slice(0, 5)}
        icon="check"
        kind="primary"
        disabled={!whole}
        on={() => save(ids)}
      />
    </>
  );
}
