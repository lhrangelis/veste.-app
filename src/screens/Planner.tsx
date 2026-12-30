import React from "react";
import { Text } from "react-native";
import { upcoming } from "../domain/calendar";
import { daysBetween, toDate } from "../domain/dates";
import type { Item, RecordLook } from "../domain/looks";
import { reach } from "../domain/outlook";
import { useTheme, Btn, Flat, Title } from "../ui";
import { Calendar } from "./Calendar";

export function Planner({
  history,
  trip,
  empty,
  pieces,
  day,
  date,
  setDate,
  plan,
  check,
  openTrip,
  records,
}: {
  history: RecordLook[];
  // Já existe uma mala montada.
  trip: boolean;
  // Armário sem peças.
  empty: boolean;
  // Look atual, que pode ser agendado.
  pieces: Item[];
  // Hoje e o dia escolhido no calendário.
  day: string;
  date: string;
  setDate: (date: string) => void;
  plan: () => void;
  check: () => void;
  openTrip: () => void;
  records: (list: RecordLook[], empty: string) => React.ReactNode;
}) {
  const { s } = useTheme();
  const next = upcoming(history, day).filter((r) => r.date !== date);
  const ahead = history.some((r) => {
    const date = r.action === "plan" && toDate(r.date);
    if (!date) return false;
    const days = daysBetween(toDate(day)!, date);
    return days >= 0 && days <= reach;
  });
  return (
    <>
      <Title text="Planejamento" />
      {!empty && (
        <Btn
          text={trip ? "Abrir a mala de viagem" : "Montar mala de viagem"}
          icon="briefcase"
          on={openTrip}
        />
      )}
      <Calendar
        key={day}
        history={history}
        today={day}
        value={date}
        set={setDate}
      />
      {!!pieces.length &&
        (daysBetween(toDate(day)!, toDate(date)!) < 0 ? (
          <Text style={s.note}>
            Para agendar, escolha hoje ou uma data futura.
          </Text>
        ) : (
          <>
            <Text style={s.meta}>Look atual</Text>
            <Flat pieces={pieces} small />
            <Btn
              text={"Agendar para " + date}
              icon="calendar"
              kind="primary"
              on={plan}
            />
          </>
        ))}
      {ahead && (
        <Btn text="Conferir a previsão dos looks" icon="cloud" on={check} />
      )}
      <Text style={s.sub}>{date === day ? "Hoje" : "Em " + date}</Text>
      {records(
        history.filter(
          (r) => r.date === date && (r.action === "plan" || r.action === "use"),
        ),
        "Nenhum look neste dia.",
      )}
      {next.length > 0 && (
        <>
          <Text style={s.sub}>Próximos looks</Text>
          {records(next, "")}
        </>
      )}
    </>
  );
}
