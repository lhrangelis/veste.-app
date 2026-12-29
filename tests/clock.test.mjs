import test from "node:test";
import assert from "node:assert/strict";
import { rollDay, timeText } from "../src/domain/dates.ts";

test("hora usa o relógio do aparelho, com dois dígitos", () => {
  assert.equal(timeText(new Date(2026, 11, 29, 8, 5)), "08:05");
  assert.equal(timeText(new Date(2026, 11, 29, 23, 59)), "23:59");
});
test("virada do dia avança só a seleção que ficou para trás", () => {
  const roll = (chosen, before = "29/12/2026", now = "02/01/2027") =>
    rollDay(chosen, before, now);
  assert.equal(roll("29/12/2026"), "02/01/2027");
  assert.equal(roll("30/12/2026"), "02/01/2027");
  assert.equal(roll("05/01/2027"), "05/01/2027");
  assert.equal(roll("10/12/2026"), "10/12/2026");
  assert.equal(roll("29/12/2026", "29/12/2026", "29/12/2026"), "29/12/2026");
});
