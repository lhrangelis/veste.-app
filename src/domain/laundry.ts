import { tidy } from "./adjust.ts";
import type { Context, Item } from "./looks.ts";

export const clean = 0,
  dirty = 1;
// Peças junto ao corpo costumam ir para lavar a cada uso. As outras ficam a
// critério da pessoa.
export const usuallyWashed = (pieces: Item[]) =>
  pieces.filter((x) => x.category === 0 || x.category === 3).map((x) => x.id);
// Só troca entre "Disponível" e "Para lavar". Emprestada e indisponível ficam
// como estão, e uma peça na lavanderia deixa de estar fixada.
export function wash(
  data: { items: Item[]; ctx: Context },
  ids: string[],
  to: typeof clean | typeof dirty,
) {
  const from = to === dirty ? clean : dirty;
  const items = data.items.map((x) =>
    ids.includes(x.id) && x.status === from ? { ...x, status: to } : x,
  );
  return {
    items,
    ctx: { ...data.ctx, locks: tidy(items, data.ctx.locks) },
  };
}
