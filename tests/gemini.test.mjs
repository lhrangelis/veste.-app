import test from "node:test";
import assert from "node:assert/strict";
import {
  GeminiError,
  explain,
  looksRequest,
  models,
  most,
  pieceRequest,
  readLooks,
  readPiece,
  trouble,
  unwrap,
} from "../src/domain/gemini.ts";
import { advise, check, see } from "../src/backend/gemini.ts";
import { initial } from "../src/domain/looks.ts";
import { createSecret } from "../src/state/secret.ts";
import { pack, unpack } from "../src/state/backup.ts";
import { clean, createStore } from "../src/state/store.ts";

const photo = "data:image/jpeg;base64,QUJD";
const piece = (id, name, category, extra = {}) => ({
  id,
  name,
  category,
  status: 0,
  color: "Preto",
  style: 0,
  warm: 1,
  formal: 0,
  rain: false,
  liked: false,
  photo,
  ...extra,
});
const items = [
  piece("a", "Camiseta", 0),
  piece("b", "Calça", 1),
  piece("c", "Tênis", 4),
  piece("d", "Vestido", 3),
  piece("e", "Jaqueta", 2),
  piece("f", "Suja", 0, { status: 1 }),
];
const asking = (extra = {}) => ({
  items,
  ctx: { ...initial, city: "Cidade Secreta" },
  history: [],
  now: new Date(2026, 11, 31),
  shown: [],
  ...extra,
});
const codes = (ids, ...list) => list.map((id) => "P" + (ids.indexOf(id) + 1));
const good = {
  found: true,
  name: "Camiseta  do Brasil",
  category: "Parte de cima",
  color: "Amarelo",
  detail: "gola verde",
  style: "Esportivo",
  formal: "Casual",
  warm: "Leve",
  rain: false,
};
const reply = (value, finishReason = "STOP") => ({
  candidates: [
    {
      finishReason,
      content: {
        parts: [
          { text: "pensando", thought: true },
          { text: JSON.stringify(value) },
        ],
      },
    },
  ],
});
const kind = (k) => (e) => e instanceof GeminiError && e.kind === k;
// Troca o fetch por respostas prontas, uma por chamada.
async function online(answers, run) {
  const real = globalThis.fetch,
    calls = [];
  globalThis.fetch = async (url, options) => {
    calls.push({ url, ...options });
    const [status, body] = answers.shift();
    if (!status) throw new TypeError("rede");
    return {
      ok: status < 400,
      status,
      json: async () => {
        if (body === undefined) throw new SyntaxError("html");
        return body;
      },
    };
  };
  try {
    return { result: await run().catch((e) => e), calls };
  } finally {
    globalThis.fetch = real;
  }
}

