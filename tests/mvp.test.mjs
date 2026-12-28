import test from "node:test";
import assert from "node:assert/strict";
import { rank, initial, key } from "../src/domain/looks.ts";
import { interval } from "../src/backend/weather.ts";
import { recognize } from "../src/domain/vision.ts";
import model from "../assets/model.json" with { type: "json" };
const item = (id, category, other = {}) => ({
  id,
  name: id,
  category,
  color: "Preto",
  status: 0,
  warm: 1,
  formal: 0,
  style: 1,
  ...other,
});
const basic = [item("camisa", 0), item("calça", 1), item("tênis", 4)];
const looks = (items = basic, options = {}, history = []) =>
  rank(items, { ...initial, ...options }, history).looks;
test("não inventa itens para completar a base", () => {
  for (const part of basic)
    assert.equal(looks(basic.filter((p) => p !== part)).length, 0);
  assert.equal(looks().length, 1);
  assert.equal(looks([item("vestido", 3), basic[2]]).length, 1);
});
test("só inclui IDs disponíveis, inclusive com fixação", () => {
  for (const status of [1, 2, 3]) {
    const stock = [...basic, item("outro", 4, { status })];
    assert.equal(looks(stock).length, 1);
    assert.equal(looks(stock, { lock: "outro" }).length, 0);
  }
  assert.equal(looks(basic, { avoid: "TENIS" }).length, 0);
  assert.equal(looks(basic, { lock: "desconhecido" }).length, 0);
});
test("gera até cinco opções únicas e respeita a peça fixa", () => {
  const stock = [
    ...basic,
    ...Array.from({ length: 9 }, (_, i) => item(String(i), 0)),
    item("bota", 4),
  ];
  const options = looks(stock, { lock: "bota" });
  assert.equal(new Set(options.map((l) => key(l.ids))).size, 5);
  assert.ok(
    options.every(
      (l) =>
        l.ids.includes("bota") &&
        l.ids.every((id) => stock.some((it) => it.id === id)),
    ),
  );
});
test("ajusta camada por queda térmica e preferência", () => {
  const stock = [...basic, item("jaqueta", 2)];
  assert.ok(looks(stock)[0].ids.includes("jaqueta"));
  assert.ok(!looks(stock, { low: 22 })[0].ids.includes("jaqueta"));
  assert.ok(looks(stock, { low: 22, comfort: -1 })[0].ids.includes("jaqueta"));
});
test("prefere proteção para chuva, cor e formalidade", () => {
  assert.ok(
    looks([...basic, item("bota", 4, { rain: true })], {
      rain: 91,
    })[0].ids.includes("bota"),
  );
  assert.ok(
    looks([...basic, item("social", 0, { formal: 2 })], {
      event: 13,
    })[0].ids.includes("social"),
  );
  assert.ok(
    looks([...basic, item("azul", 0, { color: "azul" })], {
      color: "Azul",
    })[0].ids.includes("azul"),
  );
});
test("recusa exclui look, uso reduz repetição", () => {
  const ids = basic.map((x) => x.id);
  assert.equal(looks(basic, {}, [{ ids, action: "no" }]).length, 0);
  assert.ok(
    looks([...basic, item("bota", 4)], {}, [
      { ids, action: "use" },
    ])[0].ids.includes("bota"),
  );
});
test("usa mínima e pico de chuva do intervalo inclusive depois da meia-noite", () => {
  const time = Array.from({ length: 48 }, (_, i) =>
    new Date(Date.UTC(2026, 11, 1, i)).toISOString().slice(0, 16),
  );
  const hourly = {
    time,
    apparent_temperature: time.map((_, i) => (i === 23 ? 13 : 20)),
    precipitation_probability: time.map((_, i) => (i === 24 ? 70 : 5)),
  };
  const d = { current: { time: time[15], temperature_2m: 24 }, hourly };
  const r = interval(d, 20, 1);
  assert.equal(r.low, 13);
  assert.equal(r.rain, 70);
  assert.equal(r.temp, 20);
  assert.throws(() => interval({ ...d, current: { time: time[47] } }, 20, 1));
});
test("sem fundo distinguível solicita revisão e pesos têm dimensões corretas", () => {
  assert.equal(recognize(new Uint8Array(32 * 32 * 4), 32, 32, model), null);
  assert.deepEqual(
    model.map((x) => x.length),
    [576 * 96, 96, 96 * 10, 10],
  );
});
