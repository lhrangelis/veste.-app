import test from "node:test";
import assert from "node:assert/strict";
import { createShot, fresh } from "../src/state/shot.ts";

function box() {
  const disk = new Map();
  return {
    disk,
    getItem: async (k) => disk.get(k) ?? null,
    setItem: async (k, v) => void disk.set(k, v),
    removeItem: async (k) => void disk.delete(k),
  };
}
const piece = { id: "a", name: "Camisa", category: 0, photo: "antiga" };

test("a foto volta para a peça que estava sendo fotografada", async () => {
  const disk = box();
  // O nome mudou no formulário e ainda não foi salvo.
  await createShot(disk).keep({ ...piece, name: "Camisa nova" }, 1000);
  assert.ok(![...disk.disk.values()].join().includes("antiga"));
  // Outra execução do app.
  const shot = createShot(disk);
  const back = await shot.take([piece], 2000);
  assert.deepEqual(back, { ...piece, name: "Camisa nova" }, 1000);
  assert.equal(await shot.take([piece], 2000), null);
});
test("sem peça guardada, a foto é de peça nova", async () => {
  const disk = box(),
    shot = createShot(disk);
  assert.equal(await shot.take([piece], 2000), null);
  await shot.keep(piece, 1000);
  await shot.forget();
  assert.equal(await shot.take([piece], 2000), null);
  disk.disk.set("veste-foto", "{quebrado");
  assert.equal(await shot.take([piece], 2000), null);
  assert.equal(disk.disk.size, 0);
});
test("uma falha ao ler não impede receber a foto", async () => {
  const disk = box();
  disk.getItem = async () => {
    throw Error("disco");
  };
  assert.equal(await createShot(disk).take([piece], 2000), null);
});
test("uma anotação antiga é descartada", async () => {
  const disk = box(),
    shot = createShot(disk);
  await shot.keep(piece, 1000);
  assert.equal(await shot.take([piece], 1000 + fresh), null);
  assert.equal(disk.disk.size, 0);
});
