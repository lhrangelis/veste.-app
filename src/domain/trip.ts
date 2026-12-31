import { combine, key } from "./looks.ts";
import type { Context, Item, RecordLook } from "./looks.ts";

export const maxDays = 14;
export type TripWeather = { low: number; high: number; rain: number };
export type TripDay = TripWeather & {
  date: string;
  event: number;
  ids: string[];
};
export type Trip = {
  city: string;
  source: string;
  days: TripDay[];
  // Posições dos dias que dependem de lavar roupa antes.
  washes: number[];
  // Peças já colocadas na mala.
  packed: string[];
};
// Por categoria: quantos dias a peça aguenta sem lavar e quanto pesa incluir
// mais uma na mala. O peso é comparado com a nota do look.
const wears = [1, 3, Infinity, 1, Infinity, Infinity];
const cost = [0.4, 1.3, 1.5, 0.4, 1.5, 1];
const inBag = [2, 5];

export function packTrip(
  items: Item[],
  ctx: Context,
  history: RecordLook[],
  plan: (TripWeather & { date: string; event: number })[],
  now?: Date,
): { days: TripDay[]; washes: number[] } | { message: string } {
  // Roupa para lavar entra: há tempo até a viagem. A lista avisa.
  const stock = items.map((x) => (x.status === 1 ? { ...x, status: 0 } : x)),
    opinions = history.filter((r) => r.action === "no" || r.action === "fav"),
    worn = new Map<string, number>(),
    bag = new Set<string>(),
    seen = new Set<string>(),
    days: TripDay[] = [],
    washes: number[] = [];
  for (const [i, day] of plan.entries()) {
    const context: Context = {
      ...ctx,
      ...day,
      temp: Math.round((day.low + day.high) / 2),
      locks: [],
      feel: 0,
    };
    const find = () => {
      const fresh = stock.filter(
          (x) => (worn.get(x.id) ?? 0) < wears[x.category],
        ),
        // Tentar também só com a camada e o acessório que já estão na mala.
        has = inBag.filter((c) =>
          fresh.some((x) => x.category === c && bag.has(x.id)),
        ),
        lean = fresh.filter((x) => !has.includes(x.category) || bag.has(x.id));
      return [lean, fresh].map((list) => combine(list, context, opinions, now));
    };
    let found = find();
    if (!found.some((x) => x.options.length) && worn.size) {
      worn.clear();
      washes.push(i);
      found = find();
    }
    const value = (x: (typeof found)[number]["options"][number]) =>
      x.score -
      x.pieces.reduce((a, p) => a + (bag.has(p.id) ? 0 : cost[p.category]), 0) -
      (seen.has(key(x.ids)) ? 3 : 0);
    const best = found
      .flatMap((x) => x.options)
      .reduce<(typeof found)[number]["options"][number] | null>(
        (a, b) => (a && value(a) >= value(b) ? a : b),
        null,
      );
    if (!best) return { message: found[1].message };
    for (const x of best.pieces) {
      bag.add(x.id);
      worn.set(x.id, (worn.get(x.id) ?? 0) + 1);
    }
    seen.add(key(best.ids));
    days.push({ ...day, ids: best.ids });
  }
  return { days, washes };
}
export const bagOf = (trip: Trip) => [
  ...new Set(trip.days.flatMap((d) => d.ids)),
];
// Uma peça excluída do armário sai da mala, dia a dia.
export const without = (trip: Trip | null, id: string): Trip | null =>
  trip && {
    ...trip,
    packed: trip.packed.filter((x) => x !== id),
    days: trip.days.map((d) => ({ ...d, ids: d.ids.filter((x) => x !== id) })),
  };
