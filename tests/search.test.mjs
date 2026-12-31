import test from "node:test";
import assert from "node:assert/strict";
import { finder } from "../src/domain/search.ts";
const item = (name, category, color, other = {}) => ({
  id: name,
  name,
  category,
  color,
  status: 0,
  style: 0,
  warm: 1,
  formal: 0,
  rain: false,
  liked: false,
  photo: "",
  ...other,
});
const items = [
  item("Camisa", 0, "Preto", { style: 2 }),
  item("Camiseta", 0, "Azul-marinho", { status: 1 }),
  item("Calça de moletom", 1, "Cinza", { style: 3 }),
  item("Tênis", 4, "Branco", { status: 3 }),
  item("Sandália de salto", 4, "Vermelha"),
  item("Vestido", 3, "Azul claro", { style: 4 }),
];
const find = (text) => items.filter(finder(text)).map((x) => x.name);

test("acha por nome e cor em qualquer ordem, gênero e número", () => {
  for (const text of ["camisa preta", "camisas pretas", "Preto camisa"])
    assert.deepEqual(find(text), ["Camisa"], text);
  assert.deepEqual(find("sandálias vermelhas"), ["Sandália de salto"]);
  assert.deepEqual(find("azul"), ["Camiseta", "Vestido"]);
});
test("acha enquanto a pessoa digita, com ou sem acento", () => {
  for (const text of ["t", "te", "ten", "teni", "tenis", "Tênis"])
    assert.ok(find(text).includes("Tênis"), text);
  assert.deepEqual(find("cami pre"), ["Camisa"]);
  assert.deepEqual(
    find(""),
    items.map((x) => x.name),
  );
  assert.deepEqual(
    find("  de "),
    items.map((x) => x.name),
  );
});
test("acha por categoria e estilo, sem confundir calça com calçado", () => {
  assert.deepEqual(find("calçados"), ["Tênis", "Sandália de salto"]);
  assert.deepEqual(find("calça"), ["Calça de moletom"]);
  assert.deepEqual(find("parte de cima"), ["Camisa", "Camiseta"]);
  assert.deepEqual(find("peça única"), ["Vestido"]);
  assert.deepEqual(find("camisa clássica"), ["Camisa"]);
  assert.deepEqual(find("esportivo"), ["Calça de moletom"]);
});
test("acha por situação", () => {
  assert.deepEqual(find("lavar"), ["Camiseta"]);
  assert.deepEqual(find("indisponível"), ["Tênis"]);
  assert.ok(!find("disponível").includes("Tênis"));
  assert.deepEqual(find("casaco"), []);
});
