import React, { useState } from "react";
import { Pressable, Text, View } from "react-native";
import Feather from "@expo/vector-icons/Feather";
import { useTheme, Btn, Photo } from "../ui";
import { called, type Item } from "../domain/looks";
import { few } from "../domain/adjust";

// Fotos por vez. Montar todas travaria um armário grande.
const step = 9;
// Peças em fotos pequenas para escolher com um toque.
export function Tiles({
  pieces,
  chosen,
  action,
  tap,
}: {
  pieces: Item[];
  chosen: string[];
  // O que um toque faz, para o leitor de tela. A escolhida diz só o nome.
  action: string;
  tap: (piece: Item) => void;
}) {
  const { s, c } = useTheme();
  const [size, grow] = useState(step);
  const shown = few(pieces, chosen, size),
    left = pieces.length - shown.length;
  return (
    <View style={s.wrap}>
      {shown.map((x) => {
        const on = chosen.includes(x.id);
        return (
          <Pressable
            key={x.id}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            accessibilityLabel={(on ? "" : action + " ") + called(x)}
            onPress={() => tap(x)}
            style={({ pressed }) => ({
              width: 92,
              gap: 4,
              padding: 5,
              borderRadius: 16,
              borderWidth: 1.5,
              borderColor: on ? c.green : "transparent",
              backgroundColor: on ? c.pale : c.sand,
              opacity: pressed ? 0.6 : 1,
            })}
          >
            <Photo piece={x} style={s.photo} />
            {on && (
              <View
                style={{
                  position: "absolute",
                  top: 9,
                  right: 9,
                  borderRadius: 10,
                  padding: 3,
                  backgroundColor: c.green,
                }}
              >
                <Feather name="check" size={13} color={c.cream} />
              </View>
            )}
            <Text style={s.note} numberOfLines={2}>
              {called(x)}
            </Text>
          </Pressable>
        );
      })}
      {left > 0 && (
        <Btn
          text={"Mostrar mais (" + left + ")"}
          icon="chevron-down"
          kind="link"
          on={() => grow(size + step)}
        />
      )}
    </View>
  );
}
