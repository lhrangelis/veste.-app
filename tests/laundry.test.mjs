import test from "node:test";
import assert from "node:assert/strict";
import { initial, rank } from "../src/domain/looks.ts";
import { clean, dirty, usuallyWashed, wash } from "../src/domain/laundry.ts";
const item = (id, category, status = 0) => ({
  id,
  name: id,
  category,
  status,
  color: "Preto",
  style: 0,
  warm: 1,
  formal: 0,
  rain: false,
  liked: false,
  photo: "",
});
const items = [
  item("camisa", 0),
  item("calça", 1),
  item("tênis", 4),
  item("regata", 0, 1),
  item("jaqueta", 2, 2),
];
const status = (data) => data.items.map((x) => x.status).join("");
const data = (...locks) => ({ items, ctx: { ...initial, locks } });

test("sugere lavar só o que fica junto ao corpo", () => {
  assert.deepEqual(usuallyWashed([...items, item("vestido", 3)]), [
    "camisa",
    "regata",
    "vestido",
  ]);
});
test("manda para lavar, tira das sugestões e libera tudo de uma vez", () => {
  const sent = wash(data(), ["camisa", "calça"], dirty);
  assert.equal(status(sent), "11012");
  assert.equal(rank(sent.items, sent.ctx, []).looks.length, 0);
  const back = wash(
    sent,
    sent.items.map((x) => x.id),
    clean,
  );
  assert.equal(status(back), "00002", "a emprestada continua emprestada");
  assert.ok(rank(back.items, back.ctx, []).looks.length > 0);
});
test("não muda emprestada nem peça fora da lista", () => {
  assert.equal(status(wash(data(), ["jaqueta"], dirty)), "00012");
  assert.equal(status(wash(data(), ["jaqueta"], clean)), "00012");
  assert.equal(status(wash(data(), [], dirty)), "00012");
});
test("peça na lavanderia deixa de estar fixada", () => {
  assert.deepEqual(wash(data("camisa", "calça"), ["camisa"], dirty).ctx.locks, [
    "calça",
  ]);
  assert.deepEqual(wash(data("calça"), ["camisa"], dirty).ctx.locks, ["calça"]);
});
