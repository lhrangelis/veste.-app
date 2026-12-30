import { traits } from "./rules.ts";
import type { Item } from "./looks.ts";

// Até a 0.1.1 toda peça era salva como "Médio" e "Casual". Aqui entram as que
// ainda têm esses valores e cujo nome sugere outro.
export type Doubt = { piece: Item; warm?: number; formal?: number };
// Peças por vez na tela, para não montar todas as fotos de um armário grande.
export const batch = 20;
export const toReview = (items: Item[]): Doubt[] =>
  items.flatMap((piece) => {
    if (piece.reviewed) return [];
    const { warm, formal } = traits(piece.name, piece.category),
      doubt: Doubt = { piece };
    if (piece.warm === 1 && warm !== 1) doubt.warm = warm;
    if (piece.formal === 0 && formal !== 0) doubt.formal = formal;
    return "warm" in doubt || "formal" in doubt ? doubt : [];
  });
// Muda só as escolhidas. As outras mostradas ficam como estão e não voltam.
export function settle(items: Item[], shown: Doubt[], chosen: string[]) {
  const map = new Map(shown.map((x) => [x.piece.id, x]));
  return items.map((x): Item => {
    const doubt = map.get(x.id);
    if (!doubt) return x;
    return {
      ...x,
      ...(chosen.includes(x.id)
        ? { warm: doubt.warm ?? x.warm, formal: doubt.formal ?? x.formal }
        : {}),
      reviewed: true,
    };
  });
}
