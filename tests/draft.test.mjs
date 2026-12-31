import test from "node:test";
import assert from "node:assert/strict";
import { changed, typedWeather } from "../src/domain/draft.ts";
import { initial } from "../src/domain/looks.ts";

const ctx = {
  ...initial,
  city: "Curitiba • Paraná",
  source: "Open-Meteo · 30/12",
};

test("sem mudança, sair não pergunta nada", () => {
  assert.ok(!changed(ctx, ctx, typedWeather(ctx)));
  assert.ok(!changed(ctx, { ...ctx }));
  // Digitou e voltou ao valor anterior.
  assert.ok(!changed(ctx, { ...ctx, source: "Manual" }, typedWeather(ctx)));
});
test("ocasião, preferências, clima digitado e previsão nova contam", () => {
  assert.ok(changed(ctx, { ...ctx, event: 5 }));
  assert.ok(changed(ctx, { ...ctx, avoid: "lã" }));
  assert.ok(changed(ctx, { ...ctx, locks: ["a"] }));
  const nums = typedWeather(ctx).with(2, "30");
  assert.ok(changed(ctx, { ...ctx, source: "Manual" }, nums));
  assert.ok(changed(ctx, { ...ctx, source: "Open-Meteo · 31/12" }));
});
