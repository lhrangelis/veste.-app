import test from "node:test";
import assert from "node:assert/strict";
import {
  dropPiece,
  mend,
  outfit,
  putPiece,
  tripPlans,
} from "../src/domain/wardrobe.ts";
import { include, pin } from "../src/domain/adjust.ts";
import { wash } from "../src/domain/laundry.ts";
import { rank } from "../src/domain/looks.ts";
import { planFor } from "../src/domain/plan.ts";
import { clean, createStore } from "../src/state/store.ts";
import { pack, unpack } from "../src/state/backup.ts";

const item = (id, category, other = {}) => ({
  id,
  name: id,
  category,
  status: 0,
  color: "Preto",
  style: 1,
  warm: 1,
  formal: 0,
  rain: false,
  liked: false,
  photo: "data:image/png;base64," + id.length,
  ...other,
});
const items = [
  item("camisa", 0),
  item("regata", 0),
  item("calça", 1),
  item("jaqueta", 2),
  item("vestido", 3),
  item("tênis", 4),
  item("bota", 4),
];
const day = "30/12/2026",
  next = "31/12/2026";
const look = ["camisa", "calça", "tênis"];
const record = (action, ids = look, date = day) => ({ action, ids, date });
const tripDay = (date, ids) => ({
  date,
  ids,
  event: 0,
  low: 18,
  high: 25,
  rain: 0,
});
const trip = {
  city: "",
  source: "Manual",
  washes: [],
  packed: ["tênis", "vestido"],
  days: [tripDay(day, ["vestido", "tênis"]), tripDay(next, look)],
};
const start = {
  ...clean,
  name: "Ravi",
  items,
  trip,
  ctx: { ...clean.ctx, locks: ["camisa", "tênis"] },
  history: [record("fav"), record("plan"), record("use")],
};
// Aparelho falso. Cada passo grava, fecha e abre o app de novo.
async function device(data) {
  const disk = new Map(),
    storage = {
      getItem: async (k) => disk.get(k) ?? null,
      setItem: async (k, v) => void disk.set(k, v),
      removeItem: async (k) => void disk.delete(k),
    };
  for (const x of data.items) disk.set("photo:" + x.id, x.photo);
  await createStore(storage).save(data);
  const box = {
    disk,
    read: () => createStore(storage).read(),
    async step(change, added, removed) {
      const store = createStore(storage),
        now = await store.read();
      await store.save({ ...now, ...change(now) }, added, removed);
      return box.read();
    },
  };
  return box;
}
const change = (data, id, other) =>
  putPiece(data, { ...data.items.find((x) => x.id === id), ...other });
const check = (data, record) => outfit(record.ids, data.items, data.ctx.avoid);
// O que precisa valer em qualquer momento, depois de qualquer ação.
function sound(data) {
  const ids = data.items.map((x) => x.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of data.ctx.locks)
    assert.equal(data.items.find((x) => x.id === id)?.status, 0, id);
  for (const r of data.history)
    if (r.action !== "use") assert.ok(r.ids.every((id) => ids.includes(id)));
  const bag = data.trip?.days.flatMap((d) => d.ids) ?? [];
  for (const id of [...bag, ...(data.trip?.packed ?? [])])
    assert.ok(ids.includes(id), id);
  for (const l of rank(data.items, data.ctx, data.history).looks)
    assert.ok(outfit(l.ids, data.items, data.ctx.avoid).ready);
  const plan = planFor(day, data.items, data.history, data.ctx.avoid);
  if (plan) assert.ok(check(data, plan.record).whole);
}

