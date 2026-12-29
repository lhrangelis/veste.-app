import test from "node:test";
import assert from "node:assert/strict";
import { costs, usage } from "../src/domain/stats.ts";
import { price, reais, typed } from "../src/domain/number.ts";
import { clean } from "../src/state/store.ts";
import { pack, unpack } from "../src/state/backup.ts";
const item = (id, other = {}) => ({
  id,
  name: id,
  category: 0,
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
const items = [
  item("a", { price: 100 }),
  item("b", { price: 90 }),
  item("c", { price: 50 }),
  item("d"),
];
const use = (date, ...ids) => ({ action: "use", date, ids });
const history = [
  use("29/12/2026", "a", "b"),
  use("20/12/2026", "a", "saiu"),
  use("01/11/2026", "b"),
  use("01/01/2026", "d"),
  { ...use("28/12/2026", "c"), action: "plan" },
  { ...use("28/12/2026", "c"), action: "fav" },
];
const now = new Date(2026, 11, 29);
const names = (list) => list.map((x) => (x.piece ?? x).id).join("");

test("conta usos por período, sem planos, favoritos ou peças excluídas", () => {
  const month = usage(items, history, now, 30);
  assert.equal(names(month.used), "ab");
  assert.deepEqual(
    [month.looks, month.share, names(month.idle)],
    [2, 50, "cd"],
  );
  assert.equal(names(usage(items, history, now, 90).used), "ab");
  assert.equal(usage(items, history, now, 90).looks, 3);
  assert.equal(names(usage(items, history, now, 0).idle), "c");
  assert.equal(usage([], history, now, 0).share, 0);
});
test("custo por uso começa pela peça que mais compensou", () => {
  const { total, idle, list } = costs(items, history, now);
  assert.deepEqual([total, idle], [240, 50]);
  assert.deepEqual(
    list.map((x) => [x.piece.id, x.each]),
    [
      ["b", 45],
      ["a", 50],
    ],
  );
});
test("lê e escreve preço em reais", () => {
  for (const [text, value] of [
    ["129,90", 129.9],
    ["129.90", 129.9],
    ["R$ 1.299,90", 1299.9],
    ["1.299", 1299],
    ["80", 80],
    ["  ", undefined],
    ["caro", NaN],
    ["-5", NaN],
    ["1,2,3", NaN],
  ])
    assert.equal(price(text), value, text);
  assert.equal(reais(1234567.5), "R$ 1.234.567,50");
  assert.equal(reais(0.5), "R$ 0,50");
  assert.equal(price(reais(1299.9)), 1299.9);
  assert.equal(typed(1299.9), "1299,90");
  assert.equal(price(typed(1299.9)), 1299.9);
  assert.equal(typed(undefined), "");
});
test("o preço passa pelo backup e é validado", () => {
  const data = { ...clean, name: "Ravi", items };
  assert.equal(unpack(pack(data, now)).data.items[0].price, 100);
  for (const bad of [-1, "10", null])
    assert.throws(
      () => unpack(pack({ ...data, items: [item("a", { price: bad })] }, now)),
      /danificado/,
    );
});
