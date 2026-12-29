import test from "node:test";
import assert from "node:assert/strict";
import { feelToday, initial, rank } from "../src/domain/looks.ts";
const item = (id, category, warm = 1, other = {}) => ({
  id,
  name: id,
  category,
  status: 0,
  color: "Preto",
  style: 0,
  warm,
  formal: 0,
  rain: false,
  liked: false,
  photo: "",
  ...other,
});
const stock = [
  item("regata", 0, 0),
  item("camiseta", 0, 1, { style: 1 }),
  item("moletom", 0, 2),
  item("bermuda", 1, 0),
  item("calça", 1, 1, { style: 1 }),
  item("tênis", 4),
  item("jaqueta", 2, 2),
];
const mild = { temp: 22, low: 20, high: 23, style: 1 };
const best = (feel, other = {}, items = stock) =>
  rank(items, { ...initial, ...mild, ...other, feel }, []).looks[0];

test("frio traz camada e calor traz peças leves", () => {
  assert.deepEqual(best(0).ids, ["camiseta", "calça", "tênis"]);
  assert.ok(best(-1).ids.includes("jaqueta"));
  assert.match(best(-1).reason, /com frio\. Leve jaqueta\./);
  assert.deepEqual(best(1).ids, ["regata", "bermuda", "tênis"]);
  assert.match(best(1).reason, /com calor/);
});
test("frio traz camada até em dia quente, como no ar-condicionado", () => {
  const day = { temp: 31, low: 27, high: 33 };
  assert.ok(!best(0, day).ids.includes("jaqueta"));
  assert.ok(best(-1, day).ids.includes("jaqueta"));
});
test("calor não dispensa a camada em frio de verdade", () => {
  assert.ok(best(1, { temp: 10, low: 6, high: 12 }).ids.includes("jaqueta"));
  assert.ok(!best(1, { temp: 20, low: 17 }).ids.includes("jaqueta"));
});
test("avisa quando não há camada para quem está com frio", () => {
  const look = best(-1, {}, stock.slice(0, -1));
  assert.match(look.reason, /Falta uma camada/);
});
test("a sensação vale só no dia em que foi informada", () => {
  const ctx = { ...initial, feel: -1, feelDay: "28/12/2026" };
  assert.equal(feelToday(ctx, "28/12/2026"), -1);
  assert.equal(feelToday(ctx, "29/12/2026"), 0);
  assert.equal(feelToday(initial, "28/12/2026"), 0);
});