test("reconhece um look completo", () => {
  const whole = (...ids) => outfit(ids, items, "").whole;
  assert.ok(whole(...look));
  assert.ok(whole("vestido", "tênis"));
  assert.ok(whole("vestido", "jaqueta", "bota"));
  assert.ok(!whole("vestido"));
  assert.ok(!whole("camisa", "calça"));
  assert.ok(!whole("camisa", "tênis"));
  assert.ok(!whole("camisa", "regata", "calça", "tênis"));
  assert.ok(!whole("vestido", "camisa", "calça", "tênis"));
  assert.ok(!whole("camisa", "calça", "tênis", "bota"));
  assert.ok(!whole());
});
test("editar: o favorito segue a peça e avisa quando deixa de ser look", async () => {
  const box = await device({ ...start, history: start.history.slice(0, 2) });
  let data = await box.step((d) =>
    change(d, "camisa", { name: "Camisa azul" }),
  );
  sound(data);
  assert.equal(check(data, data.history[0]).pieces[0].name, "Camisa azul");
  assert.deepEqual(
    data.items.map((x) => x.id),
    items.map((x) => x.id),
  );
  // O calçado vira acessório: o look não fecha mais, mas o registro fica.
  data = await box.step((d) => change(d, "tênis", { category: 5 }));
  sound(data);
  assert.equal(data.history.length, 2);
  assert.equal(check(data, data.history[0]).whole, false);
  assert.equal(planFor(day, data.items, data.history, ""), null);
  // Corrigir a categoria traz tudo de volta.
  data = await box.step((d) => change(d, "tênis", { category: 4 }));
  assert.ok(check(data, data.history[0]).ready);
  assert.ok(planFor(day, data.items, data.history, ""));
});
test("editar a categoria solta a fixação que não cabe mais", async () => {
  const box = await device({
    ...start,
    ctx: { ...start.ctx, locks: ["camisa", "calça", "tênis"] },
  });
  const data = await box.step((d) => change(d, "calça", { category: 0 }));
  sound(data);
  assert.deepEqual(data.ctx.locks, ["calça", "tênis"]);
});
test("excluir: some de tudo, menos do uso que já aconteceu", async () => {
  const box = await device(start);
  const data = await box.step((d) => dropPiece(d, "tênis"), undefined, [
    "tênis",
  ]);
  sound(data);
  assert.ok(!box.disk.has("photo:tênis"));
  assert.deepEqual(data.ctx.locks, ["camisa"]);
  assert.deepEqual(data.history, [record("use")]);
  assert.equal(check(data, data.history[0]).lost, 1);
  assert.deepEqual(data.trip.packed, ["vestido"]);
});
test("excluir uma peça da mala não agenda look pela metade", async () => {
  const box = await device(start);
  let data = await box.step((d) => dropPiece(d, "vestido"));
  const result = tripPlans(data);
  assert.deepEqual([result.planned, result.skipped], [1, 1]);
  data = await box.step(() => ({ history: result.history }));
  sound(data);
  assert.ok(data.history.every((r) => r.ids.length > 1));
  data = await box.step((d) => dropPiece(d, "tênis"));
  assert.equal(tripPlans(data).planned, 0);
});
test("agenda defeituosa de versões anteriores não quebra o Início", () => {
  const broken = record("plan", ["vestido"]);
  assert.equal(planFor(day, items, [broken], ""), null);
  const history = [record("plan"), broken];
  assert.equal(planFor(day, items, history, "").record, history[0]);
});
test("a mala vai para a agenda uma vez só, na ordem dos dias", () => {
  const once = tripPlans(start),
    twice = tripPlans({ ...start, history: once.history });
  assert.deepEqual(twice.history, once.history);
  assert.deepEqual(
    once.history.slice(0, 2).map((r) => r.date),
    [next, day],
  );
  assert.equal(tripPlans({ ...start, trip: null }).planned, 0);
});
test("trocar e fixar: o look sobrevive a fechar e abrir", async () => {
  const box = await device(start);
  const swapped = include(outfit(look, items, "").pieces, items[6]);
  let data = await box.step((d) => ({
    history: [
      record(
        "fav",
        swapped.map((x) => x.id),
      ),
      ...d.history,
    ],
    ctx: { ...d.ctx, locks: pin(d.items, d.ctx.locks, "bota") },
  }));
  sound(data);
  assert.deepEqual(data.ctx.locks, ["camisa", "bota"]);
  assert.deepEqual(data.history[0].ids, ["camisa", "calça", "bota"]);
  assert.ok(check(data, data.history[0]).ready);
  for (const l of rank(data.items, data.ctx, data.history).looks)
    assert.ok(["camisa", "bota"].every((id) => l.ids.includes(id)));
});
test("favorito com peça para lavar espera a liberação", async () => {
  const box = await device(start);
  let data = await box.step((d) => wash(d, ["camisa"], 1));
  sound(data);
  let found = check(data, data.history[0]);
  assert.deepEqual([found.whole, found.ready], [true, false]);
  assert.equal(found.problems[0].reason, "para lavar");
  data = await box.step((d) => wash(d, ["camisa"], 0));
  assert.ok(check(data, data.history[0]).ready);
  data = await box.step((d) => ({ ctx: { ...d.ctx, avoid: "camisa" } }));
  found = check(data, data.history[0]);
  assert.equal(found.problems[0].reason, "em “Nunca sugerir”");
});
test("uma sequência longa mantém tudo coerente, inclusive no backup", async () => {
  const box = await device(start);
  const steps = [
    [(d) => putPiece(d, item("saia", 1)), item("saia", 1)],
    [(d) => wash(d, ["tênis", "camisa"], 1)],
    [(d) => change(d, "saia", { category: 3, name: "Macacão" })],
    [(d) => ({ history: tripPlans(d).history })],
    [(d) => wash(d, ["tênis"], 0)],
    [(d) => dropPiece(d, "calça"), undefined, ["calça"]],
    [(d) => change(d, "bota", { status: 2 })],
    [(d) => dropPiece(d, "vestido"), undefined, ["vestido"]],
    [(d) => ({ history: tripPlans(d).history })],
  ];
  let data;
  for (const step of steps) {
    data = await box.step(...step);
    sound(data);
    const back = unpack(pack(data, new Date())).data;
    sound(back);
    assert.deepEqual(back.history, data.history);
    assert.deepEqual(back.trip, data.trip);
    assert.deepEqual(back.ctx, data.ctx);
  }
  assert.deepEqual(
    data.items.map((x) => x.id),
    ["saia", "camisa", "regata", "jaqueta", "tênis", "bota"],
  );
  assert.equal(data.items[0].photo, item("saia", 1).photo);
  assert.equal(mend(data).trip, data.trip);
});
test("trocar a foto mantém o resto, e uma falha preserva a anterior", async () => {
  const disk = new Map();
  let broken = false;
  const store = createStore({
    getItem: async (k) => disk.get(k) ?? null,
    setItem: async (k, v) => {
      if (broken && k === "veste-v1") throw Error("cheio");
      disk.set(k, v);
    },
    removeItem: async (k) => void disk.delete(k),
  });
  const data = {
    ...clean,
    name: "Ravi",
    items,
    history: [record("use"), record("fav"), record("plan", look, next)],
    ctx: { ...clean.ctx, locks: ["camisa"] },
  };
  for (const x of items) await store.save(data, x);
  const changed = { ...items[0], photo: "data:image/png;base64,nova" };
  const after = { ...data, ...putPiece(data, changed) };
  broken = true;
  await assert.rejects(store.save(after, changed));
  assert.equal((await store.read()).items[0].photo, items[0].photo);
  broken = false;
  await store.save(after, changed);
  const back = await store.read();
  assert.equal(back.items[0].photo, changed.photo);
  assert.deepEqual(back.history, data.history);
  assert.deepEqual(back.ctx.locks, ["camisa"]);
});
