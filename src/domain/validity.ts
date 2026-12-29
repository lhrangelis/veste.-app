import { addDays, dateText, timeText } from "./dates.ts";
import type { Context } from "./looks.ts";

// Janela da saída para a qual o clima foi salvo. A previsão usa a próxima saída.
// Valor digitado durante a saída vale para a que já está em andamento.
export function outing(
  { start, end, source }: Pick<Context, "start" | "end" | "source">,
  saved: Date,
) {
  const hours = (end - start + 24) % 24 || 24,
    at = (day: number) => {
      const d = addDays(saved, day);
      d.setHours(start);
      return d;
    },
    until = (from: Date) => {
      const d = new Date(from);
      d.setHours(d.getHours() + hours);
      return d;
    };
  const online = source.startsWith("Open-Meteo");
  for (const day of [-1, 0, 1]) {
    const from = at(day),
      to = until(from);
    const next =
      day >= 0 &&
      (from >= saved ||
        (from.toDateString() === saved.toDateString() &&
          from.getHours() === saved.getHours()));
    if (next || (!online && from <= saved && saved < to)) return { from, to };
  }
  return { from: at(1), to: until(at(1)) };
}
// Dia para o qual o clima valia, se essa saída já passou.
export function expired(
  ctx: Pick<Context, "start" | "end" | "source">,
  saved: number,
  now: Date,
) {
  if (!(saved > 0)) return null;
  const { from, to } = outing(ctx, new Date(saved));
  return now >= to ? dateText(from) : null;
}
export function savedAt(saved: number, now: Date) {
  const d = new Date(saved);
  return (
    (dateText(d) === dateText(now)
      ? "salvo às "
      : "salvo em " + dateText(d).slice(0, 5) + " às ") + timeText(d)
  );
}
