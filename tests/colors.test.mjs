import test from "node:test";
import assert from "node:assert/strict";
import { initial, rank } from "../src/domain/looks.ts";
import { hues } from "../src/domain/rules.ts";
const item = (id, category, color) => ({
  id,
  name: id,
  category,
  color,
  status: 0,
  style: 1,
  warm: 1,
  formal: 0,
  rain: false,
  liked: false,
  photo: "",
});
const score = (colors, ctx = {}) =>
  rank(
    [
      item("camiseta", 0, colors[0]),
      item("calça", 1, colors[1]),
      item("tênis", 4, colors[2]),
      item("jaqueta", 2, "Vermelho"),
    ],
    { ...initial, ...ctx },
    [],
  ).looks[0].score;

test("cor neutra vale no feminino, no plural e em outras grafias", () => {
  const best = score(["Preto", "Branco", "Cinza"]);
  for (const colors of [
    ["Preta", "Branca", "Cinzas"],
    ["Marinho", "Marrom", "Jeans"],
    ["Azul-marinho", "Off-white", "Prateada"],
    ["Cinza claro", "Bege escuro", ""],
  ])
    assert.equal(score(colors), best, colors.join());
});
test("cores vivas demais continuam perdendo pontos", () => {
  const best = score(["Preto", "Branco", "Cinza"]);
  assert.ok(score(["Verde", "Azul", "Rosa"]) < best);
  assert.equal(score(["Azul claro", "Azul", "Azul escura"]), best);
});
test("separa as cores vivas de uma peça", () => {
  assert.deepEqual(hues("Preto e vermelha"), ["vermelho"]);
  assert.deepEqual(hues("Verde água"), ["verde"]);
  assert.deepEqual(hues("Azul marinho / amarelas"), ["amarelo"]);
  assert.deepEqual(hues("  "), []);
});
test("cor preferida encontra a peça em outra grafia", () => {
  const colors = ["Preta", "Branca", "Azul claro"];
  for (const color of ["preto", "Brancas", "azul"])
    assert.ok(score(colors, { color }) > score(colors), color);
  assert.equal(score(colors, { color: "verde" }), score(colors));
});
