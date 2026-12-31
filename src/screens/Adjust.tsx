import React from "react";
import { View, Text } from "react-native";
import { useTheme, Btn, Flat } from "../ui";
import { categories, type Item } from "../domain/looks";
import { exclude, include, optional, slots } from "../domain/adjust";
import { Tiles } from "./Tiles";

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
        const piece = pieces.find((x) => x.category === category),
          others = stock.filter(
            (x) => x.category === category && x.id !== piece?.id,
          ),
          fixed = !!piece && locks.includes(piece.id);
        if (!piece && !others.length) return null;
        return (
          <View key={category} style={{ gap: 8 }}>
            <Text style={s.meta}>{categories[category]}</Text>
            <Text style={s.label}>
              {piece ? piece.name + " · " + piece.color : "Nenhuma neste look"}
            </Text>
            <View style={s.wrap}>
              {piece && (
                <Btn
                  text={fixed ? "Desafixar" : "Fixar"}
                  icon={fixed ? "lock" : "unlock"}
                  kind={fixed ? "active" : "normal"}
                  on={() => lock(piece.id, !fixed)}
                />
              )}
              {piece && !fixed && optional.includes(category) && (
                <Btn
                  text="Retirar"
                  icon="minus"
                  on={() => change(exclude(pieces, piece.id))}
                />
              )}
            </View>
            {!fixed && others.length > 0 && (
              <Tiles
                pieces={piece ? [piece, ...others] : others}
                chosen={piece ? [piece.id] : []}
                action={piece ? "Trocar por" : "Incluir"}
                tap={(x) => change(include(pieces, x))}
              />
            )}
          </View>
        );
      })}
    </>
  );
}
