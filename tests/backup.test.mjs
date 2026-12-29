import test from "node:test";
import assert from "node:assert/strict";
import { createStore, clean } from "../src/state/store.ts";
import { backupName, pack, unpack } from "../src/state/backup.ts";

const photo = (t) => "data:image/png;base64," + t;
const piece = (id, other = {}) => ({
  id,
  name: "Peça " + id,
  category: 0,
  color: "Azul",
  status: 0,
  style: 1,
  warm: 1,
  formal: 0,
  rain: false,
  liked: false,
  photo: photo(id),
  ...other,
});
const profile = (name, items, other = {}) => ({
  ...clean,
  name,
  items,
  ctx: { ...clean.ctx, locks: items.slice(0, 1).map((x) => x.id) },
  history: items.length
    ? [{ ids: items.map((x) => x.id), action: "use", date: "28/12/2026" }]
    : [],
  updated: 5,
  ...other,
});
const now = new Date(2026, 11, 28, 10);
// Disco falso. Depois de `budget` operações, tudo falha, como em um
// aparelho sem espaço (só gravação) ou com o app encerrado (tudo).
function disk() {
  const map = new Map();
  const box = { map, budget: Infinity, only: null };
  const run = async (op, action) => {
    if ((!box.only || box.only === op) && box.budget-- <= 0) throw Error(op);
    return action();
  };
  box.storage = {
    getItem: (k) => run("get", () => map.get(k) ?? null),
    setItem: (k, v) => run("set", () => void map.set(k, v)),
    removeItem: (k) => run("remove", () => void map.delete(k)),
  };
  return box;
}
async function installed(data) {
  const box = disk();
  const { save } = createStore(box.storage);
  for (let i = 0; i < data.items.length; i++)
    await save({ ...data, items: data.items.slice(0, i + 1) }, data.items[i]);
  return box;
}
const reopen = (box) => createStore(box.storage).read();
const photos = (box) =>
  [...box.map.keys()].filter((k) => k.startsWith("photo:")).length;
// Compara o conteúdo, porque a restauração pode trocar IDs repetidos.
const shape = (d) => ({
  name: d.name,
  items: d.items.map(({ id, ...x }) => x),
  history: d.history.map((r) => ({
    ...r,
    ids: r.ids.map((id) => d.items.findIndex((x) => x.id === id)),
  })),
  locks: d.ctx.locks.map((id) => d.items.findIndex((x) => x.id === id)),
});

test("o arquivo leva tudo para uma instalação vazia", async () => {
  const data = profile("Ravi", [piece("a"), piece("b", { photo: "" })]);
  const { data: found, created } = unpack(pack(data, now));
  assert.equal(created, now.getTime());
  const box = disk();
  const result = await createStore(box.storage).restore(found);
  assert.deepEqual(result, { ...data, backup: now.getTime() });
  assert.deepEqual(await reopen(box), result);
  assert.equal(backupName(now), "veste-backup-2026-12-28.json");
});
test("restaurar substitui o armário e apaga as fotos antigas", async () => {
  const box = await installed(profile("Antigo", [piece("a"), piece("x")]));
  const next = profile("Novo", [piece("a", { photo: photo("n") }), piece("c")]);
  await createStore(box.storage).restore(next);
  assert.deepEqual(shape(await reopen(box)), shape(next));
  assert.equal(photos(box), 2);
});
for (const only of [null, "set"])
  test(
    "restauração interrompida mantém um armário inteiro" +
      (only ? " sem espaço" : ""),
    async () => {
      const old = profile("Antigo", [piece("a"), piece("b")]);
      const next = profile("Novo", [
        piece("a", { photo: photo("n") }),
        piece("c"),
        piece("d"),
      ]);
      const seen = new Set();
      for (let budget = 0; budget < 12; budget++) {
        const box = await installed(old);
        Object.assign(box, { budget, only });
        const failed = await createStore(box.storage)
          .restore(next)
          .then(
            () => false,
            () => true,
          );
        box.budget = Infinity;
        const after = await reopen(box);
        const expected = after.name === "Novo" ? next : old;
        assert.deepEqual(shape(after), shape(expected), "operação " + budget);
        assert.equal(photos(box), expected.items.length, "fotos soltas");
        if (failed) assert.equal(after.name, "Antigo");
        seen.add(after.name);
      }
      assert.equal(seen.size, 2);
    },
  );
test("salvar depois de restaurar continua funcionando", async () => {
  const box = await installed(profile("Antigo", [piece("a")]));
  const { restore, save } = createStore(box.storage);
  const data = await restore(profile("Novo", [piece("a")]));
  const extra = piece("z");
  await save({ ...data, items: [extra, ...data.items] }, extra);
  assert.deepEqual(
    (await reopen(box)).items.map((x) => x.photo),
    [photo("z"), photo("a")],
  );
});
test("recusa arquivos que não são backup, cortados ou mais novos", () => {
  const good = pack(profile("Ravi", [piece("a")]), now);
  const bad = (text, message) =>
    assert.throws(() => unpack(text), { message: new RegExp(message) });
  bad("", "incompleto");
  bad(good.slice(0, -20), "incompleto");
  for (const text of ["[]", "null", "{}", '{"app":"outro","data":{}}'])
    bad(text, "não é um backup");
  bad(good.replace('"format":2', '"format":3'), "mais nova");
  const broken = (change) => {
    const file = JSON.parse(good);
    change(file.data);
    bad(JSON.stringify(file), "danificado");
  };
  broken((d) => (d.name = " "));
  broken((d) => (d.items = {}));
  broken((d) => (d.items[0].category = 9));
  broken((d) => (d.items[0].photo = "https://exemplo.com/foto.png"));
  broken((d) => d.items.push(d.items[0]));
  broken((d) => (d.items[0] = null));
  broken((d) => (d.history[0].action = "outra"));
  broken((d) => (d.ctx.temp = "20"));
});
test("completa campos novos e descarta referências perdidas", () => {
  const file = JSON.parse(pack(profile("Ravi", [piece("a")]), now));
  delete file.data.backup;
  delete file.data.ctx.formal;
  file.data.ctx.locks = ["sumiu", "a"];
  file.data.history.push({ ids: ["sumiu"], action: "fav", date: "01/01/2026" });
  const { data } = unpack(JSON.stringify(file));
  assert.equal(data.ctx.formal, 0);
  assert.deepEqual(data.ctx.locks, ["a"]);
  assert.equal(data.history.length, 1);
});
test("lê backup do formato 1 e fotos em WebP", () => {
  const piece = {
    id: "1",
    name: "Camiseta",
    category: 0,
    status: 0,
    color: "Preto",
    style: 0,
    warm: 0,
    formal: 0,
    rain: false,
    liked: false,
    photo: "data:image/webp;base64,UklGRg==",
  };
  const text = pack({ ...clean, name: "Ravi", items: [piece] }, new Date());
  assert.equal(unpack(text).data.items[0].photo, piece.photo);
  const old = text
    .replace('"format":2', '"format":1')
    .replace("image/webp", "image/png");
  assert.equal(unpack(old).data.items.length, 1);
  assert.throws(() => unpack(text.replace("image/webp", "image/gif")));
});
