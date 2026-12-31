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
}: {
  capture: (camera: boolean) => void;
  // Várias da galeria, revisadas uma após a outra.
  several: () => void;
  back: () => void;
}) {
  const { s, c } = useTheme();
  return (
    <>
      <Title text="Adicionar peça" meta="Foto · revisão · cadastro" />
      <View style={[s.box, { padding: 30, alignItems: "center", gap: 18 }]}>
        <Feather name="camera" size={55} color={c.green} />
        <Text style={s.sub}>Uma peça por foto</Text>
        <Text style={s.body}>
          Estenda a roupa sobre um fundo liso de cor contrastante. Deixe uma
          margem livre ao redor e fotografe de cima.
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
        A análise acontece no aparelho. A IA estima a categoria pela silhueta.
        Você revisa antes de salvar. Várias fotos entram sem o corte manual, até{" "}
        {limit} por vez.
      </Text>
      <Btn text="Voltar ao armário" kind="link" on={back} />
    </>
  );
}
