import test from "node:test";
import assert from "node:assert/strict";
import { briefly, count, placed, some } from "../src/domain/text.ts";

test("contagens concordam em zero, um e mais", () => {
  assert.deepEqual([0, 1, 2].map(count), ["0 peças", "1 peça", "2 peças"]);
  assert.equal(
    some(1, "peça cadastrada", "peças cadastradas"),
    "1 peça cadastrada",
  );
  assert.equal(placed(0, 1), "Única sugestão");
  assert.equal(placed(1, 5), "2 de 5 sugestões");
});
test("aviso longo fica mais tempo que o curto", () => {
  assert.ok(briefly("Peça salva.") >= 4000);
  assert.ok(briefly("a".repeat(80)) > briefly("Peça salva."));
});
test("um aviso com Desfazer fica mais tempo", () => {
  assert.ok(briefly("Uso removido.", true) >= 9000);
  assert.equal(briefly("Uso removido.", true), 2 * briefly("Uso removido."));
});
