import { maxExtras, tidy } from "./adjust.ts";
import { keep } from "./history.ts";
import { blocker, key, statuses } from "./looks.ts";
import type { Context, Item, RecordLook } from "./looks.ts";
import { without, type Trip } from "./trip.ts";

// Único lugar que decide se um look guardado por IDs ainda pode ser vestido e
// que ajusta o resto dos dados quando uma peça muda ou sai do armário.
export type Wardrobe = {
  items: Item[];
  ctx: Context;
  history: RecordLook[];
  trip: Trip | null;
};
export type Outfit = {
  pieces: Item[];
  // Quantas peças já saíram do armário.
  lost: number;
  // Tem base e calçado, sem duas peças para o mesmo lugar. Acessórios, até três.
  whole: boolean;
  // Peças que impedem o uso agora, com o motivo.
  problems: { piece: Item; reason: string }[];
  ready: boolean;
};
// Parte de cima com parte de baixo, ou peça única. Sempre com calçado.
function dressed(pieces: Item[]) {
  const n = (category: number) =>
    pieces.filter((x) => x.category === category).length;
  const base = n(3) ? n(3) === 1 && !n(0) && !n(1) : n(0) === 1 && n(1) === 1;
  return base && n(4) === 1 && n(2) <= 1 && n(5) <= maxExtras;
}
export function outfit(ids: string[], items: Item[], avoid: string): Outfit {
  const pieces = ids.flatMap((id) => items.find((x) => x.id === id) ?? []),
    lost = ids.length - pieces.length,
    whole = !lost && dressed(pieces),
    blocked = blocker(avoid),
    problems = pieces.flatMap((piece) =>
      piece.status
        ? { piece, reason: statuses[piece.status].toLowerCase() }
        : blocked(piece)
          ? { piece, reason: "em “Nunca sugerir”" }
          : [],
    );
  return { pieces, lost, whole, problems, ready: whole && !problems.length };
}
// Tira de fixações, histórico e mala o que não existe mais.
export function mend<T extends Wardrobe>(data: T): T {
  const ids = new Set(data.items.map((x) => x.id));
  let trip = data.trip;
  for (const id of trip?.days.flatMap((d) => d.ids).concat(trip.packed) ?? [])
    if (!ids.has(id)) trip = without(trip, id);
  return {
    ...data,
    trip,
    ctx: { ...data.ctx, locks: tidy(data.items, data.ctx.locks) },
    history: keep(data.history, data.items),
  };
}
// Inclui a peça ou troca a que tem o mesmo ID, no mesmo lugar da lista.
export const putPiece = (data: Wardrobe, piece: Item) =>
  mend({
    ...data,
    items: data.items.some((x) => x.id === piece.id)
      ? data.items.map((x) => (x.id === piece.id ? piece : x))
      : [piece, ...data.items],
  });
export const dropPiece = (data: Wardrobe, id: string) =>
  mend({ ...data, items: data.items.filter((x) => x.id !== id) });
// Looks da mala que vão para a agenda. Um dia que perdeu peça fica de fora.
export function tripPlans({ trip, items, history }: Wardrobe) {
  const days = trip?.days ?? [],
    plans = days
      .filter((d) => outfit(d.ids, items, "").whole)
      .map((d): RecordLook => ({ action: "plan", date: d.date, ids: d.ids }));
  const same = (a: RecordLook, b: RecordLook) =>
    a.action === "plan" && a.date === b.date && key(a.ids) === key(b.ids);
  return {
    history: [
      ...[...plans].reverse(),
      ...history.filter((r) => !plans.some((p) => same(r, p))),
    ],
    planned: plans.length,
    skipped: days.length - plans.length,
  };
}
