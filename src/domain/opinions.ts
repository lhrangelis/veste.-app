import { daysBetween, toDate } from "./dates.ts";
import { key, type Item, type RecordLook } from "./looks.ts";

// Motivos de uma recusa. O valor fica gravado no histórico.
export const whys = ["hot", "cold", "match", "piece"] as const;
export type Why = (typeof whys)[number];
export const labels: Record<Why, string> = {
  hot: "Muito quente",
  cold: "Pouco quente",
  match: "Não combinam",
  piece: "Não gosto de uma peça",
};
// Duas peças que definem o visual: cima e baixo, ou peça única e calçado.
export function core(pieces: Pick<Item, "id" | "category">[]) {
  const of = (list: number[]) =>
    pieces.filter((x) => list.includes(x.category)).map((x) => x.id);
  const base = of([0, 1]);
  return key(base.length === 2 ? base : of([3, 4]));
}
// Dias em que "Muito quente" e "Pouco quente" ajustam a temperatura. Depois a
// estação já é outra.
export const season = 30;
// O que as recusas com motivo ensinam. "Limpar recusas" desfaz tudo.
export function learn(history: RecordLook[], items: Item[], now?: Date) {
  const no = history.filter((r) => r.action === "no" && r.why),
    recent = no
      .filter((r) => {
        const date = now && toDate(r.date);
        return !date || daysBetween(date, now) < season;
      })
      .slice(0, 10),
    count = (why: Why) => recent.filter((r) => r.why === why).length;
  const disliked = new Map<string, number>(),
    clashes = new Set<string>();
  for (const r of no) {
    if (r.why === "piece" && r.piece)
      disliked.set(r.piece, Math.min(8, (disliked.get(r.piece) ?? 0) + 4));
    if (r.why === "match")
      clashes.add(core(items.filter((x) => r.ids.includes(x.id))));
  }
  return {
    // Graus somados à sensação: positivo pede roupa mais leve.
    shift: Math.max(-6, Math.min(6, (count("hot") - count("cold")) * 2)),
    disliked,
    clashes,
  };
}
