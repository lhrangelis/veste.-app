import { blocker, rank } from "./looks.ts";
import type { Context, Item, RecordLook } from "./looks.ts";
import { daysBetween, toDate } from "./dates.ts";

export const limit = 30;
export type Forgotten = { piece: Item; days: number; used: boolean };
// O ID nasce do instante do cadastro. Serve de início para quem nunca usou.
const created = (id: string) => {
  const n = parseInt(id, 10);
  return n > 1e12 && n < 1e14 ? new Date(n) : null;
};
// Peças disponíveis sem uso há pelo menos `limit` dias, da mais antiga para a
// mais recente.
export function forgotten(
  items: Item[],
  history: RecordLook[],
  avoid: string,
  now: Date,
): Forgotten[] {
  const last = new Map<string, number>();
  for (const r of history) {
    const date = r.action === "use" && toDate(r.date);
    if (!date) continue;
    const days = Math.max(0, daysBetween(date, now));
    for (const id of r.ids) last.set(id, Math.min(days, last.get(id) ?? days));
  }
  const blocked = blocker(avoid);
  return items
    .filter((x) => !x.status && !blocked(x))
    .flatMap((piece) => {
      const start = created(piece.id),
        days = last.get(piece.id) ?? (start ? daysBetween(start, now) : 0);
      return days >= limit ? { piece, days, used: last.has(piece.id) } : [];
    })
    .sort((a, b) => b.days - a.days);
}
// Um look por peça esquecida, começando pelos que mais combinam com o clima e
// a ocasião. Olha só as mais antigas para não travar com armário grande.
export const rescue = (
  list: Forgotten[],
  items: Item[],
  ctx: Context,
  history: RecordLook[],
  now?: Date,
) =>
  list
    .slice(0, 12)
    .flatMap((x) => {
      const [look] = rank(
        items,
        { ...ctx, locks: [x.piece.id] },
        history,
        now,
      ).looks;
      return look ? { ...x, look } : [];
    })
    .sort((a, b) => b.look.score - a.look.score);
export const since = (x: Forgotten) =>
  (x.used ? "sem uso há " : "sem uso desde o cadastro, há ") + x.days + " dias";
