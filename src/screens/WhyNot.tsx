import React, { useState } from "react";
import { View, Text } from "react-native";
import { useTheme, Btn } from "../ui";
import type { Item } from "../domain/looks";
import { labels, whys, type Why } from "../domain/opinions";

// Pergunta opcional depois de "Não curti". A recusa já está gravada.
export function WhyNot({
  pieces,
  send,
  skip,
}: {
  pieces: Item[];
  send: (why: Why, piece?: string) => void;
  skip: () => void;
}) {
  const { s } = useTheme();
  const [choosing, choose] = useState(false);
  return (
    <View style={s.box}>
      <Text style={s.sub}>
        {choosing ? "Qual peça?" : "O que não funcionou?"}
      </Text>
      <Text style={s.note}>
        {pieces.map((x) => x.name).join(" · ")}. A resposta ajusta as próximas
        sugestões.
      </Text>
      <View style={s.wrap}>
        {choosing
          ? pieces.map((x) => (
              <Btn key={x.id} text={x.name} on={() => send("piece", x.id)} />
            ))
          : whys.map((why) => (
              <Btn
                key={why}
                text={labels[why]}
                on={() => (why === "piece" ? choose(true) : send(why))}
              />
            ))}
      </View>
      <Btn
        text={choosing ? "Voltar" : "Prefiro não dizer"}
        kind="link"
        on={() => (choosing ? choose(false) : skip())}
      />
    </View>
  );
}
