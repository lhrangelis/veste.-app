import { daysBetween, toDate } from "./dates.ts";
import type { Item, RecordLook } from "./looks.ts";

// Dias em que uma peça usada, ou já reservada na agenda, dá a vez às outras.
export const pause = 4;
// Quanto pesa repetir no mesmo dia, por categoria. Junto ao corpo pesa mais.
// Calçado, camada e acessório se repetem sem problema.
const weight = [6, 3, 1, 6, 1, 0.5];
export type Rest = { days: number; date: string; planned: boolean };
// Uso mais recente ou reserva mais próxima de cada peça, dentro da pausa.
export function resting(history: RecordLook[], now?: Date) {
  const map = new Map<string, Rest>();
  if (!now) return map;
  for (const r of history) {
    if (r.action !== "use" && r.action !== "plan") continue;
    const date = toDate(r.date);
    if (!date) continue;
    const planned = r.action === "plan",
      days = planned ? daysBetween(now, date) : daysBetween(date, now);
    // O look de hoje ainda não usado não reserva as próprias peças.
    if (days < (planned ? 1 : 0) || days >= pause) continue;
    for (const id of r.ids) {
      const old = map.get(id);
      if (!old || days < old.days) map.set(id, { days, date: r.date, planned });
    }
  }
  return map;
}
export const tired = (x: Item, rest: Rest | undefined) =>
  rest ? (weight[x.category] * (pause - rest.days)) / pause : 0;
// Explica a repetição que restou no look. Só vale a pena falar das roupas.
export const repeated = (pieces: Item[], map: Map<string, Rest>) =>
  pieces
    .filter((x) => [0, 1, 3].includes(x.category))
    .flatMap((x) => {
      const rest = map.get(x.id);
      if (!rest) return [];
      return rest.planned
        ? x.name + " está no look de " + rest.date.slice(0, 5) + "."
        : x.name +
            ": último uso " +
            (rest.days === 0
              ? "hoje."
              : rest.days === 1
                ? "ontem."
                : "há " + rest.days + " dias.");
    })
    .join(" ");
