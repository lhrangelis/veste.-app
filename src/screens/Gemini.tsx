import React, { useState } from "react";
import { Linking, Text, View } from "react-native";
import { useTheme, Btn, Field } from "../ui";

// Liga e desliga a IA do Google. Ligar é o aceite para enviar as fotos.
export function Gemini({
  on,
  start,
  stop,
  note,
}: {
  on: boolean;
  // Testa e guarda a chave. Devolve se deu certo.
  start: (key: string) => Promise<boolean>;
  stop: () => void;
  note: (text: string) => void;
}) {
  const { s } = useTheme();
  const [key, setKey] = useState("");
  return (
    <View style={s.box}>
      <Text style={s.sub}>IA do Gemini · em teste</Text>
      <Text style={s.body}>
        {on
          ? "Ligada. Ela vê a foto da peça no cadastro e monta looks quando você pede no Início."
          : "Uma IA do Google que vê a foto real para reconhecer a peça e montar looks. Vem desligada."}
      </Text>
      <Text style={s.note}>
        As fotos e os dados das peças, o clima e a ocasião vão para o Google. No
        plano gratuito, ele pode usar esse conteúdo para melhorar produtos, e
        pessoas podem revisar. Fotografe só a roupa, sem pessoas, documentos ou
        objetos pessoais. Seu nome e sua cidade não são enviados.
      </Text>
      {on ? (
        <Btn text="Desligar e apagar a chave" icon="power" on={stop} />
      ) : (
        <>
          <Text style={s.note}>
            É preciso ter 18 anos ou mais. Crie uma chave gratuita no Google AI
            Studio e cole aqui. Para não haver cobrança, não ative faturamento
            no projeto da chave. Ela fica só neste aparelho e fora do backup.
          </Text>
          <Btn
            text="Criar chave no Google"
            icon="external-link"
            on={() =>
              Linking.openURL("https://aistudio.google.com/apikey").catch(() =>
                note("Abra aistudio.google.com/apikey no navegador."),
              )
            }
          />
          <Field label="Chave do Gemini" value={key} set={setKey} secret />
          <Btn
            text="Concordar e ligar"
            icon="check"
            kind="primary"
            disabled={!key.trim()}
            on={async () => {
              if (await start(key.replace(/\s/g, ""))) setKey("");
            }}
          />
        </>
      )}
    </View>
  );
}
