import React, { useState } from "react";
import { View, Text } from "react-native";
import { degrees } from "../domain/number";
import { useTheme, Btn, Field, Flat } from "../ui";
import {
  categories,
  events,
  type Context,
  type Item,
  type RecordLook,
} from "../domain/looks";
import {
  addDays,
  dateText,
  daysBetween,
  isoText,
  toDate,
} from "../domain/dates";
import { bagOf, maxDays, packTrip, type Trip } from "../domain/trip";
import { cities, explain, tripForecast } from "../backend/weather";
import { CityChoice } from "./CityChoice";
import { count } from "../domain/text";
import { outfit } from "../domain/wardrobe";

const days = (n: number) => n + (n === 1 ? " dia" : " dias");
export function TripPlan({
  trip,
  items,
  ctx,
  history,
  wait,
  note,
  save,
  schedule,
}: {
  trip: Trip | null;
  items: Item[];
  ctx: Context;
  history: RecordLook[];
  wait: (message: string) => void;
  note: (message: string) => void;
  save: (trip: Trip | null) => Promise<boolean>;
  schedule: () => void;
}) {
  const { s } = useTheme();
  const [editing, edit] = useState(!trip),
    [confirm, ask] = useState(false);
  const [city, setCity] = useState(trip?.city ?? ""),
    [start, setStart] = useState(
      trip?.days[0].date ?? dateText(addDays(new Date(), 1)),
    ),
    [length, setLength] = useState(String(trip?.days.length ?? 3)),
    [picked, pick] = useState<number[]>(
      trip ? [...new Set(trip.days.map((d) => d.event))] : [11],
    );
  // Mínima, máxima e chuva. Iguais em todos os dias quando digitadas.
  const [nums, setNums] = useState(["", "", "10"]);
  const [towns, setTowns] = useState<string[]>([]);

  async function build(online: boolean, target = city) {
    const first = toDate(start),
      total = Number(length);
    if (!first || daysBetween(new Date(), first) < 0)
      return note("Informe a ida em DD/MM/AAAA, de hoje em diante.");
    if (!Number.isInteger(total) || total < 1 || total > maxDays)
      return note("Informe de 1 a " + maxDays + " dias.");
    if (!picked.length) return note("Escolha ao menos uma ocasião.");
    const dates = Array.from({ length: total }, (_, i) => addDays(first, i));
    let place = target.trim(),
      source = "Manual",
      weather;
    if (online) {
      if (daysBetween(new Date(), dates[total - 1]) > 15)
        return note(
          "A previsão só alcança 16 dias. Informe as temperaturas para esta viagem.",
        );
      wait("Consultando a previsão…");
      try {
        const found = await tripForecast(place, dates.map(isoText));
        place = found.city;
        weather = found.days;
        source = "Open-Meteo em " + dateText(new Date()).slice(0, 5);
      } catch (error) {
        setTowns(cities(error));
        return note(explain(error, "digite as temperaturas"));
      } finally {
        wait("");
      }
    } else {
      const [low, high, rain] = nums.map(degrees);
      if (
        nums.some((x) => !x.trim()) ||
        ![low, high, rain].every(Number.isFinite) ||
        low < -60 ||
        high > 60 ||
        low > high ||
        rain < 0 ||
        rain > 100
      )
        return note("Informe mínima, máxima e chuva entre 0 e 100%.");
      weather = dates.map(() => ({ low, high, rain }));
    }
    const result = packTrip(
      items,
      ctx,
      history,
      dates.map((d, i) => ({
        ...weather[i],
        date: dateText(d),
        event: picked[i % picked.length],
      })),
      new Date(),
    );
    if ("message" in result) return note(result.message);
    if (await save({ ...result, city: place, source, packed: [] })) {
      setCity(place);
      setTowns([]);
      edit(false);
    }
  }
  if (!trip || editing)
    return (
      <>
        <Text style={s.body}>
          Diga para onde e por quantos dias. A mala sai com poucas peças que
          combinam entre si.
        </Text>
        <Field
          label="Destino"
          value={city}
          set={(v) => {
            setTowns([]);
            setCity(v);
          }}
          placeholder="Ex. Florianópolis"
        />
        <CityChoice list={towns} pick={(place) => build(true, place)} />
        <View style={s.row}>
          <Field label="Ida (DD/MM/AAAA)" value={start} set={setStart} />
          <Field label="Dias" number value={length} set={setLength} />
        </View>
        <Text style={s.label}>O que vai fazer lá?</Text>
        <View style={s.wrap}>
          {events.map((name, i) => {
            const on = picked.includes(i);
            return (
              <Btn
                key={name}
                text={name}
                kind={on ? "active" : "normal"}
                on={() =>
                  pick(on ? picked.filter((x) => x !== i) : [...picked, i])
                }
              />
            );
          })}
        </View>
        <Text style={s.note}>
          As ocasiões se revezam entre os dias. A previsão cobre cidades do
          Brasil nos próximos 16 dias.
        </Text>
        <Btn
          text="Montar com a previsão"
          kind="primary"
          icon="cloud"
          on={() => build(true)}
        />
        <Text style={s.label}>Ou informe o clima</Text>
        <View style={s.row}>
          {["Mínima °C", "Máxima °C", "Chuva %"].map((label, i) => (
            <Field
              key={label}
              label={label}
              number
              value={nums[i]}
              set={(v) => setNums(nums.map((x, j) => (i === j ? v : x)))}
            />
          ))}
        </View>
        <Btn text="Montar com estes valores" on={() => build(false)} />
        {trip && <Btn text="Cancelar" kind="link" on={() => edit(false)} />}
      </>
    );
  const bag = bagOf(trip),
    pieces = items.filter((x) => bag.includes(x.id)),
    ready = trip.packed.length;
  return (
    <>
      <View style={s.box}>
        <Text style={s.sub}>
          {trip.city || "Sua viagem"}: {count(pieces.length)} para{" "}
          {days(trip.days.length)}
        </Text>
        <Text style={s.body}>
          {trip.days[0].date} a {trip.days[trip.days.length - 1].date} ·{" "}
          {trip.source}
        </Text>
        <Text style={s.note}>
          {ready} de {pieces.length} na mala. Inclua à parte roupa íntima,
          pijama e itens de higiene.
        </Text>
        {trip.washes.length > 0 && (
          <Text style={s.body}>
            Faltam peças limpas para todos os dias. Planeje lavar antes de{" "}
            {trip.washes.map((i) => trip.days[i].date.slice(0, 5)).join(", ")}.
          </Text>
        )}
      </View>
      {categories.map((name, category) => {
        const list = pieces.filter((x) => x.category === category);
        return list.length ? (
          <View key={name} style={{ gap: 8 }}>
            <Text style={s.meta}>{name}</Text>
            <View style={s.wrap}>
              {list.map((x) => {
                const on = trip.packed.includes(x.id);
                return (
                  <Btn
                    key={x.id}
                    text={
                      x.name +
                      (x.status === 1
                        ? " (lavar antes)"
                        : x.status
                          ? " (indisponível)"
                          : "")
                    }
                    icon={on ? "check-square" : "square"}
                    kind={on ? "active" : "normal"}
                    on={() =>
                      save({
                        ...trip,
                        packed: on
                          ? trip.packed.filter((id) => id !== x.id)
                          : [...trip.packed, x.id],
                      })
                    }
                  />
                );
              })}
            </View>
          </View>
        ) : null;
      })}
      <Text style={s.sub}>Dia a dia</Text>
      {trip.days.map((d) => {
        const { pieces, whole } = outfit(d.ids, items, "");
        return (
          <View key={d.date} style={s.box}>
            <Text style={s.meta}>
              {d.date.slice(0, 5)} · {events[d.event]}
            </Text>
            <Text style={s.note}>
              {d.low}° a {d.high}° · chuva {d.rain}%
            </Text>
            {!!pieces.length && <Flat pieces={pieces} small />}
            <Text style={s.body}>{pieces.map((x) => x.name).join(" · ")}</Text>
            {!whole && (
              <Text style={s.label}>
                Look incompleto. Refaça a mala para completar este dia.
              </Text>
            )}
          </View>
        );
      })}
      <Btn
        text="Colocar os looks na agenda"
        kind="primary"
        icon="calendar"
        on={schedule}
      />
      <Btn text="Refazer a mala" icon="refresh-cw" on={() => edit(true)} />
      <Btn
        text={confirm ? "Confirmar e apagar a mala" : "Apagar a mala"}
        icon="trash-2"
        kind="link"
        on={async () => {
          if (!confirm) return ask(true);
          if (await save(null)) {
            ask(false);
            edit(true);
          }
        }}
      />
    </>
  );
}
