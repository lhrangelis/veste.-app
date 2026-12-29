import { dateText, toDate } from "./dates.ts";
import type { RecordLook } from "./looks.ts";

export const weekdays = ["D", "S", "T", "Q", "Q", "S", "S"];
export const months = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];
// Semanas de domingo a sábado. Fora do mês, null.
export function monthGrid(year: number, month: number) {
  const before = new Date(year, month, 1).getDay(),
    total = new Date(year, month + 1, 0).getDate();
  const cells = Array.from(
    { length: Math.ceil((before + total) / 7) * 7 },
    (_, i) => {
      const n = i - before + 1;
      return n >= 1 && n <= total ? dateText(new Date(year, month, n)) : null;
    },
  );
  return Array.from({ length: cells.length / 7 }, (_, i) =>
    cells.slice(i * 7, i * 7 + 7),
  );
}
export function marks(history: RecordLook[]) {
  const map = new Map<string, { plan: number; use: number }>();
  for (const r of history)
    if (r.action === "plan" || r.action === "use") {
      const day = map.get(r.date) ?? { plan: 0, use: 0 };
      day[r.action]++;
      map.set(r.date, day);
    }
  return map;
}
// Agendados depois do dia, do mais próximo ao mais distante.
export const upcoming = (history: RecordLook[], day: string) => {
  const time = (text: string) => toDate(text)?.getTime() ?? 0;
  return history
    .filter((r) => r.action === "plan" && time(r.date) > time(day))
    .sort((a, b) => time(a.date) - time(b.date));
};
