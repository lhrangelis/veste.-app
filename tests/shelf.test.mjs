import test from "node:test";
import assert from "node:assert/strict";
import { arrange, open, orders, shows } from "../src/domain/shelf.ts";

const item = (id, category, other = {}) => ({
  id,
  name: id,
  category,
  color: "Preto",
  status: 0,
  style: 0,
  warm: 1,
  formal: 0,
  rain: false,
  liked: false,
  photo: "",
  ...other,
});
const items = [
  item("Tênis", 4, { liked: true }),
  item("Óculos", 5),
  item("camisa", 0, { status: 1 }),
  item("Bota", 4, { status: 2 }),
];
const use = (...ids) => ({ action: "use", ids, date: "20/12/2026" });
const history = [use("Tênis", "camisa"), use("Tênis"), use("sumiu")];
const now = new Date(2026, 11, 30);
const see = (change) =>
  arrange(items, history, { ...open, ...change }, now).list.map((x) => x.id);

test("sem filtro, mostra tudo com as mais novas primeiro", () => {
  assert.deepEqual(
    see({}),
    items.map((x) => x.id),
  );
});
test("filtra por situação e favoritas, junto com categoria e busca", () => {
  assert.deepEqual(see({ show: shows.indexOf("Para lavar") }), ["camisa"]);
  assert.deepEqual(see({ show: shows.indexOf("Disponível") }), [
    "Tênis",
    "Óculos",
  ]);
  const liked = shows.indexOf("Favoritas");
  assert.deepEqual(see({ show: liked }), ["Tênis"]);
  assert.deepEqual(see({ show: liked, category: 1 }), []);
  assert.deepEqual(see({ category: 5, search: "bota" }), ["Bota"]);
});
test("ordena por nome com acento e por uso, sem mudar o armário", () => {
  const before = items.map((x) => x.id);
  assert.deepEqual(see({ order: orders.indexOf("Nome") }), [
    "Bota",
    "camisa",
    "Óculos",
    "Tênis",
  ]);
  assert.deepEqual(see({ order: orders.indexOf("Mais usadas") }), [
    "Tênis",
    "camisa",
    "Óculos",
    "Bota",
  ]);
  assert.deepEqual(see({ order: orders.indexOf("Menos usadas") }), [
    "Óculos",
    "Bota",
    "camisa",
    "Tênis",
  ]);
  assert.deepEqual(
    items.map((x) => x.id),
    before,
  );
});
