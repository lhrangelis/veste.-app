import test from "node:test";
import assert from "node:assert/strict";
import { choose, parse } from "../src/domain/places.ts";
import { cities, explain, forecast } from "../src/backend/weather.ts";
import { initial } from "../src/domain/looks.ts";
const place = (name, admin1, population, admin2 = name, latitude = 0) => ({
  name,
  admin1,
  admin2,
  population,
  latitude,
  longitude: 0,
});
const santa = [
  place("Santa Maria", "Rio Grande do Sul", 271735, undefined, 1),
  place("Santa Maria", "Distrito Federal", 116622, "Brasília", 2),
  place("Taguatinga", "Tocantins", 13711),
  place("Santa Maria", "Maranhão", undefined, "Balsas", 3),
  place("Santa Maria", "Maranhão", undefined, "Balsas", 4),
  place("Santa Maria", "Maranhão", undefined, "Açailândia", 5),
];
const labels = (text, list = santa) => choose(text, list).map((x) => x.label);

test("lê cidade e estado nas grafias usuais", () => {
  for (const text of [
    "Santa Maria • Rio Grande do Sul",
    "Santa Maria, RS",
    "Santa Maria - rs",
    "Santa Maria/RS",
    "Santa Maria (RS)",
  ])
    assert.deepEqual(
      parse(text),
      { city: "Santa Maria", state: "Rio Grande do Sul", town: "" },
      text,
    );
  assert.equal(parse("Xique-Xique").city, "Xique-Xique");
});
test("pergunta só quando há mais de uma cidade com o nome", () => {
  assert.deepEqual(labels("santa maria"), [
    "Santa Maria • Rio Grande do Sul",
    "Santa Maria • Distrito Federal",
  ]);
  const curitiba = [
    place("Curitiba", "Paraná", 1948626),
    place("Curitiba", "Rio de Janeiro", undefined, "Cambuci"),
  ];
  assert.deepEqual(labels("Curitiba", curitiba), ["Curitiba • Paraná"]);
  assert.deepEqual(labels("Curitiba, RJ", curitiba), [
    "Curitiba • Rio de Janeiro",
  ]);
});
test("o município separa lugares do mesmo estado", () => {
  assert.deepEqual(labels("Santa Maria, MA"), [
    "Santa Maria • Maranhão • Balsas",
    "Santa Maria • Maranhão • Açailândia",
  ]);
});
test("cada nome oferecido leva de volta ao mesmo lugar", () => {
  for (const text of ["Santa Maria", "Santa Maria, MA"])
    for (const x of choose(text, santa)) {
      const again = choose(x.label, santa);
      assert.equal(again.length, 1);
      assert.equal(again[0].place, x.place);
      assert.equal(again[0].label, x.label);
    }
});
test("estado sem a cidade não usa outra, e apelido continua valendo", () => {
  assert.deepEqual(labels("Santa Maria, SP"), []);
  assert.deepEqual(
    labels("Floripa", [place("Florianópolis", "Santa Catarina", 500000)]),
    ["Florianópolis • Santa Catarina"],
  );
});
test("a consulta devolve as opções e usa o lugar escolhido", async () => {
  const real = globalThis.fetch,
    asked = [];
  globalThis.fetch = async (url) => {
    asked.push(url);
    return {
      ok: true,
      json: async () =>
        url.includes("geocoding") ? { results: santa } : { broken: true },
    };
  };
  try {
    const run = (city) =>
      forecast({ ...initial, city }).then(
        () => null,
        (e) => e,
      );
    const many = await run("Santa Maria");
    assert.equal(cities(many).length, 2);
    assert.match(explain(many, "digite"), /mais de uma cidade “Santa Maria”/);
    await run(cities(many)[1]);
    assert.match(asked.at(-1), /latitude=2&/);
    assert.match(
      explain(await run("Santa Maria, SP"), "digite"),
      /Não encontrei “Santa Maria, SP”/,
    );
  } finally {
    globalThis.fetch = real;
  }
});
