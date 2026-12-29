import test from "node:test";
import assert from "node:assert/strict";
import { events, initial, traits } from "../src/domain/looks.ts";
import { bagOf, packTrip, without } from "../src/domain/trip.ts";
import { daily } from "../src/backend/weather.ts";
import { addDays, isoText } from "../src/domain/dates.ts";
import { clean, createStore } from "../src/state/store.ts";
import { pack, unpack } from "../src/state/backup.ts";
const item = (name, category, other = {}) => ({
  id: name,
  name,
  category,
  status: 0,
  color: "Preto",
  style: 0,
  rain: false,
  liked: false,
  photo: "",
  ...traits(name, category),
  ...other,
});
const many = (n, name, category) =>
  Array.from({ length: n }, (_, i) => item(name + " " + i, category));
const closet = [
  ...many(9, "Camiseta", 0),
  item("Camisa social", 0),
  ...many(3, "Calça", 1),
  item("Calça social", 1),
  item("Bermuda", 1),
  ...many(3, "Jaqueta", 2),
  ...many(3, "Tênis", 4),
  item("Sapato social", 4),
  item("Sandália", 4),
];
const mild = { low: 21, high: 25, rain: 10 };
const plan = (names, weather = mild) =>
  names.map((name, i) => ({
    ...weather,
    date: String(i + 1).padStart(2, "0") + "/01/2027",
    event: events.indexOf(name),
  }));
const trip = (names, weather, items = closet) =>
  packTrip(items, { ...initial, style: 0 }, [], plan(names, weather));
const kinds = (result, category) =>
  bagOf(result).filter(
    (id) => closet.find((x) => x.id === id).category === category,
  ).length;
const five = Array(5).fill("Viagem");

test("cinco dias saem com mala enxuta e sem repetir parte de cima", () => {
  const result = trip(five);
  assert.equal(result.days.length, 5);
  assert.equal(kinds(result, 0), 5);
  assert.ok(kinds(result, 1) <= 2, "uma calça serve por até três dias");
  assert.equal(kinds(result, 4), 1);
  assert.deepEqual(result.washes, []);
});
test("frio leva uma camada, sempre a mesma", () => {
  const result = trip(five, { low: 8, high: 16, rain: 10 });
  assert.equal(kinds(result, 2), 1);
  const [jacket] = bagOf(result).filter((id) => id.startsWith("Jaqueta"));
  assert.ok(result.days.every((d) => d.ids.includes(jacket)));
  assert.equal(kinds(trip(five, { ...mild, low: 24, high: 32 }), 2), 0);
});
test("ocasião diferente justifica peça a mais", () => {
  const { days } = trip(["Praia", "Casamento", "Praia"], {
    low: 23,
    high: 30,
    rain: 0,
  });
  assert.ok(days[0].ids.includes("Bermuda"));
  assert.ok(days[1].ids.includes("Camisa social"));
  assert.ok(days[1].ids.includes("Sapato social"));
  assert.ok(!days[2].ids.includes("Sapato social"));
});
test("com pouca roupa, avisa quando lavar", () => {
  const few = [item("Camiseta", 0), item("Camisa", 0), closet[10], closet[18]];
  const result = trip(five, mild, few);
  assert.equal(result.days.length, 5);
  assert.deepEqual(result.washes, [2, 4]);
});
test("aceita roupa para lavar, mas não emprestada, e explica o que falta", () => {
  const stock = (status) =>
    closet.map((x) => (x.category === 4 ? { ...x, status } : x));
  assert.equal(trip(five, mild, stock(1)).days.length, 5);
  assert.match(trip(five, mild, stock(2)).message, /calçado/);
});
test("a peça fixada para hoje não manda na viagem", () => {
  const ctx = { ...initial, locks: ["Jaqueta 1"], feel: -1 };
  const result = packTrip(closet, ctx, [], plan(five, { ...mild, low: 24 }));
  assert.equal(kinds(result, 2), 0);
});
test("resume cada dia só entre 8h e 22h", () => {
  const start = new Date(2026, 11, 30);
  const dates = [0, 1, 2].map((n) => isoText(addDays(start, n)));
  assert.deepEqual(dates, ["2026-12-30", "2026-12-31", "2027-01-01"]);
  const time = dates.flatMap((d) =>
    Array.from({ length: 24 }, (_, h) => d + "T" + String(h).padStart(2, "0")),
  );
  const at = (f) => time.map((t) => f(Number(t.slice(11, 13)), t));
  const data = {
    hourly: {
      time,
      apparent_temperature: at((h) => (h === 4 ? 5 : h === 14 ? 30.6 : 20)),
      precipitation_probability: at((h, t) =>
        h === 23 ? 99 : t.startsWith("2026-12-31") ? 40 : 0,
      ),
    },
  };
  assert.deepEqual(daily(data, dates), [
    { low: 20, high: 31, rain: 0 },
    { low: 20, high: 31, rain: 40 },
    { low: 20, high: 31, rain: 0 },
  ]);
  assert.throws(() => daily(data, ["2027-02-01"]));
});
test("a mala acompanha exclusão, backup e restauração", async () => {
  const saved = {
    ...trip(five),
    city: "Recife",
    source: "Manual",
    packed: ["Camiseta 0"],
  };
  const [first] = saved.days[0].ids;
  assert.ok(!bagOf(without(saved, first)).includes(first));
  assert.equal(without(null, first), null);
  const data = { ...clean, name: "Ravi", items: closet, trip: saved };
  const read = unpack(pack(data, new Date())).data;
  assert.deepEqual(read.trip, saved);
  const disk = new Map();
  const { restore } = createStore({
    getItem: async (k) => disk.get(k) ?? null,
    setItem: async (k, v) => void disk.set(k, v),
    removeItem: async (k) => void disk.delete(k),
  });
  await restore(read);
  const again = await restore(read);
  const names = (t, items) =>
    bagOf(t).map((id) => items.find((x) => x.id === id).name);
  assert.deepEqual(names(again.trip, again.items), names(saved, closet));
  const broken = JSON.parse(pack(data, new Date()));
  broken.data.trip.days[0].event = 99;
  assert.throws(() => unpack(JSON.stringify(broken)), /danificado/);
  delete broken.data.trip;
  assert.equal(unpack(JSON.stringify(broken)).data.trip, null);
});
test("a bermuda vai para o dia mais quente, não só para a praia", () => {
  const few = [
    ...many(2, "Camiseta", 0),
    item("Calça", 1),
    item("Bermuda", 1),
    item("Tênis", 4),
  ];
  const hot = [
    [30, 41, "Viagem"],
    [26, 34, "Praia"],
    [22, 27, "Viagem"],
  ].map(([low, high, name], i) => ({
    low,
    high,
    rain: 0,
    date: `0${i + 1}/01/2027`,
    event: events.indexOf(name),
  }));
  const { days } = packTrip(few, { ...initial, style: 0 }, [], hot);
  assert.ok(days[0].ids.includes("Bermuda"));
  assert.ok(days[1].ids.includes("Bermuda"));
});
test("calor forte não leva bermuda ao trabalho nem ao casamento", () => {
  const { days } = trip(["Trabalho", "Casamento"], {
    low: 30,
    high: 42,
    rain: 0,
  });
  assert.ok(days.every((d) => !d.ids.includes("Bermuda")));
});
