import {
  another,
  GeminiError,
  hello,
  looksRequest,
  models,
  pieceRequest,
  readLooks,
  readPiece,
  trouble,
  unwrap,
  type Asking,
  type Request,
} from "../domain/gemini.ts";

const url = "https://generativelanguage.googleapis.com/v1beta/models/";
async function send(
  model: string,
  key: string,
  text: string,
  signal: AbortSignal,
) {
  // A chave vai no cabeçalho, nunca no endereço.
  const res = await fetch(url + model + ":generateContent", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: text,
    signal,
  }).catch(() => {
    throw new GeminiError(signal.aborted ? "slow" : "offline");
  });
  const body = await res.json().catch(() => {
    if (signal.aborted) throw new GeminiError("slow");
    return null;
  });
  if (!res.ok) throw new GeminiError(trouble(res.status, body));
  return unwrap(body);
}
// `wait` vale para o pedido inteiro, com os dois modelos.
async function ask(key: string, body: Request, wait: number) {
  // Um caractere estranho faria o próprio fetch falhar, como se faltasse rede.
  if (!/^[\x21-\x7e]+$/.test(key)) throw new GeminiError("key");
  const ctl = new AbortController(),
    timer = setTimeout(() => ctl.abort(), wait),
    text = JSON.stringify(body);
  try {
    for (const model of models.slice(0, -1))
      try {
        return await send(model, key, text, ctl.signal);
      } catch (error) {
        if (!(error instanceof GeminiError) || !another(error.kind))
          throw error;
      }
    return await send(models[models.length - 1], key, text, ctl.signal);
  } finally {
    clearTimeout(timer);
  }
}
export const check = async (key: string) => {
  await ask(key, hello(), 25000);
};
export const see = async (key: string, photo: string) =>
  readPiece(await ask(key, pieceRequest(photo), 40000));
export async function advise(key: string, asking: Asking) {
  const { body, ids } = looksRequest(asking);
  return readLooks(await ask(key, body, 75000), ids, asking);
}
