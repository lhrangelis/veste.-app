import test from "node:test";
import assert from "node:assert/strict";
import { degrees } from "../src/domain/number.ts";

test("temperatura aceita vírgula, ponto e sinal, e recusa o resto", () => {
  assert.deepEqual(
    ["16", "16,6", "16.4", "-5", " 7 ", "0"].map(degrees),
    [16, 17, 16, -5, 7, 0],
  );
  for (const text of ["", "-", "1,2,3", "abc"])
    assert.ok(Number.isNaN(degrees(text)), text);
});
