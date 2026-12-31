import React from "react";
import { View, Text } from "react-native";
import Feather from "@expo/vector-icons/Feather";
import { useTheme, Btn, Title } from "../ui";

// Fotos por vez, para a revisão não virar uma maratona.
export const limit = 20;
export function AddPiece({
  capture,
  several,
  back,
  gemini,
}: {
  capture: (camera: boolean) => void;
  // Várias da galeria, revisadas uma após a outra.
  several: () => void;
  back: () => void;
  // A IA do Google está ligada.
  gemini: boolean;
}) {
  const { s, c } = useTheme();
  return (
    <>
      <Title text="Adicionar peça" meta="Foto · revisão · cadastro" />
      <View style={[s.box, { padding: 30, alignItems: "center", gap: 18 }]}>
        <Feather name="camera" size={55} color={c.green} />
        <Text style={s.sub}>Uma peça por foto</Text>
        <Text style={s.body}>
          Estenda a roupa sobre um fundo de outra cor. Fotografe de cima, com a
          peça inteira na foto e um pouco de margem.
        </Text>
      </View>
      <Btn
        kind="primary"
        text="Fotografar"
        icon="camera"
        on={() => capture(true)}
      />
      <Btn text="Escolher da galeria" icon="image" on={() => capture(false)} />
      <Btn text="Escolher várias fotos" icon="layers" on={several} />
      <Text style={s.note}>
        {gemini
          ? "A foto vai para o Gemini, do Google, que reconhece a peça. Mostre só a roupa, sem pessoas ou documentos."
          : "A análise acontece no aparelho e só vê a silhueta, então erra bastante. Para reconhecer pela foto real, ligue o Gemini no Perfil."}{" "}
        Você revisa antes de salvar. Até {limit} fotos da galeria por vez.
      </Text>
      <Btn text="Voltar ao armário" kind="link" on={back} />
    </>
  );
}
