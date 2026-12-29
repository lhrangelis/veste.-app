import React, { useState } from "react";
import { View, Text } from "react-native";
import { useTheme, Btn, Field } from "../ui";
import { allow } from "../backend/notify";
import {
  clock,
  clockText,
  type Reminders as Settings,
} from "../domain/reminders";

export function Reminders({
  value,
  note,
  save,
}: {
  value: Settings;
  note: (message: string) => void;
  save: (next: Settings, message: string) => void;
}) {
  const { s } = useTheme();
  const [text, setText] = useState(value.look || "07:30");
  const time = clock(text);
  async function change(next: Settings, on: boolean, message: string) {
    try {
      if (on && !(await allow()))
        return note(
          "Permita as notificações do Veste nas configurações do aparelho e tente de novo.",
        );
      save(next, message);
    } catch {
      note("Este aparelho não aceitou o lembrete.");
    }
  }
  function look() {
    if (!time) return note("Informe o horário como 07:30.");
    const at = clockText(time);
    setText(at);
    void change(
      { ...value, look: at },
      true,
      "Lembrete do look todo dia às " + at + ".",
    );
  }
  return (
    <View style={{ gap: 9 }}>
      <Text style={s.sub}>Lembretes</Text>
      <Text style={s.note}>
        Opcionais e feitos no próprio aparelho, sem internet. O Android pode
        atrasar alguns minutos.
      </Text>
      <Field label="Horário do look do dia" value={text} set={setText} />
      <Btn
        text={
          value.look
            ? "Lembrar do look às " + value.look
            : "Lembrar do look do dia"
        }
        icon={value.look ? "check-square" : "square"}
        kind={value.look ? "active" : "normal"}
        on={() =>
          value.look
            ? change(
                { ...value, look: "" },
                false,
                "Lembrete do look desligado.",
              )
            : look()
        }
      />
      {!!value.look && (!time || clockText(time) !== value.look) && (
        <Btn text="Mudar o horário" icon="clock" kind="primary" on={look} />
      )}
      <Btn
        text="Lembrar do backup"
        icon={value.backup ? "check-square" : "square"}
        kind={value.backup ? "active" : "normal"}
        on={() =>
          change(
            { ...value, backup: !value.backup },
            !value.backup,
            value.backup
              ? "Lembrete de backup desligado."
              : "Lembrete um mês depois de cada backup.",
          )
        }
      />
    </View>
  );
}
