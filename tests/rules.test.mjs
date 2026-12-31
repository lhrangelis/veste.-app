import test from "node:test";
import assert from "node:assert/strict";
import * as engine from "../src/domain/looks.ts";
import { interval } from "../src/backend/weather.ts";
const { rank, initial, events, categories, called, key } = engine;
const item = (name, category, other = {}) => ({
  id: name,
  name,
  category,
  color: "Preto",
  status: 0,
  warm: 1,
  formal: 0,
  style: 0,
  rain: false,
  liked: false,
  photo: "",
  ...other,
});
// Peça com os valores que o cadastro sugere para o nome.
const added = (name, category, other = {}) =>
  item(name, category, { ...engine.traits(name, category), ...other });
const basic = [item("Camiseta", 0), item("Calça", 1), item("Tênis", 4)];
const looks = (items, options = {}, history = []) =>
  rank(items, { ...initial, style: 0, ...options }, history).looks;
const first = (items, options) => looks(items, options)[0].ids;
const event = (name) => {
  assert.ok(events.includes(name));
  return { event: events.indexOf(name) };
};
const allowed = (avoid, name, color = "Preto") =>
  looks([item(name, 0, { color }), basic[1], basic[2]], { avoid }).length > 0;

// 1. Pico de calor entre a saída e a volta.
const time = Array.from({ length: 48 }, (_, i) =>
  new Date(Date.UTC(2026, 11, 1, i)).toISOString().slice(0, 16),
);
const forecast = (degrees) =>
  interval(
    {
      current: { time: time[6], temperature_2m: 16 },
      hourly: {
        time,
        apparent_temperature: time.map((_, i) => degrees(i % 24)),
        precipitation_probability: time.map(() => 0),
      },
    },
    8,
    18,
  );
test("a previsão guarda a máxima do período, só até a volta", () => {
  const r = forecast((h) => (h === 14 ? 33 : h === 20 ? 40 : 16));
  assert.deepEqual([r.temp, r.low, r.high], [16, 16, 33]);
});
test("um pico de calor no meio do dia prioriza peças leves", () => {
  const stock = [
    item("Moletom", 0, { warm: 2 }),
    item("Regata", 0, { warm: 0 }),
    item("Camisa", 0),
    item("Casaco", 2, { warm: 2 }),
    basic[1],
    basic[2],
  ];
  const day = { temp: 16, low: 16, start: 8, end: 18 };
  const [look] = looks(stock, { ...day, high: 33 });
  assert.ok(look.ids.includes("Regata"));
  assert.ok(look.ids.includes("Casaco"), "a saída fria continua com camada");
  assert.match(look.reason, /33°/);
  assert.ok(!first(stock, { ...day, high: 17 }).includes("Regata"));
});
test("contexto salvo antes da máxima continua valendo", () => {
  const stock = [item("Suéter fino", 0, { warm: 2 }), ...basic];
  stock.push(item("Regata", 0, { warm: 0 }));
  assert.ok(first(stock, { temp: 30, low: 28 }).includes("Regata"));
  assert.doesNotMatch(looks(stock)[0].reason, /undefined|NaN/);
});

// 2. Nunca sugerir.
test("bloqueio compara palavras inteiras", () => {
  for (const [avoid, name, color] of [
    ["Lã", "Blazer"],
    ["Lã", "Camiseta", "Laranja"],
    ["Rosa", "Camiseta rosada"],
    ["Camisa", "Camiseta"],
    ["", "Camiseta"],
    [" , ", "Camiseta"],
  ])
    assert.ok(allowed(avoid, name, color), avoid + " × " + name);
});
test("bloqueio aceita acento, plural, gênero da cor e expressão", () => {
  for (const [avoid, name, color] of [
    ["Lã", "Suéter de lã"],
    ["la", "Suéter de lã"],
    ["TENIS", "Tênis"],
    ["Camisetas", "Camiseta"],
    ["Camiseta", "Camisetas"],
    ["Blusões", "Blusão"],
    ["Amarelo", "Camisa amarela"],
    ["Azul", "Camisa", "Azul-marinho"],
    ["gola alta", "Blusa de gola alta"],
    ["Lã, amarelo", "Camisa", "Amarelo"],
  ])
    assert.ok(!allowed(avoid, name, color), avoid + " × " + name);
  assert.ok(allowed("gola alta", "Blusa alta de gola"));
});

// 3. Ocasiões. Nomes que o reconhecimento sugere, sem edição manual.
const closet = () => [
  added("Camiseta", 0),
  added("Camisa", 0),
  added("Calça", 1),
  added("Bermuda", 1),
  added("Vestido", 3),
  added("Tênis", 4),
  added("Sandália", 4),
  added("Bota", 4),
];
const warmDay = { temp: 25, low: 22, high: 27 };
test("academia, praia e barzinho têm sugestões próprias", () => {
  const best = (name) => first(closet(), { ...warmDay, ...event(name) });
  const gym = best("Academia"),
    beach = best("Praia"),
    bar = best("Barzinho");
  assert.deepEqual(gym, ["Camiseta", "Bermuda", "Tênis"]);
  assert.ok(beach.includes("Sandália"));
  assert.ok(!bar.includes("Bermuda") && !bar.includes("Sandália"));
  assert.equal(new Set([gym, beach, bar].map(engine.key)).size, 3);
});
test("a ocasião orienta, mas não esconde a única opção", () => {
  const only = [item("Camisa", 0), item("Calça jeans", 1), item("Bota", 4)];
  events.forEach((_, i) => assert.equal(looks(only, { event: i }).length, 1));
});
test("acessório que não combina com a ocasião fica de fora", () => {
  const stock = [...basic, item("Gravata", 5)];
  assert.ok(!first(stock, event("Academia")).includes("Gravata"));
  assert.ok(first(stock, event("Casamento")).includes("Gravata"));
  assert.ok(
    first(stock, { ...event("Academia"), locks: ["Gravata"] }).includes(
      "Gravata",
    ),
  );
});

