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
    assert.equal(looks(stock, { locks: ["outro"] }).length, 0);
  }
  assert.equal(looks(basic, { avoid: "TENIS" }).length, 0);
  assert.equal(looks(basic, { locks: ["desconhecido"] }).length, 0);
});
test("gera até cinco opções únicas e respeita a peça fixa", () => {
  const stock = [
    ...basic,
    ...Array.from({ length: 9 }, (_, i) => item(String(i), 0)),
    item("bota", 4),
  ];
  const options = looks(stock, { locks: ["bota"] });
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
    [576 * 128, 128, 128 * 11, 11],
  );
});
// Desenha uma silhueta escura em fundo branco, com 112 × 112 pontos.
function drawing(points, mirror = false, cloth = [40, 60, 120], back) {
  const size = 112;
  const rgba = new Uint8Array(size * size * 4).fill(255);
  if (back)
    for (let n = 0; n < size * size; n++)
      rgba.set(back(n % size, Math.floor(n / size)), n * 4);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const px = mirror ? size - 1 - x : x;
      let inside = false;
      points.forEach(([ax, ay], i) => {
        const [bx, by] = points.at(i - 1);
        if (ay > y !== by > y && px < ((bx - ax) * (y - ay)) / (by - ay) + ax)
          inside = !inside;
      });
      if (inside) rgba.set(cloth, (y * size + x) * 4);
    }
  return recognize(rgba, size, size, model);
}
test("reconhece calçado com o bico para os dois lados", () => {
  const shoe = [
    [6, 80],
    [8, 64],
    [40, 54],
    [62, 34],
    [72, 40],
    [92, 38],
    [102, 32],
    [106, 80],
  ];
  assert.equal(drawing(shoe).category, 4);
  assert.equal(drawing(shoe, true).category, 4);
});
const shorts = [
  [28, 22],
  [84, 22],
  [96, 82],
  [61, 86],
  [56, 48],
  [51, 86],
  [16, 82],
];
test("reconhece bermuda e calça como parte de baixo", () => {
  const pants = [
    [38, 8],
    [74, 8],
    [79, 104],
    [61, 104],
    [56, 38],
    [51, 104],
    [33, 104],
  ];
  assert.equal(drawing(shorts).name, "Bermuda");
  assert.equal(drawing(shorts).category, 1);
  assert.equal(drawing(pants).category, 1);
});
test("bermuda larga e reta, vista no teste em Android, não vira calça", () => {
  // Mesmas proporções da imagem usada no BlueStacks.
  const wide = [
    [300, 220],
    [700, 220],
    [790, 760],
    [540, 780],
    [500, 440],
    [460, 780],
    [210, 760],
  ].map((point) => point.map((v) => v * 0.112));
  const result = drawing(wide);
  assert.equal(result.name, "Bermuda");
  assert.equal(result.category, 1);
});
// Parede clara com luz inclinada: de 244 a 252 da direita para a esquerda.
const wall = (x) => [252 - x / 14, 251 - x / 14, 247 - x / 14];
test("separa peça branca de fundo claro e não oferece recorte", () => {
  const result = drawing(shorts, false, [240, 242, 247], wall);
  assert.equal(result.name, "Bermuda");
  assert.equal(result.color, "Branco");
  assert.equal(result.clean, false);
});
test("fundo claro sem peça não gera sugestão", () => {
  assert.equal(drawing([], false, [0, 0, 0], wall), null);
});
test("na dúvida, não sugere categoria nem nome", () => {
  // Forma em L, como uma calça dobrada para o lado.
  const folded = [
    [30, 8],
    [66, 8],
    [70, 56],
    [96, 58],
    [96, 100],
    [30, 100],
  ];
  const result = drawing(folded);
  assert.equal(result.category, -1);
  assert.equal(result.name, "");
  assert.equal(result.color, "Azul");
});
