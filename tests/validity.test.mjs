import test from "node:test";
import assert from "node:assert/strict";
import { expired, outing, savedAt } from "../src/domain/validity.ts";

const at = (d, h, m = 0) => new Date(2026, 11, d, h, m);
const night = { start: 20, end: 0, source: "Manual" };
const work = { start: 8, end: 18, source: "Open-Meteo · 30/12" };
const old = (ctx, saved, now) => expired(ctx, saved.getTime(), now);

test("clima da noite vale até a volta, já no dia seguinte", () => {
  assert.equal(old(night, at(29, 10), at(29, 23, 59)), null);
  assert.equal(old(night, at(29, 10), at(30, 0)), "29/12/2026");
  const late = { ...night, end: 2 };
  assert.equal(old(late, at(30, 1), at(30, 1, 30)), null);
  assert.equal(old(late, at(30, 1), at(30, 2)), "29/12/2026");
});
test("previsão salva na véspera vale para o dia seguinte", () => {
  assert.equal(old(work, at(29, 22), at(30, 17)), null);
  assert.equal(old(work, at(29, 22), at(30, 18)), "30/12/2026");
});
test("previsão feita no meio da saída já é a de amanhã, digitada é a de agora", () => {
  assert.equal(outing(work, at(29, 10)).from.getDate(), 30);
  assert.equal(
    outing({ ...work, source: "Manual" }, at(29, 10)).from.getDate(),
    29,
  );
  assert.equal(outing(work, at(29, 8, 40)).from.getDate(), 29);
});
test("saída e volta na mesma hora são um dia inteiro", () => {
  const all = { start: 8, end: 8, source: "Manual" };
  assert.equal(old(all, at(29, 9), at(30, 7)), null);
  assert.equal(old(all, at(29, 9), at(30, 8)), "29/12/2026");
});
test("sem clima salvo não há aviso, e a data aparece só em outro dia", () => {
  assert.equal(expired(night, 0, at(30, 10)), null);
  assert.equal(savedAt(at(29, 10, 7).getTime(), at(29, 12)), "salvo às 10:07");
  assert.equal(
    savedAt(at(29, 10, 7).getTime(), at(31, 12)),
    "salvo em 29/12 às 10:07",
  );
});
