import test from "node:test";
import assert from "node:assert/strict";
import { include, maxExtras, pin, tidy } from "../src/domain/adjust.ts";
import { initial, key, rank } from "../src/domain/looks.ts";
import { kindOf } from "../src/domain/rules.ts";
import { packTrip } from "../src/domain/trip.ts";
import { mend, outfit } from "../src/domain/wardrobe.ts";
import { clean, createStore } from "../src/state/store.ts";
import { pack, unpack } from "../src/state/backup.ts";

const item = (id, category, other = {}) => ({
  id,
  name: id,
  category,
  color: "Preto",
  status: 0,
  style: 0,
  warm: 1,
  formal: 0,
  rain: false,
  liked: false,
  photo: "",
  ...other,
});
const base = [item("Camisa", 0), item("Calça", 1), item("Tênis", 4)];
const extra = (id, other) => item(id, 5, other);
const boné = extra("Boné"),
  gorro = extra("Gorro"),
  cinto = extra("Cinto"),
  relógio = extra("Relógio"),
  bolsa = extra("Bolsa");
const ids = (pieces) => pieces.map((x) => x.id);
const extras = (look) =>
  look.pieces.filter((x) => x.category === 5).map((x) => x.id);
const ctx = { ...initial, style: 0, temp: 23, low: 21 };
const looks = (list, change = {}, history = []) =>
  rank([...base, ...list], { ...ctx, ...change }, history).looks;

test("acessórios de tipos diferentes vão juntos, do mesmo tipo se trocam", () => {
  const two = include(include(base, boné), cinto);
  assert.deepEqual(ids(two).slice(3), ["Boné", "Cinto"]);
  assert.deepEqual(ids(include(two, gorro)).slice(3), ["Cinto", "Gorro"]);
  assert.equal(kindOf("Bonés pretos"), kindOf("Gorro"));
  assert.equal(kindOf("Tiara"), -1);
  // Sem saber o tipo, a pessoa decide.
  const odd = include(include(base, extra("Tiara")), extra("Broche"));
  assert.equal(odd.length, 5);
});
test("o quarto acessório toma o lugar do último", () => {
  const three = [boné, cinto, relógio].reduce(include, base);
  assert.equal(three.length, base.length + maxExtras);
  const next = include(three, bolsa);
  assert.deepEqual(ids(next).slice(3), ["Boné", "Cinto", "Bolsa"]);
  assert.ok(outfit(ids(next), [...base, ...next.slice(3)], "").ready);
  const many = ids([...three, bolsa]);
  assert.ok(!outfit(many, [...three, bolsa], "").whole);
});
test("todos os fixados aparecem em toda sugestão", () => {
  const all = [...base, boné, gorro, cinto, relógio];
  let locks = [];
  for (const x of [boné, cinto, relógio]) locks = pin(all, locks, x.id);
  assert.equal(locks.length, 3);
  assert.deepEqual(pin(all, locks, "Gorro"), ["Cinto", "Relógio", "Gorro"]);
  assert.deepEqual(tidy(all, locks), locks);
  const list = looks([boné, gorro, cinto, relógio], { locks });
  assert.ok(list.length);
  for (const look of list)
    assert.deepEqual(extras(look).sort(), [...locks].sort());
});
test("a sugestão só soma um segundo acessório favorito", () => {
  assert.equal(extras(looks([boné, cinto])[0]).length, 1);
  const liked = { ...cinto, liked: true };
  assert.deepEqual(extras(looks([boné, liked])[0]).sort(), ["Boné", "Cinto"]);
  const same = { ...gorro, liked: true };
  assert.equal(extras(looks([boné, same])[0]).length, 1);
  // Recusar os dois juntos ainda deixa um deles.
  const [first] = looks([boné, liked]);
  const no = { action: "no", ids: first.ids, date: "30/12/2026" };
  const [next] = looks([boné, liked], {}, [no]);
  assert.equal(extras(next).length, 1);
  assert.notEqual(key(next.ids), key(first.ids));
});
test("o segundo acessório não muda a ordem das roupas", () => {
  const more = [item("Regata", 0, { liked: true }), item("Saia", 1)];
  const plain = (list) => list.map((x) => key(x.ids.slice(0, 2)));
  assert.deepEqual(
    plain(looks([...more, boné, { ...cinto, liked: true }]))[0],
    plain(looks([...more, boné]))[0],
  );
});
test("mala, gravação e backup aceitam mais de um acessório", async () => {
  const items = [...base, boné, { ...cinto, liked: true }];
  const day = { date: "02/01/2027", event: 0, low: 20, high: 24, rain: 0 };
  const trip = packTrip(items, ctx, [], [day]);
  assert.ok(outfit(trip.days[0].ids, items, "").whole);
  const full = ids(items),
    data = {
      ...clean,
      name: "Ravi",
      items,
      ctx: { ...ctx, locks: ["Boné", "Cinto"] },
      history: ["use", "fav", "plan"].map((action) => ({
        action,
        ids: full,
        date: "30/12/2026",
      })),
    };
  assert.deepEqual(mend(data), data);
  assert.deepEqual(unpack(pack(data, new Date())).data.history, data.history);
  const disk = new Map();
  const store = createStore({
    getItem: async (k) => disk.get(k) ?? null,
    setItem: async (k, v) => void disk.set(k, v),
    removeItem: async (k) => void disk.delete(k),
  });
  await store.save(data);
  const back = await store.read();
  assert.deepEqual(back.ctx.locks, ["Boné", "Cinto"]);
  assert.ok(outfit(back.history[0].ids, back.items, "").ready);
});
