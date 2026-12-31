import test from "node:test";
import assert from "node:assert/strict";
import { initial, key, rank } from "../src/domain/looks.ts";
import { core, learn, season } from "../src/domain/opinions.ts";
import { packTrip } from "../src/domain/trip.ts";
import { createStore, clean } from "../src/state/store.ts";
import { pack, unpack } from "../src/state/backup.ts";
const item = (id, category, other = {}) => ({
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
  ...other,
});
const stock = [
  item("azul", 0, { liked: true }),
  item("verde", 0),
  item("calça", 1, { liked: true }),
  item("jeans", 1),
  item("tênis", 4),
  item("bota", 4),
];
const no = (ids, why, piece) => ({
  action: "no",
  date: "29/12/2026",
  ids,
  ...(why ? { why } : {}),
  ...(piece ? { piece } : {}),
});
const looks = (history, ctx = {}, items = stock) =>
  rank(items, { ...initial, low: 21, ...ctx }, history).looks;
const first = ["azul", "calça", "tênis"];

test("sem motivo, a recusa só tira aquele look", () => {
  assert.deepEqual(looks([no(first)])[0].ids, ["azul", "calça", "bota"]);
});
test("peça de que não gosto vai para o fim, sem sumir", () => {
  const list = looks([no(first, "piece", "azul")]);
  assert.equal(list[0].ids[0], "verde");
  const only = stock.filter((x) => x.id !== "verde");
  assert.equal(looks([no(first, "piece", "azul")], {}, only)[0].ids[0], "azul");
});
test("peças que não combinam deixam de aparecer juntas na frente", () => {
  const [best] = looks([no(first, "match")]);
  assert.ok(!(best.ids.includes("azul") && best.ids.includes("calça")));
  const dress = [item("vestido", 3), item("tênis", 4)];
  assert.equal(core(dress), key(["vestido", "tênis"]));
});
test("recusa por calor ou frio muda a temperatura considerada", () => {
  const shift = (...list) =>
    learn(
      list.map((why, i) => no([String(i)], why)),
      stock,
    ).shift;
  assert.equal(shift("hot"), 2);
  assert.equal(shift("cold", "cold"), -4);
  assert.equal(shift("hot", "cold"), 0);
  assert.equal(shift(...Array(9).fill("hot")), 6);
  const items = [...stock, item("jaqueta", 2)];
  const has = (history) =>
    looks(history, { low: 20 }, items)[0].ids.includes("jaqueta");
  assert.ok(!has([]));
  assert.ok(has([no(["x"], "cold")]));
  assert.match(
    looks([no(["x"], "cold")], { low: 20 }, items)[0].reason,
    /você achou looks pouco quentes/,
  );
});
test("recusa por calor ou frio perde a validade em um mês", () => {
  const hot = [1, 2, 3].map((i) => no([String(i)], "hot")),
    after = (days) => new Date(2026, 11, 29 + days);
  assert.equal(learn(hot, stock, after(0)).shift, 6);
  assert.equal(learn(hot, stock, after(season - 1)).shift, 6);
  assert.equal(learn(hot, stock, after(season)).shift, 0);
  // Relógio atrasado depois da recusa.
  assert.equal(learn(hot, stock, after(-2)).shift, 6);
  // O gosto não depende da estação.
  const taste = [no(first, "match"), no(first, "piece", "azul")];
  const later = learn(taste, stock, after(200));
  assert.equal(later.clashes.size, 1);
  assert.equal(later.disliked.get("azul"), 4);
});
test("recusas do verão não tiram a jaqueta no inverno, nem na mala", () => {
  const items = [...stock, item("jaqueta", 2)],
    hot = [1, 2, 3].map((i) => no([String(i)], "hot")),
    cold = { ...initial, temp: 16, low: 14, high: 17 };
  const has = (now) =>
    rank(items, cold, hot, now).looks[0].ids.includes("jaqueta");
  assert.ok(!has(new Date(2026, 11, 30)));
  assert.ok(has(new Date(2027, 6, 10)));
  const day = { date: "11/07/2027", event: 0, low: 14, high: 17, rain: 0 };
  const bag = packTrip(items, cold, hot, [day], new Date(2027, 6, 10));
  assert.ok(bag.days[0].ids.includes("jaqueta"));
});
test("o motivo passa pelo backup e pela restauração", async () => {
  const map = new Map(),
    store = createStore({
      getItem: async (k) => map.get(k) ?? null,
      setItem: async (k, v) => void map.set(k, v),
      removeItem: async (k) => void map.delete(k),
    });
  const data = {
    ...clean,
    name: "Ravi",
    items: stock,
    history: [no(first, "piece", "azul"), no(["verde", "calça"], "hot")],
  };
  const back = unpack(pack(data, new Date())).data;
  assert.deepEqual(back.history, data.history);
  await store.save(data, stock[0]);
  const { history } = await store.restore(back);
  assert.equal(history[0].piece, "azul-2");
  assert.equal(history[0].ids[0], "azul-2");
  data.history = [{ ...no(first), why: "outro" }];
  assert.throws(() => unpack(pack(data, new Date())), /danificado/);
});
