import { peak, type Context } from "./looks.ts";

// Saída, volta, temperatura, mínima, chuva e máxima, como aparecem nos campos.
export const typedWeather = (c: Context) =>
  [c.start, c.end, c.temp, c.low, c.rain, peak(c)].map(String);
// As escolhas na tela mudam algo do que está em uso? Digitar e voltar ao valor
// anterior deixa a origem como "Manual", o que sozinho não é uma mudança.
export function changed(
  ctx: Context,
  draft: Context,
  nums = typedWeather(ctx),
) {
  const flat = (c: Context, n: string[]) =>
    JSON.stringify([
      n,
      Object.entries({
        ...c,
        source: c.source === "Manual" ? ctx.source : c.source,
      }).sort(([a], [b]) => (a < b ? -1 : 1)),
    ]);
  return flat(draft, nums) !== flat(ctx, typedWeather(ctx));
}
