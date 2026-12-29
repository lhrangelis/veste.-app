import React, { useState } from "react";
import { View, Text, Pressable } from "react-native";
import { useTheme, Btn, Photo } from "../ui";
import type { Item } from "../domain/looks";
import { usuallyWashed } from "../domain/laundry";

export const count = (n: number) => n + (n === 1 ? " peça" : " peças");
// Pergunta feita logo depois de "Usei hoje".
export function WashPrompt({
  pieces,
  send,
  skip,
}: {
  pieces: Item[];
  send: (ids: string[]) => void;
  skip: () => void;
}) {
  const { s } = useTheme();
  const [ids, choose] = useState(() => usuallyWashed(pieces));
  return (
    <View style={s.box}>
      <Text style={s.sub}>O que vai para lavar?</Text>
      <Text style={s.note}>
        Peças na lavanderia ficam fora das sugestões até você liberar.
      </Text>
      <View style={s.wrap}>
        {pieces.map((x) => {
          const on = ids.includes(x.id);
          return (
            <Btn
              key={x.id}
              text={x.name}
              icon={on ? "check-square" : "square"}
              kind={on ? "active" : "normal"}
              on={() =>
                choose(on ? ids.filter((id) => id !== x.id) : [...ids, x.id])
              }
            />
          );
        })}
      </View>
      <Btn
        text="Mandar para lavar"
        kind="primary"
        icon="droplet"
        disabled={!ids.length}
        on={() => send(ids)}
      />
      <Btn text="Nada por agora" kind="link" on={skip} />
    </View>
  );
}
export function LaundryBox({
  pieces,
  release,
}: {
  pieces: Item[];
  release: (ids: string[]) => void;
}) {
  const { s } = useTheme();
  if (!pieces.length) return null;
  return (
    <View style={s.box}>
      <View style={s.row}>
        <Text style={s.sub}>Lavanderia</Text>
        <Text style={s.label}>{count(pieces.length)}</Text>
      </View>
      <Text style={s.note}>Toque em uma peça limpa para liberar só ela.</Text>
      <View style={s.wrap}>
        {pieces.map((x) => (
          <Pressable
            key={x.id}
            accessibilityRole="button"
            accessibilityLabel={"Liberar " + x.name}
            onPress={() => release([x.id])}
            style={{ width: 72, gap: 4 }}
          >
            <Photo piece={x} style={s.photo} />
            <Text style={s.note} numberOfLines={1}>
              {x.name}
            </Text>
          </Pressable>
        ))}
      </View>
      <Btn
        text="Liberar tudo"
        icon="check"
        kind="primary"
        on={() => release(pieces.map((x) => x.id))}
      />
    </View>
  );
}
