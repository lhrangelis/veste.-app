import type { Item } from "../domain/looks.ts";
import type { Storage } from "./store.ts";

const key = "veste-foto";
// Depois disso, reabrir a peça só confundiria.
export const fresh = 60 * 60 * 1000;
// O Android pode fechar o app enquanto a câmera está aberta. Se só a tela foi
// encerrada, a foto chega na abertura seguinte. Se foi o app inteiro, ela se
// perde. Nos dois casos, a pessoa volta para a peça certa. Guarda a peça que estava sendo fotografada, com o
// que já foi mudado nela. A foto anterior fica onde está.
export function createShot(storage: Storage) {
  return {
    async keep(piece: Item, now: number) {
      await storage.setItem(
        key,
        JSON.stringify({ at: now, piece: { ...piece, photo: "" } }),
      );
    },
    // Lê uma vez só. Sem nada guardado, ou ilegível, a foto é de peça nova.
    async take(items: Item[], now: number): Promise<Item | null> {
      const raw = await storage.getItem(key).catch(() => null);
      if (!raw) return null;
      await storage.removeItem(key).catch(() => {});
      try {
        const { at, piece }: { at: number; piece: Item } = JSON.parse(raw);
        if (!(now - at < fresh)) return null;
        const photo = items.find((x) => x.id === piece.id)?.photo ?? "";
        return { ...piece, photo };
      } catch {
        return null;
      }
    },
    async forget() {
      await storage.removeItem(key);
    },
  };
}
