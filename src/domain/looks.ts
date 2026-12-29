import { blocker, guide, matcher, normalized } from "./rules.ts";
export { blocker, normalized, traits } from "./rules.ts";
export const categories = [
  "Parte de cima",
  "Parte de baixo",
  "Camada",
  "Peça única",
  "Calçado",
  "Acessório",
];
export const statuses = [
  "Disponível",
  "Para lavar",
  "Emprestada",
  "Indisponível",
];
export const styles = [
  "Casual",
  "Urbano",
  "Clássico",
  "Esportivo",
  "Minimalista",
];
export const events = [
  "Dia a dia",
  "Trabalho",
  "Faculdade",
  "Encontro",
  "Barzinho",
  "Balada",
  "Festa",
  "Casamento",
  "Academia",
  "Praia",
  "Passeio",
  "Viagem",
  "Jantar",
  "Evento formal",
];
const levels = ["descontraído", "arrumado", "formal"];
export type Item = {
  id: string;
  name: string;
  category: number;
  status: number;
  color: string;
  style: number;
  warm: number;
  formal: number;
  rain: boolean;
  liked: boolean;
  photo: string;
};
export type Context = {
  city: string;
  start: number;
  end: number;
  temp: number;
  low: number;
  // Máxima entre a saída e a volta. Ausente em dados anteriores à 0.1.2.
  high?: number;
  rain: number;
  source: string;
  event: number;
  style: number;
  comfort: number;
  color: string;
  avoid: string;
  // IDs das peças fixadas, no máximo uma por lugar no look.
  locks: string[];
  formal: number;
  // Como a pessoa está agora: -1 com frio, 1 com calor. Vale só em `feelDay`.
  feel: number;
  feelDay: string;
};
export type RecordLook = {
  ids: string[];
  action: "use" | "fav" | "no" | "plan";
  date: string;
};
export const initial: Context = {
  city: "",
  start: 20,
  end: 0,
  temp: 23,
  low: 17,
  rain: 10,
  source: "Manual",
  event: 0,
  style: 1,
  comfort: 0,
  color: "",
  avoid: "",
  locks: [],
  formal: 0,
  feel: 0,
  feelDay: "",
};
// Até a 0.4.0 havia uma só peça fixada, no campo `lock`.
export function readContext(saved: Partial<Context> & { lock?: string }) {
  const { lock, ...ctx } = saved;
  return { ...initial, ...ctx, locks: ctx.locks ?? (lock ? [lock] : []) };
}
// Nome com a cor, sem repetir a cor que já está no nome.
export const called = (x: Pick<Item, "name" | "color">) =>
  !x.color.trim() || matcher([x.color])(x.name)
    ? x.name
    : x.name + " " + x.color;
export const key = (ids: string[]) => [...ids].sort().join("|");
export const feelToday = (c: Context, day: string) =>
  c.feelDay === day ? c.feel : 0;
