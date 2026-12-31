import { categories, type Item } from "./looks.ts";
import { kindOf } from "./rules.ts";

// Ordem das peças no look: base, camada, calçado e acessório.
const order = [0, 1, 3, 2, 4, 5];
export const optional = [2, 5];
// Acessórios em um look.
export const maxExtras = 3;
// Peça única ocupa o lugar da parte de cima e da parte de baixo. Acessórios só
// disputam lugar com outro do mesmo tipo.
function clash(
  { category: a, name }: Item,
  { category: b, name: other }: Item,
) {
  if (a === 5 && b === 5) {
    const kind = kindOf(name);
    return kind >= 0 && kind === kindOf(other);
  }
  return a === b || (a === 3 && b < 2) || (b === 3 && a < 2);
}
// Abre lugar para mais uma. Com o limite de acessórios, sai o último.
function room(pieces: Item[], piece: Item) {
  const rest = pieces.filter((x) => x.id !== piece.id && !clash(x, piece));
  if (piece.category !== 5) return rest;
  const extras = rest.filter((x) => x.category === 5).slice(0, maxExtras - 1);
  return rest.filter((x) => x.category !== 5 || extras.includes(x));
}
// Troca a peça da mesma categoria ou inclui uma nova.
export function include(pieces: Item[], piece: Item) {
  return [...room(pieces, piece), piece].sort(
    (a, b) => order.indexOf(a.category) - order.indexOf(b.category),
  );
}
// Só camada e acessório podem sair. Sem as outras peças não há look.
export const exclude = (pieces: Item[], id: string) =>
  pieces.filter((x) => x.id !== id || !optional.includes(x.category));
// Categorias mostradas no ajuste, inclusive as opcionais que faltam.
export const slots = (pieces: Item[]) =>
  order.filter(
    (i) =>
      i < categories.length &&
      (optional.includes(i) || pieces.some((x) => x.category === i)),
  );
// Fixar uma peça solta as que não cabem no mesmo look.
export function pin(items: Item[], locks: string[], id: string) {
  const piece = items.find((x) => x.id === id);
  if (!piece || piece.status) return locks.filter((x) => x !== id);
  const others = locks.flatMap((id) => items.find((x) => x.id === id) ?? []);
  return [...room(others, piece).map((x) => x.id), id];
}
// Mantém só fixações possíveis depois de editar, excluir ou mandar lavar.
export const tidy = (items: Item[], locks: string[]) =>
  locks.reduce<string[]>((list, id) => pin(items, list, id), []);
// As primeiras peças da lista, sem deixar de fora as escolhidas.
export const few = (pieces: Item[], chosen: string[], size: number) =>
  pieces.filter((x, i) => i < size || chosen.includes(x.id));
