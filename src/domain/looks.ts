import { core, learn, type Why } from "./opinions.ts";
import { repeated, resting, tired } from "./rest.ts";
import { blocker, guide, hues, kindOf, matcher } from "./rules.ts";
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
// Nomes de `warm` e `formal`.
export const warms = ["Leve", "Médio", "Quente"];
export const formals = ["Casual", "Arrumado", "Formal"];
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
  // Estampa, tecido e corte, em texto livre. Só a IA do Gemini usa.
  detail?: string;
  // Em reais. Opcional, só para o custo por uso.
  price?: number;
  // Aquecimento e formalidade já vistos pela pessoa. Ausente até a 0.15.1.
  reviewed?: boolean;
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
export type Look = {
  ids: string[];
  pieces: Item[];
  score: number;
  reason: string;
  title: string;
};
export type RecordLook = {
  ids: string[];
  action: "use" | "fav" | "no" | "plan";
  date: string;
  // Só em recusas: o motivo e a peça de que a pessoa não gosta.
  why?: Why;
  piece?: string;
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
// Todas as combinações possíveis, com nota e motivo. Com `now`, peças usadas há
// poucos dias ou reservadas na agenda dão a vez às outras.
export function combine(
  items: Item[],
  ctx: Context,
  history: RecordLook[],
  now?: Date,
) {
  const blocked = blocker(ctx.avoid),
    occasion = guide(ctx.event);
  const available = items.filter((x) => x.status === 0 && !blocked(x));
  // O que a pessoa sente agora pesa mais que a preferência do perfil.
  const { shift: learned, disliked, clashes } = learn(history, items, now);
  const shift = ctx.comfort * 4 + ctx.feel * 6 + learned;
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
      variants: () => [],
    };
  const wanted = matcher([ctx.color]);
  const rests = resting(history, now);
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
      (wanted(x.color) ? 3 : 0) +
      (ctx.rain >= 50 && x.rain ? 5 : 0) -
      uses.filter((r) => r.ids.includes(x.id)).length -
      tired(x, rests.get(x.id)) -
      (disliked.get(x.id) ?? 0)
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
  // Só troca por uma que aqueça e proteja tanto quanto a melhor, com nota
  // próxima. As outras opções aparecem ao variar as sugestões.
  const near = (list: Item[], serves: (x: Item) => boolean = () => true) =>
    list.filter(fixed).length
      ? list.filter(fixed)
      : list
          .filter((x) => quality(x) >= quality(list[0]) - 3 && serves(x))
          .slice(0, 3);
  const wet = ctx.rain >= 50;
  const layers =
    jackets.some(fixed) ||
    cold < 19 ||
    ctx.feel < 0 ||
    (wet && jackets[0]?.rain)
      ? near(
          jackets,
          (x) =>
            x.warm >= jackets[0].warm && (!wet || x.rain >= jackets[0].rain),
        )
      : [];
  const suits = extras.filter(
    (x) =>
      (x.liked || x.style === ctx.style || occasion.good(x.name)) &&
      !occasion.bad(x.name),
  );
  // Um segundo acessório só entra se for favorito ou pedido pela ocasião, e de
  // outro tipo. Sozinho, cada um continua como alternativa.
  const second = (x: Item) =>
    suits.find(
      (y) =>
        (y.liked || occasion.good(y.name)) &&
        kindOf(x.name) >= 0 &&
        kindOf(y.name) >= 0 &&
        kindOf(x.name) !== kindOf(y.name),
    );
  const pinned = extras.filter(fixed),
    single = near(suits).map((x) => [x]),
    pairs = single.flatMap(([x]) => {
      const y = second(x);
      // O melhor dos dois conta na nota, como se estivesse sozinho.
      return y ? [quality(y) > quality(x) ? [y, x] : [x, y]] : [];
    });
  const sets: Item[][] = pinned.length
    ? [pinned]
    : single.length
      ? [...pairs, ...single]
      : [[]];
  const finishes = (layers.length ? layers : [null]).flatMap((layer) =>
    sets.map((extra) => [layer, extra] as const),
  );
  const build = (
    base: Item[],
    shoe: Item,
    [layer, extra]: (typeof finishes)[number],
  ) => {
    const pieces = [...base, ...(layer ? [layer] : []), shoe, ...extra];
    // O segundo acessório é um extra: não muda a nota do look.
    const rated = pieces.slice(
      0,
      pieces.length - Math.max(0, extra.length - 1),
    );
    const ids = pieces.map((x) => x.id);
    const colors = new Set(pieces.flatMap((x) => hues(x.color)));
    const score =
      rated.reduce((a, x) => a + quality(x), 0) / rated.length -
      Math.max(0, colors.size - 2) * 2 +
      (favorites.some((r) => key(r.ids) === key(ids)) ? 2 : 0) -
      (uses.some((r) => key(r.ids) === key(ids)) ? 4 : 0) -
      (clashes.has(core(pieces)) ? 4 : 0);
    const casual = pieces.filter((x) => x.category !== 5 && x.formal < goal);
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
        ? "Refeito porque você está com " + (ctx.feel < 0 ? "frio." : "calor.")
        : "",
      learned && !ctx.feel
        ? "Ajustado: você achou looks " +
          (learned > 0 ? "quentes demais." : "pouco quentes.")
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
      wet
        ? shoe.rain
          ? "Calçado resistente à chuva."
          : "Atenção à chuva no trajeto."
        : "",
      pieces.some((x) => x.style === ctx.style)
        ? "Inclui seu estilo " + styles[ctx.style].toLowerCase() + "."
        : "",
      repeated(pieces, rests),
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
  };
  const allowed = (x: Look) =>
    ctx.locks.every((id) => x.ids.includes(id)) && !rejected.has(key(x.ids));
  // Uma opção por base e calçado, com a melhor camada e o melhor acessório que
  // não foram recusados juntos.
  const options = bases.flatMap((base) =>
    shoes.flatMap((shoe) => {
      for (const finish of finishes) {
        const look = build(base, shoe, finish);
        if (allowed(look)) return look;
      }
      return [];
    }),
  );
  // O mesmo look com as outras camadas e os outros acessórios que servem.
  const variants = (ids: string[]): Look[] => {
    const has = (x: Item) => ids.includes(x.id),
      base = bases.find((b) => b.every(has)),
      shoe = shoes.find(has);
    return base && shoe
      ? finishes.map((f) => build(base, shoe, f)).filter(allowed)
      : [];
  };
  const message = !shoes.length
    ? "Adicione ou libere um calçado."
    : !bases.length
      ? "Cadastre uma parte de cima e uma de baixo ou uma peça única."
      : "Sem opções para estes filtros. Revise as peças fixadas ou limpe as recusas.";
  return { options, message, variants };
}
// Até cinco sugestões, com desconto para as que repetem peças.
export function rank(
  items: Item[],
  ctx: Context,
  history: RecordLook[],
  now?: Date,
) {
  const { options, message, variants } = combine(items, ctx, history, now);
  const looks: Look[] = [];
  // Camada e acessório que já apareceram dão a vez aos outros.
  const repeats = (x: Look) =>
    x.pieces
      .filter((p) => p.category === 2 || p.category === 5)
      .reduce(
        (n, p) => n + looks.filter((l) => l.ids.includes(p.id)).length,
        0,
      );
  const value = (x: Look) => x.score - repeats(x) * 1.2;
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
    const [chosen] = options.splice(best, 1);
    looks.push(
      variants(chosen.ids).reduce(
        (a, b) => (value(b) > value(a) ? b : a),
        chosen,
      ),
    );
  }
  // Com poucas bases, outra camada ainda rende um look diferente.
  const layer = (x: Look) => x.pieces.find((p) => p.category === 2)?.id;
  const same = (x: Look) =>
    key(x.pieces.filter((p) => ![2, 5].includes(p.category)).map((p) => p.id));
  while (looks.length < 5) {
    const spare = looks
      .flatMap((l) => variants(l.ids))
      .filter(
        (x) => !looks.some((l) => same(l) === same(x) && layer(l) === layer(x)),
      );
    if (!spare.length) break;
    looks.push(spare.reduce((a, b) => (value(b) > value(a) ? b : a)));
  }
  return { looks, message };
}
