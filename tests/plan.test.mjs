import test from "node:test";
import assert from "node:assert/strict";
import { dateText, daysBetween, toDate } from "../src/domain/dates.ts";
import { planFor } from "../src/domain/plan.ts";
const places = { camisa: 0, blazer: 0, calça: 1, tênis: 4 };
const item = (id, status = 0) => ({
  id,
  name: id,
  color: "Preto",
  category: places[id],
  status,
});
const items = [item("camisa"), item("calça"), item("tênis"), item("blazer")];
const day = "28/12/2026";
const record = (action, date, ...ids) => ({ action, date, ids });
const plan = record("plan", day, "camisa", "calça", "tênis");

test("lê datas reais e recusa as que não existem", () => {
  assert.equal(dateText(toDate("01/02/2026")), "01/02/2026");
  for (const bad of ["31/02/2026", "1/2/2026", "", "00/01/2026", "2026-01-01"])
    assert.equal(toDate(bad), null, bad);
});
test("conta dias de calendário, sem depender da hora", () => {
  const days = (a, b) => daysBetween(toDate(a), toDate(b));
  assert.equal(days("28/12/2026", "02/01/2027"), 5);
  assert.equal(days("28/12/2026", "27/12/2026"), -1);
  const night = new Date(2026, 11, 28, 23, 59),
    morning = new Date(2026, 11, 29, 0, 1);
  assert.equal(daysBetween(night, morning), 1);
});
test("mostra só o look agendado para o dia", () => {
  assert.equal(planFor("27/12/2026", items, [plan], ""), null);
  assert.equal(planFor(day, items, [{ ...plan, action: "fav" }], ""), null);
  const found = planFor(day, items, [plan], "");
  assert.deepEqual(
    found.pieces.map((x) => x.id),
    plan.ids,
  );
  assert.deepEqual(found.problems, []);
});
test("com dois no mesmo dia, segue a ordem de agendamento e o uso", () => {
  const later = record("plan", day, "blazer", "calça", "tênis");
  const history = [later, plan];
  assert.equal(planFor(day, items, history, "").record, plan);
  const use = record("use", day, "tênis", "calça", "camisa");
  assert.equal(planFor(day, items, [use, ...history], "").record, later);
  assert.equal(
    planFor(day, items, [{ ...use, date: "27/12/2026" }, ...history], "")
      .record,
    plan,
  );
});
test("explica o que impede o look", () => {
  const stock = [item("camisa", 1), item("calça", 2), item("tênis")];
  const reasons = (avoid) =>
    planFor(day, stock, [plan], avoid).problems.map((x) => [
      x.piece.id,
      x.reason,
    ]);
  assert.deepEqual(reasons(""), [
    ["camisa", "para lavar"],
    ["calça", "emprestada"],
  ]);
  assert.equal(reasons("tênis").length, 3);
});
test("ignora agenda com peça que não existe mais", () => {
  assert.equal(planFor(day, items.slice(1), [plan], ""), null);
  const other = record("plan", day, "blazer", "calça", "tênis");
  const found = planFor(day, items.slice(1), [other, plan], "");
  assert.equal(found.record, other);
});
