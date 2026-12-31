import test from "node:test";
import assert from "node:assert/strict";
import { initial, rank } from "../src/domain/looks.ts";
import {
  exclude,
  few,
  include,
  pin,
  slots,
  tidy,
} from "../src/domain/adjust.ts";
import { clean, createStore } from "../src/state/store.ts";
import { pack, unpack } from "../src/state/backup.ts";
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
const all = [
  item("camisa", 0),
  item("regata", 0),
  item("calça", 1),
  item("saia", 1),
  item("jaqueta", 2),
  item("blazer", 2),
  item("vestido", 3),
  item("tênis", 4),
  item("bota", 4),
  item("bolsa", 5),
];
const get = (...ids) => ids.map((id) => all.find((x) => x.id === id));
const ids = (pieces) => pieces.map((x) => x.id);
const base = get("camisa", "calça", "tênis");
const looks = (locks, items = all, other = {}) =>
  rank(items, { ...initial, ...other, locks }, []).looks;

test("inclui, troca e retira camada e acessório", () => {
  const warm = include(base, ...get("jaqueta"));
  assert.deepEqual(ids(warm), ["camisa", "calça", "jaqueta", "tênis"]);
  const full = include(warm, ...get("bolsa"));
  assert.equal(ids(full).at(-1), "bolsa");
  const changed = include(full, ...get("blazer"));
  assert.ok(
    ids(changed).includes("blazer") && !ids(changed).includes("jaqueta"),
  );
  assert.deepEqual(ids(exclude(warm, "jaqueta")), ids(base));
});
test("não deixa o look sem base ou calçado", () => {
  for (const id of ids(base)) assert.deepEqual(exclude(base, id), base);
  assert.deepEqual(slots(base), [0, 1, 2, 4, 5]);
  assert.deepEqual(slots(get("vestido", "tênis")), [3, 2, 4, 5]);
});
test("a lista curta sempre mostra a peça escolhida", () => {
  assert.deepEqual(ids(few(all, [], 2)), ["camisa", "regata"]);
  assert.deepEqual(ids(few(all, ["bota"], 2)), ["camisa", "regata", "bota"]);
  assert.equal(few(all, [], 99).length, all.length);
});
test("peça única substitui a base e vice-versa", () => {
  assert.deepEqual(ids(include(base, ...get("vestido"))), ["vestido", "tênis"]);
});
test("fixa várias peças que cabem juntas", () => {
  let locks = [];
  for (const id of ["camisa", "bota", "bolsa"]) locks = pin(all, locks, id);
  assert.deepEqual(locks, ["camisa", "bota", "bolsa"]);
  const options = looks(locks);
  assert.ok(options.length > 1);
  assert.ok(options.every((l) => locks.every((id) => l.ids.includes(id))));
  assert.deepEqual(pin(all, locks, "regata"), ["bota", "bolsa", "regata"]);
  assert.deepEqual(pin(all, ["camisa", "calça", "bota"], "vestido"), [
    "bota",
    "vestido",
  ]);
});
test("fixar camada vale mesmo no calor", () => {
  const hot = { temp: 32, low: 28 };
  assert.ok(!looks([], all, hot)[0].ids.includes("blazer"));
  assert.ok(looks(["blazer"], all, hot).every((l) => l.ids.includes("blazer")));
});
test("fixação impossível é retirada ou explicada", () => {
  const dirty = all.map((x) => (x.id === "bota" ? { ...x, status: 1 } : x));
  assert.deepEqual(tidy(dirty, ["camisa", "bota", "sumiu"]), ["camisa"]);
  const result = rank(dirty, { ...initial, locks: ["bota"] }, []);
  assert.equal(result.looks.length, 0);
  assert.match(result.message, /fixada/);
});
test("converte a fixação única de versões anteriores", async () => {
  const { locks, ...ctx } = initial;
  const old = {
    ...clean,
    name: "Ravi",
    items: all,
    ctx: { ...ctx, lock: "bota" },
  };
  const read = (data) =>
    createStore({
      getItem: async (k) => (k === "veste-v1" ? JSON.stringify(data) : null),
      setItem: async () => {},
      removeItem: async () => {},
    }).read();
  const data = await read(old);
  assert.deepEqual(data.ctx.locks, ["bota"]);
  assert.ok(!("lock" in data.ctx));
  assert.deepEqual((await read({ ...old, ctx })).ctx.locks, []);
  assert.deepEqual(unpack(pack(old, new Date())).data.ctx.locks, ["bota"]);
});
