// Datas salvas como DD/MM/AAAA, sempre no horário local do aparelho.
export const dateText = (d: Date) =>
  [d.getDate(), d.getMonth() + 1, d.getFullYear()]
    .map((n) => String(n).padStart(2, "0"))
    .join("/");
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
