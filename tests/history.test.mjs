import test from "node:test";
import assert from "node:assert/strict";
import { keep, usedIds } from "../src/domain/history.ts";
import { outfit } from "../src/domain/wardrobe.ts";
import { marks } from "../src/domain/calendar.ts";
import { forgotten } from "../src/domain/forgotten.ts";
import { initial, rank } from "../src/domain/looks.ts";
import { planFor } from "../src/domain/plan.ts";
import { createStore, clean } from "../src/state/store.ts";
import { pack, unpack } from "../src/state/backup.ts";
const item = (id, category) => ({
  id,
  name: id,
  category,
  color: "Preto",
  status: 0,
  style: 1,
  warm: 1,
  formal: 0,
  rain: false,
  liked: false,
  photo: "",
});
const items = [item("calça", 1), item("tênis", 4)];
const ids = ["camisa", "calça", "tênis"];
const day = "28/12/2026";
const gone = (record, items) => outfit(record.ids, items, "").lost;
const record = (action, list = ids) => ({ ids: list, action, date: day });
const history = [
  record("use"),
  record("fav"),
  record("plan"),
  record("no"),
  record("fav", ["calça", "tênis"]),
];

test("excluir uma peça mantém os usos e tira o que não dá mais para vestir", () => {
  const left = keep(history, items);
  assert.deepEqual(left, [history[0], history[4]]);
  assert.equal(marks(left).get(day).use, 1);
  assert.equal(gone(left[0], items), 1);
  assert.equal(gone(left[1], items), 0);
  assert.equal(gone(left[0], []), 3);
});
test("o resto do app ignora a peça que saiu", () => {
  const left = keep(history, items);
  assert.deepEqual(usedIds(left, items), ["calça", "tênis"]);
  assert.equal(planFor(day, items, left, ""), null);
  assert.deepEqual(forgotten(items, left, "", new Date(2026, 11, 29)), []);
  const stock = [...items, item("blusa", 0)];
  assert.equal(rank(stock, initial, left).looks.length, 1);
});
test("o backup leva os usos de peças excluídas", () => {
  const data = { ...clean, name: "Ravi", items, history: keep(history, items) };
  const back = unpack(pack(data, new Date())).data;
  assert.deepEqual(back.history, data.history);
});
test("restaurar não confunde a peça excluída com um ID novo", async () => {
  const map = new Map(),
    store = createStore({
      getItem: async (k) => map.get(k) ?? null,
      setItem: async (k, v) => void map.set(k, v),
      removeItem: async (k) => void map.delete(k),
    });
  const old = { ...clean, name: "Antigo", items: [item("a", 0)] };
  await store.save(old, old.items[0]);
  const next = {
    ...clean,
    name: "Novo",
    items: [item("a", 0)],
    history: [record("use", ["a", "a-2"])],
  };
  const data = await store.restore(next);
  assert.equal(data.items[0].id, "a-3");
  assert.deepEqual(data.history[0].ids, ["a-3", "a-2"]);
  assert.equal(gone(data.history[0], data.items), 1);
});
