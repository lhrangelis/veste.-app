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
  worst,
  type Asking,
  type Failure,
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
// O primeiro modelo tem `lead` para responder. Se demorar ou falhar, o segundo
// entra, sem cancelar o primeiro. Vale a primeira resposta boa, até `wait`.
async function ask(key: string, body: Request, lead: number, wait: number) {
  // Um caractere estranho faria o próprio fetch falhar, como se faltasse rede.
  if (!/^[\x21-\x7e]+$/.test(key)) throw new GeminiError("key");
  const ctl = new AbortController(),
    text = JSON.stringify(body),
    timers = [setTimeout(() => ctl.abort(), wait)],
    failed: Failure[] = [];
  let next = 0;
  try {
    return await new Promise<unknown>((resolve, reject) => {
      function start() {
        const model = models[next++];
        if (!model) return;
        timers.push(setTimeout(start, lead));
        send(model, key, text, ctl.signal).then(resolve, (error: unknown) => {
          const kind = error instanceof GeminiError ? error.kind : "reply";
          failed.push({ model, kind });
          if (!another(kind) || failed.length === models.length)
            reject(worst(failed));
          else if (!ctl.signal.aborted && next === failed.length) start();
        });
      }
      start();
    });
  } finally {
    timers.forEach(clearTimeout);
    ctl.abort();
  }
}
export const check = async (key: string) => {
  await ask(key, hello(), 10000, 30000);
};
export const see = async (key: string, photo: string) =>
  readPiece(await ask(key, pieceRequest(photo), 12000, 45000));
export async function advise(key: string, asking: Asking) {
  const { body, ids } = looksRequest(asking);
  return readLooks(await ask(key, body, 25000, 80000), ids, asking);
}