test("a peça vista pelo Gemini vira os campos do cadastro", () => {
  assert.deepEqual(readPiece(good), {
    name: "Camiseta do Brasil",
    category: 0,
    color: "Amarelo",
    detail: "gola verde",
    style: 3,
    formal: 0,
    warm: 0,
    rain: false,
  });
  assert.equal(readPiece({ ...good, found: false }), null);
});
test("um valor fora das listas não entra no armário", () => {
  for (const bad of [
    null,
    [],
    {},
    { ...good, category: "Bolsa" },
    { ...good, name: " " },
    { ...good, warm: 2 },
  ])
    assert.throws(() => readPiece(bad), kind("reply"));
});
test("o pedido da peça leva a foto real", () => {
  const { contents } = pieceRequest(photo);
  assert.deepEqual(contents[0].parts[0], {
    inlineData: { mimeType: "image/jpeg", data: "QUJD" },
  });
  assert.throws(() => pieceRequest(""), GeminiError);
});
test("nome e cidade da pessoa não entram no pedido", () => {
  const { body } = looksRequest(asking());
  assert.ok(!JSON.stringify(body).includes("Cidade Secreta"));
});
test("só peças disponíveis são oferecidas, com foto", () => {
  const { body, ids } = looksRequest(
    asking({ ctx: { ...initial, avoid: "jaqueta" } }),
  );
  assert.deepEqual([...ids].sort(), ["a", "b", "c", "d"]);
  const parts = body.contents[0].parts;
  assert.equal(parts.filter((p) => p.inlineData).length, 4);
  // O código da foto é o mesmo da lista.
  assert.equal(parts[1].text, "Foto da P1:");
});
test("armário grande respeita os limites e mantém a peça fixada", () => {
  const many = [
    ...Array.from({ length: 260 }, (_, n) =>
      piece("x" + n, "Camiseta " + n, 0, { liked: true }),
    ),
    ...items,
    piece("z", "Bermuda", 1, { photo: "" }),
  ];
  const { body, ids } = looksRequest(
    asking({ items: many, ctx: { ...initial, locks: ["x259"] } }),
  );
  assert.equal(ids.length, most.pieces);
  for (const id of ["x259", "b", "c", "d", "z"]) assert.ok(ids.includes(id));
  const photos = body.contents[0].parts.filter((p) => p.inlineData);
  assert.equal(photos.length, most.photos);
  assert.match(body.contents[0].parts[0].text, /Camiseta 259;.*OBRIGATÓRIA/);
  const heavy = "data:image/png;base64," + "A".repeat(most.size / 2);
  const big = looksRequest(
    asking({ items: items.map((x) => ({ ...x, photo: heavy })) }),
  );
  assert.equal(
    big.body.contents[0].parts.filter((p) => p.inlineData).length,
    1,
  );
});
test("o look volta na ordem do app, sem códigos no motivo", () => {
  const ask = asking(),
    { ids } = looksRequest(ask),
    [shoe, top, bottom] = codes(ids, "c", "a", "b");
  const found = readLooks(
    { looks: [{ pieces: [shoe, top, bottom], reason: top + " combina." }] },
    ids,
    ask,
  );
  assert.deepEqual(found, [
    { ids: ["a", "b", "c"], reason: "Camiseta combina." },
  ]);
});
test("looks que não dá para vestir são descartados", () => {
  const history = [{ action: "no", date: "30/12/2026", ids: ["c", "d"] }],
    ask = asking({ history, shown: [["a", "b", "c"]] }),
    { ids } = looksRequest(ask),
    look = (...list) => ({ pieces: codes(ids, ...list), reason: "x" });
  const looks = [
    look("a", "b"), // sem calçado
    look("a", "c"), // sem parte de baixo
    look("a", "b", "d", "c"), // vestido por cima de tudo
    look("f", "b", "c"), // na lavanderia
    { pieces: ["P99", "P1"], reason: "x" }, // inventada
    { pieces: null },
    null,
    look("d", "c"), // recusado
    look("b", "a", "c"), // já mostrado
    look("a", "b", "e", "c"),
    look("e", "a", "b", "c"), // repetido
  ];
  assert.deepEqual(
    readLooks({ looks }, ids, ask).map((x) => x.ids),
    [["a", "b", "e", "c"]],
  );
  assert.throws(() => readLooks({}, ids, ask), kind("reply"));
});
test("a peça fixada precisa estar no look", () => {
  const ask = asking({ ctx: { ...initial, locks: ["d"] } }),
    { ids } = looksRequest(ask);
  const looks = [
    ["a", "b", "c"],
    ["d", "c"],
  ].map((x) => ({
    pieces: codes(ids, ...x),
    reason: "",
  }));
  const found = readLooks({ looks }, ids, ask);
  assert.deepEqual(found, [{ ids: ["d", "c"], reason: "Sugestão do Gemini." }]);
});
test("cada falha do Google vira uma orientação própria", () => {
  // Formato real, conferido no servidor com uma chave falsa.
  const invalid = [
    {
      error: {
        code: 400,
        message: "API key not valid. Please pass a valid API key.",
        status: "INVALID_ARGUMENT",
        details: [{ reason: "API_KEY_INVALID" }],
      },
    },
  ];
  assert.equal(trouble(400, invalid), "key");
  assert.equal(trouble(400, invalid[0]), "key");
  assert.equal(trouble(401, { error: { code: "authentication" } }), "key");
  assert.equal(
    trouble(400, {
      error: {
        status: "FAILED_PRECONDITION",
        message: "User location is not supported for the API use.",
      },
    }),
    "region",
  );
  assert.equal(trouble(403, null), "denied");
  assert.equal(trouble(429, undefined), "limit");
  assert.equal(trouble(503, null), "busy");
  assert.equal(trouble(400, { error: { message: "campo" } }), "reply");
  assert.match(explain(new GeminiError("limit")), /limite gratuito/);
  assert.match(explain(new Error("outro")), /não entendeu/);
});
test("resposta bloqueada, cortada ou vazia não passa", () => {
  assert.deepEqual(unwrap(reply({ a: 1 })), { a: 1 });
  assert.throws(
    () => unwrap({ promptFeedback: { blockReason: "SAFETY" } }),
    kind("blocked"),
  );
  assert.throws(() => unwrap(reply({}, "IMAGE_SAFETY")), kind("blocked"));
  for (const bad of [
    null,
    {},
    { candidates: [] },
    {
      candidates: [
        { finishReason: "MAX_TOKENS", content: { parts: [{ text: '{"a":' }] } },
      ],
    },
  ])
    assert.throws(() => unwrap(bad), kind("reply"));
});
test("a chave vai no cabeçalho, nunca no endereço ou no corpo", async () => {
  const { result, calls } = await online([[200, reply(good)]], () =>
    see("CHAVE-1", photo),
  );
  assert.equal(result.category, 0);
  assert.equal(calls[0].headers["x-goog-api-key"], "CHAVE-1");
  assert.ok(!(calls[0].url + calls[0].body).includes("CHAVE-1"));
  assert.match(
    calls[0].url,
    /^https:\/\/generativelanguage\.googleapis\.com\//,
  );
});
test("no limite ou fora do ar, o segundo modelo atende", async () => {
  for (const status of [429, 503, 404]) {
    const { result, calls } = await online(
      [
        [status, {}],
        [200, reply(good)],
      ],
      () => see("k", photo),
    );
    assert.equal(result.name, "Camiseta do Brasil");
    assert.deepEqual(
      calls.map((c) => models.findIndex((m) => c.url.includes(m + ":"))),
      [0, 1],
    );
  }
  const { result } = await online(
    [
      [429, {}],
      [429, {}],
    ],
    () => see("k", photo),
  );
  assert.equal(result.kind, "limit");
});
test("chave errada, sem permissão ou falta de rede não insistem", async () => {
  for (const [answer, expected] of [
    [[401, {}], "key"],
    [[0], "offline"],
    [[403, {}], "denied"],
  ]) {
    const { result, calls } = await online([answer], () => check("k"));
    assert.equal(result.kind, expected);
    assert.equal(calls.length, 1);
  }
  const { result, calls } = await online([], () =>
    check("chave com acentuação"),
  );
  assert.equal(result.kind, "key");
  assert.equal(calls.length, 0);
});
// Cada modelo responde no instante dado, ou só quando o pedido é cancelado.
async function clocked(t, delays, run) {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const real = globalThis.fetch,
    calls = [];
  let now = 0;
  globalThis.fetch = (url, { signal }) => {
    const n = calls.push({ at: now, signal }) - 1;
    return new Promise((resolve, reject) => {
      signal.addEventListener("abort", () => reject(Error("cancelado")));
      if (delays[n] === undefined) return;
      const [wait, status, body] = delays[n];
      setTimeout(
        () => resolve({ ok: status < 400, status, json: async () => body }),
        wait,
      );
    });
  };
  try {
    let result;
    const job = run().then(
      (x) => (result = x),
      (e) => (result = e),
    );
    while (result === undefined && now < 100000) {
      t.mock.timers.tick(1000);
      now += 1000;
      for (let i = 0; i < 12; i++) await Promise.resolve();
    }
    await job;
    return { result, calls, now };
  } finally {
    globalThis.fetch = real;
  }
}
test("se o primeiro modelo trava, o segundo entra e responde", async (t) => {
  const { result, calls, now } = await clocked(
    t,
    [undefined, [3000, 200, reply(good)]],
    () => see("k", photo),
  );
  assert.equal(result.name, "Camiseta do Brasil");
  assert.equal(calls.length, 2);
  assert.ok(now <= 16000, "levou " + now);
  // O pedido que travou é cancelado.
  assert.ok(calls[0].signal.aborted);
});
test("o primeiro ainda vale se chegar depois de o segundo falhar", async (t) => {
  const { result, calls } = await clocked(
    t,
    [
      [20000, 200, reply(good)],
      [1000, 429, {}],
    ],
    () => see("k", photo),
  );
  assert.equal(result.name, "Camiseta do Brasil");
  assert.equal(calls.length, 2);
});
test("com os dois travados, o prazo acaba e o aviso conta o que houve", async (t) => {
  const { result, now } = await clocked(t, [], () => see("k", photo));
  assert.equal(result.kind, "slow");
  assert.ok(now <= 46000);
  assert.match(
    explain(result),
    /demorou demais.*3\.8-flash demorou, 3\.5-flash-lite demorou/,
  );
});
test("uma resposta sem sentido passa a vez, e o limite é o que se conta", async () => {
  const cut = { candidates: [{ finishReason: "MAX_TOKENS" }] };
  const ok = await online(
    [
      [200, cut],
      [200, reply(good)],
    ],
    () => see("k", photo),
  );
  assert.equal(ok.result.name, "Camiseta do Brasil");
  const bad = await online(
    [
      [429, {}],
      [503, {}],
    ],
    () => see("k", photo),
  );
  assert.equal(bad.result.kind, "limit");
  assert.match(explain(bad.result), /no limite, 3\.5-flash-lite ocupado/);
});
test("o pedido de looks vai e volta inteiro", async () => {
  const ask = asking(),
    { ids } = looksRequest(ask);
  const { result } = await online(
    [
      [
        200,
        reply({
          looks: [{ pieces: codes(ids, "d", "c"), reason: "Leve para hoje." }],
        }),
      ],
    ],
    () => advise("k", ask),
  );
  assert.deepEqual(result, [{ ids: ["d", "c"], reason: "Leve para hoje." }]);
});
test("a chave fica fora dos dados e do backup, e pode ser apagada", async () => {
  const disk = new Map(),
    storage = {
      getItem: async (k) => disk.get(k) ?? null,
      setItem: async (k, v) => void disk.set(k, v),
      removeItem: async (k) => void disk.delete(k),
    },
    secret = createSecret(storage),
    store = createStore(storage);
  assert.equal(await secret.read(), "");
  await secret.keep("CHAVE-1");
  await store.save({ ...clean, name: "Ana" });
  const data = await store.read();
  assert.ok(!pack(data, new Date()).includes("CHAVE-1"));
  await store.restore({ ...clean, name: "Bia" });
  assert.equal(await secret.read(), "CHAVE-1");
  await secret.forget();
  assert.equal(await secret.read(), "");
});
test("os detalhes da peça entram no backup", () => {
  const data = {
    ...clean,
    name: "Ana",
    items: [piece("a", "Camiseta", 0, { detail: "listrada" })],
  };
  assert.equal(unpack(pack(data, new Date())).data.items[0].detail, "listrada");
  data.items[0].detail = 3;
  assert.throws(() => unpack(pack(data, new Date())));
});
