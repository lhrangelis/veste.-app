import test from "node:test";
import assert from "node:assert/strict";
import { createStore, clean } from "../src/state/store.ts";

const main = "veste-v1";
// Armazenamento falso: `fail(operação, chave)` decide quais chamadas falham.
function fake(start = {}) {
  const disk = new Map(Object.entries(start));
  const box = { disk, fail: () => false };
  const run = (op, key, action) => async () => {
    if (box.fail(op, key)) throw Error(op + " " + key);
    return action();
  };
  box.storage = {
    getItem: (k) => run("get", k, () => disk.get(k) ?? null)(),
    setItem: (k, v) => run("set", k, () => void disk.set(k, v))(),
    removeItem: (k) => run("remove", k, () => void disk.delete(k))(),
  };
  return box;
}
const piece = (id) => ({ id, name: id, category: 0, photo: "foto-" + id });
const profile = (...ids) => ({
  ...clean,
  name: "Teste",
  items: ids.map(piece),
});
async function seeded(...ids) {
  const box = fake();
  const { save } = createStore(box.storage);
  for (let i = 0; i < ids.length; i++)
    await save(profile(...ids.slice(0, i + 1)), piece(ids[i]));
  return box;
}
const reopen = (box) => createStore(box.storage).read();

test("salva e reabre perfil, peças e fotos", async () => {
  const box = await seeded("a", "b");
  assert.deepEqual(await reopen(box), profile("a", "b"));
  assert.ok(!box.disk.get(main).includes("foto-a"));
});
test("abre o perfil salvo pela versão 0.1.0", async () => {
  const items = [{ id: "a", name: "a", category: 0 }];
  const box = fake({
    [main]: JSON.stringify({ ...profile(), items }),
    "photo:a": "foto-a",
  });
  assert.deepEqual(await reopen(box), profile("a"));
});
test("foto ausente não impede abrir as outras peças", async () => {
  const box = await seeded("a", "b", "c");
  box.disk.delete("photo:b");
  const data = await reopen(box);
  assert.equal(data.name, "Teste");
  assert.deepEqual(
    data.items.map((x) => x.photo),
    ["foto-a", "", "foto-c"],
  );
});
test("erro ao ler uma foto também não impede a abertura", async () => {
  const box = await seeded("a", "b");
  box.fail = (op, k) => op === "get" && k === "photo:a";
  assert.deepEqual(
    (await reopen(box)).items.map((x) => x.photo),
    ["", "foto-b"],
  );
});
test("peça sem foto pode ser reparada sem perder os dados", async () => {
  const box = await seeded("a", "b");
  box.disk.delete("photo:b");
  const { read, save } = createStore(box.storage);
  const data = await read();
  const fixed = { ...data.items[1], photo: "nova" };
  await save({ ...data, items: [data.items[0], fixed] }, fixed);
  const after = await reopen(box);
  assert.deepEqual(after.items[1], { ...piece("b"), photo: "nova" });
});
test("foto ilegível também pode ser substituída", async () => {
  const box = await seeded("a");
  box.fail = (op, k) => op === "get" && k === "photo:a";
  const { read, save } = createStore(box.storage);
  const data = await read();
  const fixed = { ...data.items[0], photo: "nova" };
  await save({ ...data, items: [fixed] }, fixed);
  assert.equal(box.disk.get("photo:a"), "nova");
});
test("dados principais ilegíveis ainda geram erro, sem apagar nada", async () => {
  const box = await seeded("a");
  box.disk.set(main, "{quebrado");
  await assert.rejects(reopen(box));
  assert.equal(box.disk.get("photo:a"), "foto-a");
});
test("falha ao gravar os dados avisa, não deixa foto solta e aceita repetir", async () => {
  const box = await seeded("a");
  const { save } = createStore(box.storage);
  const before = new Map(box.disk);
  box.fail = (op, k) => op === "set" && k === main;
  await assert.rejects(save(profile("a", "b"), piece("b")));
  assert.deepEqual(box.disk, before);
  box.fail = () => false;
  await save(profile("a", "b"), piece("b"));
  assert.deepEqual(await reopen(box), profile("a", "b"));
});
test("falha ao gravar a foto mantém o perfil anterior", async () => {
  const box = await seeded("a");
  const { save } = createStore(box.storage);
  box.fail = (op, k) => op === "set" && k === "photo:b";
  await assert.rejects(save(profile("a", "b"), piece("b")));
  assert.deepEqual(await reopen(box), profile("a"));
});
test("falha ao trocar uma foto devolve a foto anterior", async () => {
  const box = await seeded("a");
  const { save } = createStore(box.storage);
  box.fail = (op, k) => op === "set" && k === main;
  await assert.rejects(save(profile("a"), { ...piece("a"), photo: "nova" }));
  assert.equal(box.disk.get("photo:a"), "foto-a");
});
test("exclusão interrompida termina na próxima abertura", async () => {
  const box = await seeded("a", "b");
  const { save } = createStore(box.storage);
  box.fail = (op) => op === "remove";
  await save(profile("b"), undefined, ["a"]);
  assert.ok(box.disk.has("photo:a"));
  box.fail = () => false;
  assert.deepEqual(await reopen(box), profile("b"));
  assert.ok(!box.disk.has("photo:a"));
});
test("exclusão pendente sobrevive a outras gravações", async () => {
  const box = await seeded("a", "b");
  const { save } = createStore(box.storage);
  box.fail = (op) => op === "remove";
  await save(profile("b"), undefined, ["a"]);
  await save({ ...profile("b"), name: "Outro" });
  box.fail = () => false;
  assert.equal((await reopen(box)).name, "Outro");
  assert.ok(!box.disk.has("photo:a"));
});
test("falha ao excluir mantém a peça e a foto", async () => {
  const box = await seeded("a", "b");
  const { save } = createStore(box.storage);
  box.fail = (op) => op === "set";
  await assert.rejects(save(profile("b"), undefined, ["a"]));
  box.fail = () => false;
  await save({ ...profile("a", "b"), name: "Outro" });
  assert.deepEqual((await reopen(box)).items, profile("a", "b").items);
});
