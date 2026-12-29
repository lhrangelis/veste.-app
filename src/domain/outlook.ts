import { daysBetween, toDate } from "./dates.ts";
import { key, type Item, type RecordLook } from "./looks.ts";
import type { Trip, TripWeather } from "./trip.ts";

// A previsão gratuita alcança 16 dias, contando hoje.
export const reach = 15;
export type DayWeather = TripWeather & { date: string; city: string };
// Previsão guardada para os dias com look agendado.
export type Outlook = { saved: number; days: DayWeather[] };
// Dias a consultar, por cidade. Look da mala usa o destino da viagem.
export function pending(
  history: RecordLook[],
  trip: Trip | null,
  city: string,
  now: Date,
) {
  const map = new Map<string, Set<string>>();
  for (const r of history) {
    const date = r.action === "plan" && toDate(r.date);
    if (!date) continue;
    const days = daysBetween(now, date);
    if (days < 0 || days > reach) continue;
    const away = trip?.days.some(
        (d) => d.date === r.date && key(d.ids) === key(r.ids),
      ),
      place = (away && trip?.city) || city;
    if (place.trim()) map.set(place, (map.get(place) ?? new Set()).add(r.date));
  }
  return [...map].map(([city, dates]) => ({ city, dates: [...dates] }));
}
// O que no look não combina com o clima. Vazio quando está tudo certo.
export function mismatch(pieces: Item[], day: TripWeather, comfort: number) {
  const cold = day.low + comfort * 4,
    hot = day.high + comfort * 4,
    layer = pieces.find((x) => x.category === 2),
    heavy = pieces.filter(
      (x) => x.warm === 2 && [0, 1, 3].includes(x.category),
    );
  return [
    cold < 19 && !layer
      ? "Pode fazer " + day.low + "° e falta uma camada."
      : cold < 12 && layer && layer.warm < 2
        ? "Pode fazer " + day.low + "°. " + layer.name + " pode não bastar."
        : "",
    hot >= 28 && heavy.length
      ? "Pode chegar a " +
        day.high +
        "°. Peça quente: " +
        heavy.map((x) => x.name).join(", ") +
        "."
      : "",
    day.rain >= 50 && !pieces.some((x) => x.rain)
      ? "Chuva de " + day.rain + "%, e nenhuma peça resiste."
      : "",
  ].filter(Boolean);
}
