import type { Storage } from "./store.ts";

// Chave do Gemini, só neste aparelho. Fica fora dos dados do app, então não
// entra no backup.
const place = "veste-gemini";
export const createSecret = (storage: Storage) => ({
  read: async () => (await storage.getItem(place).catch(() => null)) ?? "",
  keep: (key: string) => storage.setItem(place, key),
  forget: async () => {
    await storage.removeItem(place);
  },
});
