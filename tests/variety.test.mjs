import test from "node:test";
import assert from "node:assert/strict";
import { combine, initial, key, rank } from "../src/domain/looks.ts";
const item = (id, category, other = {}) => ({
  id,
  name: id,
  category,
  color: "Preto",
  status: 0,
  style: 1,
  warm: category === 2 ? 2 : 1,
  formal: 0,
  rain: false,
  liked: false,
  photo: "",
  ...other,
});
const base = [
  item("camiseta", 0),
  item("camisa", 0),
  item("calça", 1),
  item("jeans", 1),
  item("tênis", 4),
];
const layers = [item("jaqueta", 2), item("casaco", 2), item("sobretudo", 2)];
const extras = [item("relógio", 5), item("boné", 5)];
const cold = { temp: 12, low: 8 };
const looks = (items, ctx = {}, history = []) =>
  rank(items, { ...initial, ...cold, ...ctx }, history).looks;
const worn = (list, category) =>
  new Set(
    list.flatMap((l) =>
      l.pieces.filter((x) => x.category === category).map((x) => x.id),
    ),
  );

test("camada e acessório variam entre as sugestões", () => {
  const list = looks([...base, ...layers, ...extras]);
  assert.equal(worn(list, 2).size, 3);
  assert.equal(worn(list, 5).size, 2);
  assert.equal(new Set(list.map((l) => key(l.ids))).size, list.length);
  assert.ok(list.every((l) => worn([l], 2).size === 1));
});
test("não troca a proteção pela variedade", () => {
  const rainy = [...base, item("capa", 2, { rain: true }), ...layers];
  assert.deepEqual([...worn(looks(rainy, { rain: 80 }), 2)], ["capa"]);
  const thin = [...base, layers[0], item("cardigã", 2, { warm: 1 })];
  assert.deepEqual([...worn(looks(thin), 2)], ["jaqueta"]);
  const casual = [
    ...base,
    item("blazer", 2, { formal: 2 }),
    item("moletom", 2),
  ];
  assert.deepEqual([...worn(looks(casual, { event: 13 }), 2)], ["blazer"]);
});
test("peça fixada aparece em todas", () => {
  const list = looks([...base, ...layers, ...extras], {
    locks: ["casaco", "boné"],
  });
  assert.equal(list.length, 4);
  assert.deepEqual([...worn(list, 2), ...worn(list, 5)], ["casaco", "boné"]);
});
test("uma base só rende um look por camada, não por acessório", () => {
  const few = [base[0], base[2], base[4]];
  assert.equal(looks([...few, ...layers]).length, 3);
  assert.equal(looks([...few, ...extras]).length, 1);
  assert.equal(looks([...few, ...layers], { temp: 23, low: 21 }).length, 1);
});
test("recusar um look não tira a base com outra camada", () => {
  const few = [base[0], base[2], base[4], ...layers];
  const [first] = looks(few);
  const rest = looks(few, {}, [{ ids: first.ids, action: "no" }]);
  assert.equal(rest.length, 2);
  assert.ok(rest.every((l) => key(l.ids) !== key(first.ids)));
});
test("favoritar uma variação mantém o lugar e o motivo", () => {
  const stock = [...base, ...layers, ...extras],
    before = looks(stock);
  before.forEach((look, i) => {
    const history = [{ ids: look.ids, action: "fav" }];
    const after = looks(stock, {}, history);
    assert.ok(
      after.some((l) => key(l.ids) === key(look.ids)),
      String(i),
    );
    const found = combine(stock, { ...initial, ...cold }, history)
      .variants(look.ids)
      .find((x) => key(x.ids) === key(look.ids));
    assert.equal(found.reason, look.reason);
  });
});
