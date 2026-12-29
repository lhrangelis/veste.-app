import test from "node:test";
import assert from "node:assert/strict";
import { initial, rank } from "../src/domain/looks.ts";
import { resting } from "../src/domain/rest.ts";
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
const now = new Date(2026, 11, 29);
const stock = [
  item("azul", 0, { liked: true }),
  item("verde", 0),
  item("calça", 1),
  item("tênis", 4),
];
const record = (action, date, ids = ["azul", "calça", "tênis"]) => ({
  action,
  date,
  ids,
});
const best = (history, items = stock) =>
  rank(items, { ...initial, low: 21 }, history, now).looks[0];

test("peça de ontem dá a vez, e volta depois da pausa", () => {
  assert.equal(best([]).ids[0], "azul");
  assert.equal(best([record("use", "28/12/2026")]).ids[0], "verde");
  // Outro look com a mesma peça: não é só a combinação que descansa.
  const other = ["azul", "jeans", "tênis"];
  assert.equal(best([record("use", "28/12/2026", other)]).ids[0], "verde");
  assert.equal(best([record("use", "20/12/2026", other)]).ids[0], "azul");
});
test("peça agendada para os próximos dias fica reservada", () => {
  const other = ["azul", "jeans", "tênis"];
  assert.equal(best([record("plan", "30/12/2026", other)]).ids[0], "verde");
  assert.equal(best([record("plan", "15/01/2027", other)]).ids[0], "azul");
  assert.equal(best([record("plan", "29/12/2026", other)]).ids[0], "azul");
  assert.equal(best([record("plan", "28/12/2026", other)]).ids[0], "azul");
});
test("sem alternativa, repete e explica", () => {
  const few = stock.filter((x) => x.id !== "verde");
  assert.match(
    best([record("use", "28/12/2026", ["azul", "x"])], few).reason,
    /azul: último uso ontem\./,
  );
  const text = best([record("plan", "31/12/2026", ["calça", "x"])], few).reason;
  assert.match(text, /calça está no look de 31\/12\./);
  assert.doesNotMatch(
    best([record("use", "29/12/2026")], few).reason,
    /tênis:/,
  );
});
test("vale o uso mais próximo e data inválida não atrapalha", () => {
  const map = resting(
    [
      record("use", "27/12/2026"),
      record("plan", "30/12/2026"),
      record("fav", "29/12/2026"),
      record("use", "99/99/2026"),
    ],
    now,
  );
  assert.deepEqual(map.get("azul"), {
    days: 1,
    date: "30/12/2026",
    planned: true,
  });
  assert.equal(resting([record("use", "28/12/2026")]).size, 0);
});
