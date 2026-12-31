import React from "react";
import { Text } from "react-native";
import { version } from "../../package.json";
import { canRemind } from "../backend/notify";
import { styles, type Context } from "../domain/looks";
import { usedIds } from "../domain/history";
import { modes } from "../domain/palette";
import { count, some } from "../domain/text";
import type { Data } from "../state/store";
import { useTheme, Btn, Choices, Field, Title } from "../ui";

// Boas-vindas, enquanto não há nome, e depois o perfil.
export function Profile({
  db,
  c,
  name,
  confirm,
  setName,
  update,
  save,
  setTheme,
  stats,
  erase,
  backup,
  reminders,
  gemini,
}: {
  db: Data;
  // Preferências e nome ainda não salvos.
  c: Context;
  name: string;
  // A exclusão já foi pedida e espera a confirmação.
  confirm: boolean;
  setName: (name: string) => void;
  update: (change: Partial<Context>) => void;
  save: () => void;
  setTheme: (theme: number) => void;
  stats: () => void;
  erase: () => void;
  backup: React.ReactElement;
  reminders: React.ReactElement;
  gemini: React.ReactElement;
}) {
  const { s } = useTheme();
  return (
    <>
      <Title
        text={db.name ? "Meu perfil" : "Seu armário, novas combinações."}
        meta={db.name ? "Veste. • " + version : "Boas-vindas"}
      />
      <Text style={s.body}>
        {db.name
          ? count(db.items.length) +
            " · " +
            some(usedIds(db.history, db.items).length, "usada", "usadas")
          : "Crie seu perfil neste aparelho. As fotos ficam aqui. Para consultar o clima, só a cidade é enviada ao Open-Meteo. Uma IA do Google pode ser ligada depois, no Perfil, e só ela envia fotos."}
      </Text>
      {!!db.name && db.items.length > 0 && (
        <Btn text="Ver estatísticas" icon="bar-chart-2" on={stats} />
      )}
      <Field
        label="Como quer ser chamado?"
        value={name}
        set={setName}
        placeholder="Seu nome"
      />
      <Choices
        label="Seu estilo"
        values={styles}
        value={c.style}
        set={(style) => update({ style })}
      />
      <Choices
        label="Como você se sente?"
        values={["Sinto frio", "Equilíbrio", "Sinto calor"]}
        value={c.comfort + 1}
        set={(v) => update({ comfort: v - 1 })}
      />
      <Field
        label="Cor preferida"
        value={c.color}
        set={(color) => update({ color })}
        placeholder="Ex. Azul"
      />
      <Field
        label="Nunca sugerir (nomes ou cores)"
        value={c.avoid}
        set={(avoid) => update({ avoid })}
        placeholder="Ex. Lã, amarelo"
      />
      <Btn
        kind="primary"
        text={db.name ? "Salvar preferências" : "Criar perfil"}
        on={save}
      />
      {!!db.name && (
        <Choices
          label="Aparência"
          values={modes}
          value={db.theme}
          set={setTheme}
        />
      )}
      {!!db.name && gemini}
      {backup}
      {canRemind && !!db.name && reminders}
      {db.name && (
        <>
          <Text style={s.note}>
            Perfil local sem sincronização. Ao remover os dados do app, só um
            backup traz seu armário de volta.
          </Text>
          <Btn
            text={
              confirm
                ? "Confirmar e apagar todos os dados"
                : "Apagar perfil e fotos"
            }
            icon="trash"
            on={erase}
          />
        </>
      )}
    </>
  );
}
