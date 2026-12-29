import test from "node:test";
import assert from "node:assert/strict";
import { dark, isDark, light, modes } from "../src/domain/palette.ts";
import { marks, monthGrid, upcoming } from "../src/domain/calendar.ts";
import { clean } from "../src/state/store.ts";
import { pack, unpack } from "../src/state/backup.ts";

const level = (hex) =>
  [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) => {
  const [low, high] = [level(a), level(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
};
for (const [name, c] of Object.entries({ claro: light, escuro: dark }))
  test("tema " + name + " tem contraste de leitura em todo texto", () => {
    for (const [text, backs] of [
      ["ink", ["cream", "pale", "sand"]],
      ["note", ["cream", "pale", "sand"]],
      ["green", ["cream", "pale", "sand"]],
      ["cream", ["green"]],
      ["hint", ["sand"]],
      ["plateInk", ["plate"]],
    ])
      for (const back of backs) {
        const value = contrast(c[text], c[back]);
        assert.ok(value >= 4.5, `${text} em ${back}: ${value.toFixed(2)}`);
      }
  });
test("aparência segue o aparelho ou a escolha da pessoa", () => {
  assert.deepEqual(
    modes.map((_, i) => [isDark(i, false), isDark(i, true)]),
    [
      [false, true],
      [false, false],
      [true, true],
    ],
  );
});
test("grade do mês começa no domingo e cobre todos os dias", () => {
  const december = monthGrid(2026, 11);
  // 1º de dezembro de 2026 é uma terça-feira.
  assert.deepEqual(december[0].slice(0, 3), [null, null, "01/12/2026"]);
  for (const [y, m, total, weeks] of [
    [2026, 11, 31, 5],
    [2028, 1, 29, 5],
    [2026, 1, 28, 4],
    [2027, 0, 31, 6],
  ]) {
    const grid = monthGrid(y, m);
    assert.equal(grid.length, weeks);
    assert.ok(grid.every((w) => w.length === 7));
    assert.equal(grid.flat().filter(Boolean).length, total);
  }
});
test("marca dias com look planejado e usado e ordena os próximos", () => {
  const r = (action, date) => ({ action, date, ids: ["a"] });
  const history = [
    r("plan", "02/01/2027"),
    r("use", "28/12/2026"),
    r("plan", "28/12/2026"),
    r("fav", "20/12/2026"),
    r("plan", "30/12/2026"),
  ];
  const found = marks(history);
  assert.deepEqual(found.get("28/12/2026"), { plan: 1, use: 1 });
  assert.equal(found.has("20/12/2026"), false);
  assert.deepEqual(
    upcoming(history, "28/12/2026").map((x) => x.date),
    ["30/12/2026", "02/01/2027"],
  );
});
test("backup leva a aparência e recusa valor inválido", () => {
  const text = pack({ ...clean, name: "Ravi", theme: 2 }, new Date());
  assert.equal(unpack(text).data.theme, 2);
  assert.throws(() => unpack(text.replace('"theme":2', '"theme":7')));
});
test("peça branca e peça preta se destacam atrás da foto nos dois temas", () => {
  for (const c of [light, dark]) {
    // 1,25 separa o branco do fundo sem escurecer a tela.
    assert.ok(contrast("#ffffff", c.plate) >= 1.25, c.plate);
    assert.ok(contrast("#1c1c1c", c.plate) >= 10, c.plate);
  }
});
