import { categories, type Item } from "./looks.ts";

// Ordem das peças no look: base, camada, calçado e acessório.
const order = [0, 1, 3, 2, 4, 5];
export const optional = [2, 5];
// Peça única ocupa o lugar da parte de cima e da parte de baixo.
const clash = (a: number, b: number) =>
  a === b || (a === 3 && b < 2) || (b === 3 && a < 2);
// Troca a peça da mesma categoria ou inclui uma nova.
export function include(pieces: Item[], piece: Item) {
  return [
    ...pieces.filter((x) => !clash(x.category, piece.category)),
    piece,
  ].sort((a, b) => order.indexOf(a.category) - order.indexOf(b.category));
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
  return [
    ...locks.filter((other) => {
      const x = items.find((x) => x.id === other);
      return x && other !== id && !clash(x.category, piece.category);
    }),
    id,
  ];
}
// Mantém só fixações possíveis depois de editar, excluir ou mandar lavar.
export const tidy = (items: Item[], locks: string[]) =>
  locks.reduce<string[]>((list, id) => pin(items, list, id), []);
// As primeiras peças da lista, sem deixar de fora as escolhidas.
export const few = (pieces: Item[], chosen: string[], size: number) =>
  pieces.filter((x, i) => i < size || chosen.includes(x.id));
