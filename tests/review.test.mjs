import test from "node:test";
import assert from "node:assert/strict";
import { toReview, settle } from "../src/domain/review.ts";
import { initial, rank } from "../src/domain/looks.ts";
import { clean } from "../src/state/store.ts";
import { pack, unpack } from "../src/state/backup.ts";

const item = (name, category, other = {}) => ({
  id: name,
  name,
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
const items = [
  item("Camiseta", 0),
  item("Camisa social", 0),
  item("Calça", 1),
  item("Suéter", 2),
  item("Tênis", 4),
];
const short = (list) => list.map((x) => [x.piece.id, x.warm, x.formal]);

test("aponta só o que o nome contradiz", () => {
  assert.deepEqual(short(toReview(items)), [
    ["Camiseta", 0, undefined],
    ["Camisa social", undefined, 2],
    ["Suéter", 2, 1],
  ]);
});
test("respeita valores que a pessoa já escolheu", () => {
  const mine = [
    item("Camiseta", 0, { warm: 2 }),
    item("Suéter", 2, { warm: 0 }),
    item("Camisa social", 0, { formal: 1 }),
    item("Regata", 0, { reviewed: true }),
  ];
  // No suéter, só a formalidade ainda tem o valor antigo.
  assert.deepEqual(short(toReview(mine)), [["Suéter", undefined, 1]]);
  const [, sweater] = settle(mine, toReview(mine), ["Suéter"]);
  assert.deepEqual([sweater.warm, sweater.formal], [0, 1]);
});
test("ajusta as marcadas, mantém as outras e não pergunta de novo", () => {
  const shown = toReview(items).slice(0, 2),
    next = settle(items, shown, ["Camiseta"]);
  assert.deepEqual(next[0], { ...items[0], warm: 0, reviewed: true });
  assert.deepEqual(next[1], { ...items[1], reviewed: true });
  assert.deepEqual(next.slice(2), items.slice(2));
  assert.deepEqual(short(toReview(next)), [["Suéter", 2, 1]]);
});
test("o ajuste muda a sugestão", () => {
  const stock = [
      item("Camisa", 0),
      item("Regata", 0),
      item("Calça", 1),
      item("Tênis", 4),
    ],
    ctx = { ...initial, event: 1, temp: 21, low: 20, high: 22 },
    all = toReview(stock),
    fixed = settle(
      stock,
      all,
      all.map((x) => x.piece.id),
    );
  const score = (list) => {
    const [a, b] = rank(list, ctx, []).looks;
    return a.score - b.score;
  };
  assert.equal(rank(fixed, ctx, []).looks[0].ids[0], "Camisa");
  assert.ok(score(fixed) > score(stock));
});
test("o backup guarda a conferência e recusa valor inválido", () => {
  const data = {
    ...clean,
    name: "Ravi",
    items: settle(items, toReview(items), []),
  };
  const back = (d) => unpack(pack(d, new Date())).data;
  assert.deepEqual(back(data).items, data.items);
  assert.deepEqual(back({ ...data, items }).items, items);
  assert.throws(() =>
    back({ ...data, items: [{ ...items[0], reviewed: "sim" }] }),
  );
});
