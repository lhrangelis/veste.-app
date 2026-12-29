import React, { useState } from "react";
import { View, Text } from "react-native";
import { useTheme, Btn } from "../ui";
import type { Data } from "../state/data";
import { BackupError, backupName, pack, unpack } from "../state/backup";
import { count, some } from "../domain/text";
import { dateText } from "../domain/dates";
import { canShare, pickFile, saveFile, shareFile } from "../backend/file";

const day = (n: number) => dateText(new Date(n));
export function Backup({
  db,
  wait,
  note,
  exported,
  restore,
}: {
  db: Data;
  wait: (message: string) => void;
  note: (message: string) => void;
  exported: () => Promise<void>;
  restore: (data: Data) => Promise<boolean>;
}) {
  const { s } = useTheme();
  const [found, setFound] = useState<ReturnType<typeof unpack> | null>(null);
  async function send(action: typeof saveFile, elsewhere = false) {
    wait("Preparando o backup…");
    try {
      const now = new Date();
      if (!(await action(backupName(now), pack(db, now)))) return;
      // O Android não conta se o envio terminou. Só o arquivo salvo e conferido
      // vale como último backup.
      if (elsewhere)
        note(
          "Confira no outro app se o arquivo chegou. Se você desistiu, nenhum backup foi feito.",
        );
      else await exported();
    } catch {
      note(
        "O backup não foi concluído. Confira o espaço livre ou escolha outro lugar.",
      );
    } finally {
      wait("");
    }
  }
  async function open() {
    try {
      const text = await pickFile();
      if (text !== null) {
        wait("Conferindo o arquivo…");
        note("");
        setFound(unpack(text));
      }
    } catch (error) {
      setFound(null);
      note(
        error instanceof BackupError
          ? error.message
          : "Não foi possível ler este arquivo.",
      );
    } finally {
      wait("");
    }
  }
  if (found) {
    const { data, created } = found,
      missing = data.items.filter((x) => !x.photo).length;
    return (
      <View style={s.box}>
        <Text style={s.sub}>Restaurar este backup?</Text>
        <Text style={s.body}>
          {data.name} · {count(data.items.length)} ·{" "}
          {some(data.history.length, "registro", "registros")}
          {created ? " · feito em " + day(created) : ""}
        </Text>
        {!!missing && (
          <Text style={s.body}>{missing} sem foto neste arquivo.</Text>
        )}
        {!!db.name && (
          <Text style={s.body}>
            Ele substitui o perfil atual, com {count(db.items.length)}. O que
            não estiver no arquivo será perdido.
          </Text>
        )}
        <Btn
          text={db.name ? "Substituir pelo backup" : "Restaurar"}
          kind="primary"
          icon="rotate-ccw"
          on={async () => {
            if (await restore(data)) setFound(null);
          }}
        />
        <Btn text="Manter como está" on={() => setFound(null)} />
      </View>
    );
  }
  if (!db.name)
    return (
      <Btn text="Já tenho um backup" icon="upload" kind="link" on={open} />
    );
  return (
    <View style={{ gap: 9 }}>
      <Text style={s.sub}>Backup</Text>
      <Text style={s.note}>
        {db.backup
          ? "Último backup em " + day(db.backup) + "."
          : "Você ainda não fez um backup."}{" "}
        O arquivo leva peças, fotos, preferências e histórico. Ele não tem
        senha, então guarde em um lugar seu.
      </Text>
      <Btn
        text={canShare ? "Salvar em uma pasta" : "Baixar backup"}
        icon="download"
        on={() => send(saveFile)}
      />
      {canShare && (
        <Btn
          text="Enviar para outro app"
          icon="share-2"
          on={() => send(shareFile, true)}
        />
      )}
      <Btn text="Restaurar de um arquivo" icon="upload" on={open} />
    </View>
  );
}
