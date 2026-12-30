import { key, type Item, type RecordLook } from "./looks.ts";
import { outfit } from "./wardrobe.ts";

export type Plan = {
  record: RecordLook;
  pieces: Item[];
  // Peças que impedem o look, com o motivo.
  problems: { piece: Item; reason: string }[];
};
// Look agendado para o dia e ainda não usado. Com mais de um, vale o que foi
// agendado primeiro. O histórico guarda os mais novos no começo.
export function planFor(
  day: string,
  items: Item[],
  history: RecordLook[],
  avoid: string,
): Plan | null {
  const used = new Set(
    history
      .filter((r) => r.action === "use" && r.date === day)
      .map((r) => key(r.ids)),
  );
  const plans = history.filter(
    (r) => r.action === "plan" && r.date === day && !used.has(key(r.ids)),
  );
  for (const record of plans.reverse()) {
    const { pieces, whole, problems } = outfit(record.ids, items, avoid);
    if (whole) return { record, pieces, problems };
  }
  return null;
}
