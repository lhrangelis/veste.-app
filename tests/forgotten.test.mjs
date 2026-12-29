import test from "node:test";
import assert from "node:assert/strict";
import { initial } from "../src/domain/looks.ts";
import { forgotten, rescue, since } from "../src/domain/forgotten.ts";
import { dateText } from "../src/domain/dates.ts";
const now = new Date(2026, 11, 28, 9);
const ago = (n) => new Date(2026, 11, 28 - n, 20);
const item = (id, category, other = {}) => ({
  id,
  name: id,
  category,
  status: 0,
  color: "Preto",
  style: 0,
  warm: 1,
  formal: 0,
  rain: false,
  liked: false,
  photo: "",
  ...other,
});
const use = (n, ...ids) => ({ action: "use", date: dateText(ago(n)), ids });
const names = (items, history, avoid = "") =>
  forgotten(items, history, avoid, now).map((x) => [x.piece.id, x.days]);

test("conta a partir do uso mais recente", () => {
  const items = [item("a", 0), item("b", 0), item("c", 0)];
  const history = [use(40, "a"), use(10, "b"), use(90, "a", "b"), use(30, "c")];
  assert.deepEqual(names(items, history), [
    ["a", 40],
    ["c", 30],
  ]);
});
test("só uso conta, não favorito, agenda ou recusa", () => {
  const history = [use(40, "a")];
  for (const action of ["fav", "plan", "no"])
    history.unshift({ ...use(1, "a"), action });
  assert.deepEqual(names([item("a", 0)], history), [["a", 40]]);
});
test("peça nunca usada conta desde o cadastro", () => {
  const old = String(ago(50).getTime()),
    copy = old + "-2",
    recent = String(ago(29).getTime());
  const items = [item(old, 0), item(copy, 1), item(recent, 1), item("x", 2)];
  assert.deepEqual(names(items, []), [
    [old, 50],
    [copy, 50],
  ]);
  const [found] = forgotten(items, [], "", now);
  assert.equal(since(found), "sem uso desde o cadastro, há 50 dias");
});
test("ignora peça indisponível ou bloqueada", () => {
  const items = [item("a", 0, { status: 1 }), item("lã", 0), item("c", 0)];
  assert.deepEqual(names(items, [use(60, "a", "lã", "c")], "lã"), [["c", 60]]);
});
test("monta um look com cada esquecida e prefere a que combina com o dia", () => {
  const items = [
    item("camiseta", 0, { warm: 0 }),
    item("moletom", 0, { warm: 2 }),
    item("regata", 0, { warm: 0 }),
    item("calça", 1),
    item("tênis", 4),
  ];
  const history = [use(80, "moletom"), use(40, "regata"), use(1, "calça")];
  const list = forgotten(items, history, "", now);
  const found = rescue(list, items, { ...initial, temp: 30, low: 26 }, history);
  assert.deepEqual(
    found.map((x) => x.piece.id),
    ["regata", "moletom"],
  );
  assert.ok(found.every((x) => x.look.ids.includes(x.piece.id)));
  assert.deepEqual(rescue(list, items.slice(0, 3), initial, history), []);
});