export const peak = (c: Context) => Math.max(c.temp, c.high ?? c.temp);
// Todas as combinações possíveis, com nota e motivo.
export function combine(items: Item[], ctx: Context, history: RecordLook[]) {
  const blocked = blocker(ctx.avoid),
    occasion = guide(ctx.event);
  const available = items.filter((x) => x.status === 0 && !blocked(x));
  // O que a pessoa sente agora pesa mais que a preferência do perfil.
  const shift = ctx.comfort * 4 + ctx.feel * 6;
  const cold = Math.min(ctx.temp, ctx.low) + shift;
  const hot = ctx.feel >= 0 && peak(ctx) + shift >= 24;
  // Acima de 30°, cada grau pesa contra roupa quente, até um limite. Assim o
  // calor vence o gosto da ocasião, mas não as regras de trabalho ou festa.
  const heat = ctx.feel < 0 ? 0 : Math.min(4, (peak(ctx) + shift - 30) * 0.35);
  const goal = Math.max(0, Math.min(2, occasion.formal + ctx.formal));
  const uses = history.filter((r) => r.action === "use").slice(0, 7);
  const rejected = new Set(
    history
      .filter((r) => r.action === "no")
      .slice(0, 10)
      .map((r) => key(r.ids)),
  );
  const favorites = history.filter((r) => r.action === "fav");
  const fixed = (x: Item) => ctx.locks.includes(x.id);
  if (!ctx.locks.every((id) => available.some((x) => x.id === id)))
    return {
      message:
        "Uma peça fixada está indisponível ou bloqueada. Retire a fixação.",
      options: [],
    };
  const notes = new Map<string, number>();
  // Lida milhares de vezes por conta. Calcular uma vez por peça.
  const quality = (x: Item) => {
    let n = notes.get(x.id);
    if (n === undefined) notes.set(x.id, (n = judge(x)));
    return n;
  };
  function judge(x: Item) {
    const target =
      x.category === 2 ? (cold < 12 ? 2 : 1) : hot ? 0 : cold < 13 ? 2 : 1;
    return (
      10 -
      3 * Math.abs(goal - x.formal) -
      (ctx.feel ? 4 : 2) * Math.abs(x.warm - target) -
      ([0, 1, 3].includes(x.category) ? Math.max(0, heat) * x.warm : 0) +
      (x.style === ctx.style ? 4 : 0) +
      (occasion.styles.includes(x.style) ? 2 : 0) +
      (occasion.good(x.name) ? 3 : 0) -
      (occasion.bad(x.name) ? 5 : 0) +
      (x.liked ? 2 : 0) +
      (ctx.color && normalized(x.color) === normalized(ctx.color) ? 3 : 0) +
      (ctx.rain >= 50 && x.rain ? 5 : 0) -
      uses.filter((r) => r.ids.includes(x.id)).length
    );
  }
  function group(i: number) {
    return available
      .filter((x) => x.category === i)
      .sort(
        (a, b) =>
          Number(fixed(b)) - Number(fixed(a)) || quality(b) - quality(a),
      )
      .slice(0, 10);
  }
  const tops = group(0),
    pants = group(1),
    jackets = group(2),
    shoes = group(4),
    extras = group(5);
  const bases = [
    ...group(3).map((x) => [x]),
    ...tops.flatMap((x) => pants.map((y) => [x, y])),
  ];
  const layer =
    jackets.find(fixed) ??
    (cold < 19 || ctx.feel < 0 || (ctx.rain >= 50 && jackets[0]?.rain)
      ? jackets[0]
      : null);
  const extra =
    extras.find(fixed) ??
    extras.find(
      (x) =>
        (x.liked || x.style === ctx.style || occasion.good(x.name)) &&
        !occasion.bad(x.name),
    );
  const options = bases
    .flatMap((base) =>
      shoes.map((shoe) => {
        const pieces = [
          ...base,
          ...(layer ? [layer] : []),
          shoe,
          ...(extra ? [extra] : []),
        ];
        const ids = pieces.map((x) => x.id);
        const colors = new Set(
          pieces
            .map((x) => normalized(x.color))
            .filter(
              (c) => !["preto", "branco", "bege", "cinza", ""].includes(c),
            ),
        );
        const score =
          pieces.reduce((a, x) => a + quality(x), 0) / pieces.length -
          Math.max(0, colors.size - 2) * 2 +
          (favorites.some((r) => key(r.ids) === key(ids)) ? 2 : 0) -
          (uses.some((r) => key(r.ids) === key(ids)) ? 4 : 0);
        const casual = pieces.filter(
          (x) => x.category !== 5 && x.formal < goal,
        );
        const reason = [
          casual.length
            ? events[ctx.event] +
              " pede um visual " +
              levels[goal] +
              ". Peças mais casuais que o ideal: " +
              casual.map((x) => x.name).join(", ") +
              "."
            : events[ctx.event] + " · " + levels[goal] + ".",
          ctx.feel
            ? "Refeito porque você está com " +
              (ctx.feel < 0 ? "frio." : "calor.")
            : "",
          cold < 19 || ctx.feel < 0
            ? layer
              ? "Leve " +
                layer.name +
                (ctx.feel < 0 ? "." : " para o período mais frio.")
              : "Pode esfriar. Falta uma camada disponível."
            : hot
              ? ""
              : "Priorizei o conforto térmico.",
          hot && peak(ctx) >= 24 ? "Pode chegar a " + peak(ctx) + "°." : "",
          hot && base.every((x) => !x.warm) ? "Escolhi peças leves." : "",
          ctx.rain >= 50
            ? shoe.rain
              ? "Calçado resistente à chuva."
              : "Atenção à chuva no trajeto."
            : "",
          pieces.some((x) => x.style === ctx.style)
            ? "Inclui seu estilo " + styles[ctx.style].toLowerCase() + "."
            : "",
        ]
          .filter(Boolean)
          .join(" ");
        return {
          ids,
          pieces,
          score,
          reason,
          title: base[0].name + " + " + (base[1] || shoe).name,
        };
      }),
    )
    .filter(
      (x) =>
        ctx.locks.every((id) => x.ids.includes(id)) &&
        !rejected.has(key(x.ids)),
    );
  const message = !shoes.length
    ? "Adicione ou libere um calçado."
    : !bases.length
      ? "Cadastre uma parte de cima e uma de baixo ou uma peça única."
      : "Sem opções para estes filtros. Revise as peças fixadas ou limpe as recusas.";
  return { options, message };
}
// Até cinco sugestões, com desconto para as que repetem peças.
export function rank(items: Item[], ctx: Context, history: RecordLook[]) {
  const { options, message } = combine(items, ctx, history);
  const looks: typeof options = [];
  while (options.length && looks.length < 5) {
    const adjusted = (x: (typeof options)[number]) =>
      x.score -
      Math.max(
        0,
        ...looks.map((l) => l.ids.filter((id) => x.ids.includes(id)).length),
      ) *
        1.2;
    let best = 0;
    for (let j = 1; j < options.length; j++)
      if (adjusted(options[j]) > adjusted(options[best])) best = j;
    looks.push(options.splice(best, 1)[0]);
  }
  return { looks, message };
}
