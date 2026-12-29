import test from "node:test";
import assert from "node:assert/strict";
import { mismatch, pending } from "../src/domain/outlook.ts";
import { planForecast } from "../src/backend/weather.ts";
import { clean } from "../src/state/store.ts";
import { pack, unpack } from "../src/state/backup.ts";
const item = (name, category, other = {}) => ({
  name,
  category,
  warm: 1,
  rain: false,
  ...other,
});
const base = [item("Camisa", 0), item("Calça", 1), item("Tênis", 4)];
const warn = (pieces, low, high, rain = 0, comfort = 0) =>
  mismatch(pieces, { low, high, rain }, comfort).join(" ");
const plan = (date, ids = ["a"]) => ({ action: "plan", date, ids });
const now = new Date(2026, 11, 29, 15);

test("avisa só o que não combina com o dia", () => {
  assert.equal(warn(base, 20, 26), "");
  assert.match(warn(base, 14, 20), /Pode fazer 14° e falta uma camada/);
  const thin = [...base, item("Cardigã", 2)];
  assert.equal(warn(thin, 14, 20), "");
  assert.match(warn(thin, 8, 15), /Cardigã pode não bastar/);
  assert.match(
    warn([...base, item("Suéter", 0, { warm: 2 })], 22, 31),
    /chegar a 31°. Peça quente: Suéter\./,
  );
  assert.match(warn(base, 20, 26, 70), /Chuva de 70%/);
  assert.equal(
    warn([...base, item("Bota", 4, { rain: true })], 20, 26, 70),
    "",
  );
});
test("a sensação térmica do perfil muda o aviso", () => {
  assert.match(warn(base, 21, 26, 0, -1), /falta uma camada/);
  assert.equal(warn(base, 21, 26, 0, 1), "");
});
test("consulta só o que a previsão alcança, no destino da viagem", () => {
  const trip = { city: "Natal", days: [{ date: "31/12/2026", ids: ["n"] }] };
  const list = pending(
    [
      plan("29/12/2026"),
      plan("28/12/2026"),
      plan("13/01/2027"),
      plan("14/01/2027"),
      plan("31/12/2026", ["n"]),
      plan("31/12/2026", ["outro"]),
      { ...plan("30/12/2026"), action: "use" },
    ],
    trip,
    "Curitiba",
    now,
  );
  assert.deepEqual(list, [
    { city: "Curitiba", dates: ["29/12/2026", "13/01/2027", "31/12/2026"] },
    { city: "Natal", dates: ["31/12/2026"] },
  ]);
  assert.deepEqual(pending([plan("30/12/2026")], null, "", now), []);
});
test("um dia sem previsão não derruba os outros", async () => {
  const real = globalThis.fetch;
  const time = Array.from(
    { length: 24 },
    (_, h) => "2026-12-30T" + String(h).padStart(2, "0") + ":00",
  );
  globalThis.fetch = async (url) => ({
    ok: true,
    json: async () =>
      url.includes("geocoding")
        ? { results: [{ name: "Natal", admin1: "Rio Grande do Norte" }] }
        : {
            hourly: {
              time,
              apparent_temperature: time.map((_, h) => 10 + h),
              precipitation_probability: time.map(() => 40),
            },
          },
  });
  try {
    assert.deepEqual(
      await planForecast("Natal", ["30/12/2026", "31/12/2026"]),
      [
        {
          low: 18,
          high: 32,
          rain: 40,
          date: "30/12/2026",
          city: "Natal • Rio Grande do Norte",
        },
      ],
    );
  } finally {
    globalThis.fetch = real;
  }
});
test("o backup leva a previsão e recusa uma danificada", () => {
  const day = { date: "30/12/2026", city: "Natal", low: 1, high: 2, rain: 3 };
  const data = { ...clean, name: "Ravi", outlook: { saved: 1, days: [day] } };
  assert.deepEqual(unpack(pack(data, now)).data.outlook, data.outlook);
  data.outlook = { saved: 1, days: [{ ...day, low: "frio" }] };
  assert.throws(() => unpack(pack(data, now)), /danificado/);
  const { outlook, ...old } = clean;
  assert.equal(
    unpack(pack({ ...old, name: "Ravi" }, now)).data.outlook,
    null,
    String(outlook),
  );
});
