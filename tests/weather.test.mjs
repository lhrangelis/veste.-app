import test from "node:test";
import assert from "node:assert/strict";
import { explain, forecast, tripForecast } from "../src/backend/weather.ts";
import { initial } from "../src/domain/looks.ts";

async function message(answer, city = "Xyzqwkj", run = forecast) {
  const real = globalThis.fetch;
  globalThis.fetch = answer;
  try {
    await (run === forecast
      ? forecast({ ...initial, city })
      : tripForecast(city, ["2026-12-30"]));
    return "";
  } catch (error) {
    return explain(error, "digite");
  } finally {
    globalThis.fetch = real;
  }
}
const json =
  (body, ok = true) =>
  async () => ({ ok, json: async () => body });

test("sem internet e cidade desconhecida têm mensagens diferentes", async () => {
  const offline = async () => {
    throw new TypeError("Network request failed");
  };
  assert.match(await message(offline), /Sem conexão.*ou digite\.$/);
  assert.match(await message(offline, "Natal", tripForecast), /Sem conexão/);
  assert.match(await message(json({})), /Não encontrei “Xyzqwkj” no Brasil/);
});
test("serviço com erro ou resposta incompleta não culpa a cidade", async () => {
  assert.match(await message(json({}, false)), /serviço de previsão/);
  const broken = async () => ({
    ok: true,
    json: async () => {
      throw new SyntaxError("cortado");
    },
  });
  assert.match(await message(broken), /serviço de previsão/);
  assert.match(
    await message(
      json({ results: [{ name: "Natal", latitude: 1, longitude: 1 }] }),
    ),
    /serviço de previsão/,
  );
});
test("cidade em branco nem consulta", async () => {
  let calls = 0;
  const text = await message(async () => calls++, " ");
  assert.match(text, /^Informe a cidade ou digite/);
  assert.equal(calls, 0);
});
