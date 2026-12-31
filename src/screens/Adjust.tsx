import React from "react";
import { View, Text } from "react-native";
import { useTheme, Btn, Flat } from "../ui";
import { categories, type Item } from "../domain/looks";
import { exclude, include, maxExtras, optional, slots } from "../domain/adjust";
import { Tiles } from "./Tiles";

const has = (pieces: Item[], id: string) => pieces.some((x) => x.id === id);
export function Adjust({
  pieces,
  stock,
  locks,
  change,
  lock,
}: {
  pieces: Item[];
  // Peças disponíveis e permitidas.
  stock: Item[];
  locks: string[];
  change: (pieces: Item[]) => void;
  lock: (id: string, on: boolean) => void;
}) {
  const { s } = useTheme();
  return (
    <>
      <Flat pieces={pieces} />
      <Text style={s.note}>
        Fixe quantas peças quiser. As sugestões seguintes giram em torno delas.
      </Text>
      {slots(pieces).map((category) => {
        const own = pieces.filter((x) => x.category === category),
          extras = category === 5,
          all = stock.filter((x) => x.category === category),
          others = all.filter((x) => !own.some((p) => p.id === x.id)),
          fixed = (x: Item) => locks.includes(x.id),
          // Uma peça fixada só sai do lugar depois de desafixada.
          open = extras || !own.some(fixed);
        if (!own.length && !others.length) return null;
        return (
          <View key={category} style={{ gap: 8 }}>
            <Text style={s.meta}>{categories[category]}</Text>
            {!own.length && <Text style={s.label}>Nenhuma neste look</Text>}
            {own.map((piece) => (
              <View key={piece.id} style={{ gap: 8 }}>
                <Text style={s.label}>{piece.name + " · " + piece.color}</Text>
                <View style={s.wrap}>
                  <Btn
                    text={fixed(piece) ? "Desafixar" : "Fixar"}
                    label={
                      (fixed(piece) ? "Desafixar " : "Fixar ") + piece.name
                    }
                    icon={fixed(piece) ? "lock" : "unlock"}
                    kind={fixed(piece) ? "active" : "normal"}
                    on={() => lock(piece.id, !fixed(piece))}
                  />
                  {!fixed(piece) && optional.includes(category) && (
                    <Btn
                      text="Retirar"
                      label={"Retirar " + piece.name}
                      icon="minus"
                      on={() => change(exclude(pieces, piece.id))}
                    />
                  )}
                </View>
              </View>
            ))}
            {extras && others.length > 0 && (
              <Text style={s.note}>
                Até {maxExtras} por look. Dois do mesmo tipo, como dois cintos,
                trocam de lugar.
              </Text>
            )}
            {open && others.length > 0 && (
              <Tiles
                pieces={[...own, ...others]}
                chosen={own.map((x) => x.id)}
                action={own.length && !extras ? "Trocar por" : "Incluir"}
                tap={(x) => {
                  // Um acessório fixado não sai para dar lugar a outro.
                  const next = include(pieces, x);
                  if (locks.every((id) => !has(pieces, id) || has(next, id)))
                    change(next);
                }}
              />
            )}
          </View>
        );
      })}
    </>
  );
}
