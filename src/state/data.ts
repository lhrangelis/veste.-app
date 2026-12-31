import storage from "./storage";
import { createSecret } from "./secret";
import { createShot } from "./shot";
import { createStore } from "./store";
export { clean, type Data } from "./store";
export const { read, save, restore } = createStore(storage);
export const shot = createShot(storage);
export const secret = createSecret(storage);
