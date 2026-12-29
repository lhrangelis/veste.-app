// Datas salvas como DD/MM/AAAA, sempre no horário local do aparelho.
export const dateText = (d: Date) =>
  [d.getDate(), d.getMonth() + 1, d.getFullYear()]
    .map((n) => String(n).padStart(2, "0"))
    .join("/");
// HH:MM no relógio do aparelho. toLocaleTimeString pode seguir uma tabela
// antiga de horário de verão e mostrar uma hora a mais.
export const timeText = (d: Date) =>
  [d.getHours(), d.getMinutes()]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
// Dia selecionado depois da virada: o que ficou no passado vira hoje. Um dia
// já passado, escolhido de propósito, fica como está.
export function rollDay(chosen: string, before: string, now: string) {
  const [day, last, today] = [chosen, before, now].map(toDate);
  if (!day || !last || !today) return chosen;
  return day >= last && day < today ? now : chosen;
}
// Devolve null para datas que não existem, como 31/02/2026.
export function toDate(text: string) {
  if (!/^\d\d\/\d\d\/\d{4}$/.test(text)) return null;
  const [d, m, y] = text.split("/").map(Number),
    date = new Date(y, m - 1, d);
  return date.getDate() === d &&
    date.getMonth() === m - 1 &&
    date.getFullYear() === y
    ? date
    : null;
}
// AAAA-MM-DD, para nomes de arquivo e para a previsão.
export const isoText = (d: Date) => dateText(d).split("/").reverse().join("-");
export const addDays = (d: Date, n: number) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
// Dias de calendário de `from` até `to`. Arredonda por causa do horário de verão.
export const daysBetween = (from: Date, to: Date) =>
  Math.round(
    (new Date(to.getFullYear(), to.getMonth(), to.getDate()).getTime() -
      new Date(from.getFullYear(), from.getMonth(), from.getDate()).getTime()) /
      86400000,
  );