// 4. O motivo descreve o look, não só a ocasião.
test("avisa quando as peças são mais casuais que a ocasião", () => {
  const [casual] = looks(basic, event("Casamento"));
  assert.doesNotMatch(casual.reason, /Casamento · formal/);
  assert.match(casual.reason, /mais casuais.*Camiseta, Calça, Tênis/);
  const smart = basic.map((x) => ({ ...x, formal: 2 }));
  assert.match(
    looks(smart, event("Casamento"))[0].reason,
    /^Casamento · formal\./,
  );
  assert.doesNotMatch(looks(smart, event("Casamento"))[0].reason, /casuais/);
  const mixed = [smart[0], smart[1], basic[2]];
  assert.match(
    looks(mixed, event("Casamento"))[0].reason,
    /mais casuais[^.]*: Tênis\./,
  );
});

// 5. Valores iniciais do cadastro.
test("o tipo da peça define aquecimento e formalidade iniciais", () => {
  const is = (name, category, warm, formal) =>
    assert.deepEqual(
      engine.traits(name, category),
      { warm, formal, rain: false },
      name,
    );
  is("Bermuda", 1, 0, 0);
  is("Camiseta", 0, 0, 0);
  is("Camisa", 0, 1, 1);
  is("Camisa social", 0, 1, 2);
  is("Calça", 1, 1, 0);
  is("Calça de moletom", 1, 2, 0);
  is("Calça de linho", 1, 0, 0);
  is("Casaco", 2, 2, 1);
  is("Bota", 4, 2, 1);
  // Sem nome conhecido, vale o padrão de cada categoria.
  categories.forEach((_, i) => is("", i, i === 2 ? 2 : 1, 0));
  is("", -1, 1, 0);
});
test("no frio, a calça vem antes da bermuda", () => {
  const stock = [
    added("Bermuda", 1),
    added("Camiseta", 0),
    added("Calça", 1),
    added("Tênis", 4),
  ];
  assert.ok(first(stock, { temp: 10, low: 8 }).includes("Calça"));
  assert.ok(first(stock, { temp: 30, low: 26 }).includes("Bermuda"));
});
test("a cor não se repete quando já está no nome", () => {
  const say = (name, color) => called({ name, color });
  assert.equal(say("Camiseta preta", "Preto"), "Camiseta preta");
  assert.equal(say("Tênis brancos", "Branco"), "Tênis brancos");
  assert.equal(say("Camiseta", "Preto"), "Camiseta Preto");
  assert.equal(say("Blazer", ""), "Blazer");
  assert.equal(say("Calça pretinha", "Preto"), "Calça pretinha Preto");
});
test("favoritar mantém o look entre as sugestões, com o mesmo motivo", () => {
  const stock = ["Camiseta", "Camisa", "Regata"]
    .map((n) => added(n, 0))
    .concat(added("Calça", 1), added("Bermuda", 1), added("Tênis", 4));
  const before = rank(stock, initial, []).looks;
  for (const look of before) {
    const fav = [{ action: "fav", ids: look.ids, date: "29/12/2026" }];
    const after = rank(stock, initial, fav).looks;
    const same = after.find((x) => key(x.ids) === key(look.ids));
    assert.equal(same?.reason, look.reason);
  }
});
test("reconhece nomes comuns no cadastro", () => {
  const { traits, warms, formals } = engine;
  const say = (name, category = 0) => {
    const { warm, formal } = traits(name, category);
    return warms[warm] + " " + formals[formal];
  };
  const expected = {
    Scarpin: "Médio Formal",
    Oxford: "Médio Arrumado",
    "Calça de alfaiataria": "Médio Arrumado",
    "Blusa de tricô": "Quente Casual",
    "Blusa de frio": "Quente Casual",
    Cropped: "Leve Casual",
    "Camisa polo": "Leve Arrumado",
    "Camiseta manga longa": "Médio Casual",
    "Camisa de manga curta": "Leve Arrumado",
    Coturno: "Quente Casual",
    Rasteirinhas: "Leve Casual",
    // Nomes que já funcionavam.
    Camiseta: "Leve Casual",
    "Camisa social": "Médio Formal",
    "Suéter de lã": "Quente Arrumado",
    "Calça jeans": "Médio Casual",
  };
  for (const [name, value] of Object.entries(expected))
    assert.equal(say(name), value, name);
  assert.equal(say("Cardigã", 2), "Médio Arrumado");
  assert.equal(say("Jaqueta corta-vento", 2), "Médio Casual");
  assert.equal(say("Jaqueta", 2), "Quente Casual");
});
test("marca como resistente à chuva só o que o nome garante", () => {
  for (const name of ["Capa de chuva", "Galochas", "Jaqueta impermeável"])
    assert.ok(engine.traits(name, 2).rain, name);
  for (const name of ["Jaqueta de couro", "Tênis", "Capa", "Bota"])
    assert.ok(!engine.traits(name, 2).rain, name);
});
test("ocasiões reconhecem os nomes novos", () => {
  const party = [
    added("Vestido", 3),
    added("Papete", 4),
    added("Scarpin", 4),
    added("Tênis", 4),
  ];
  assert.ok(first(party, event("Casamento")).includes("Scarpin"));
  assert.ok(first(party, event("Praia")).includes("Papete"));
});
