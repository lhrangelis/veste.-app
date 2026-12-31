import { statuses, type Item, type RecordLook } from "./looks.ts";
import { finder } from "./search.ts";
import { usage } from "./stats.ts";

// O que o Guarda-roupa mostra e em que ordem. Zero é sempre o padrão.
export const shows = ["Todas", ...statuses, "Favoritas"];
export const orders = ["Recentes", "Nome", "Mais usadas", "Menos usadas"];
export type Shelf = {
  search: string;
  // Categoria mais um. Zero mostra todas.
  category: number;
  show: number;
  order: number;
};
export const open: Shelf = { search: "", category: 0, show: 0, order: 0 };
export function arrange(
  items: Item[],
  history: RecordLook[],
  { search, category, show, order }: Shelf,
  now: Date,
) {
  const matches = finder(search),
    // Sem a ordem por uso, a contagem não aparece.
    uses =
      order < 2
        ? null
        : new Map(
            usage(items, history, now, 0).used.map((x) => [x.piece.id, x.uses]),
          );
  const times = (x: Item) => uses?.get(x.id) ?? 0;
  const list = items.filter(
    (x) =>
      (!category || x.category === category - 1) &&
      (!show ||
        (show === shows.length - 1 ? x.liked : x.status === show - 1)) &&
      matches(x),
  );
  // As peças novas entram no começo da lista. Em caso de empate, fica assim.
  if (order === 1) list.sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  if (order === 2) list.sort((a, b) => times(b) - times(a));
  if (order === 3) list.sort((a, b) => times(a) - times(b));
  return { list, uses };
}
