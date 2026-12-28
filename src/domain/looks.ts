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
const formalities = [0, 1, 0, 1, 0, 1, 1, 2, 0, 0, 0, 0, 1, 2];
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
  rain: number;
  source: string;
  event: number;
  style: number;
  comfort: number;
  color: string;
  avoid: string;
  lock: string;
  formal: number;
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
  lock: "",
  formal: 0,
};
export const key = (ids: string[]) => [...ids].sort().join("|");
export const normalized = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
export function rank(items: Item[], ctx: Context, history: RecordLook[]) {
  const blocked = normalized(ctx.avoid)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const available = items.filter(
    (x) =>
      x.status === 0 &&
      !blocked.some((s) => normalized(x.name + " " + x.color).includes(s)),
  );
  const cold = Math.min(ctx.temp, ctx.low) + ctx.comfort * 4;
  const goal = Math.max(0, Math.min(2, formalities[ctx.event] + ctx.formal));
  const uses = history.filter((r) => r.action === "use").slice(0, 7);
  const rejected = new Set(
    history
      .filter((r) => r.action === "no")
      .slice(0, 10)
      .map((r) => key(r.ids)),
  );
  const favorites = history.filter((r) => r.action === "fav");
  const disabled = ctx.lock && !available.some((x) => x.id === ctx.lock);
  if (disabled)
    return {
      message:
        "A peça fixada está indisponível ou bloqueada. Retire a fixação.",
      looks: [],
    };
  function quality(x: Item) {
    const target =
      x.category === 2
        ? cold < 12
          ? 2
          : 1
        : ctx.temp + ctx.comfort * 4 >= 24
          ? 0
          : cold < 13
            ? 2
            : 1;
    return (
      10 -
      3 * Math.abs(goal - x.formal) -
      2 * Math.abs(x.warm - target) +
      (x.style === ctx.style ? 4 : 0) +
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
          Number(b.id === ctx.lock) - Number(a.id === ctx.lock) ||
          quality(b) - quality(a),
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
    jackets.find((x) => x.id === ctx.lock) ??
    (cold < 19 || (ctx.rain >= 50 && jackets[0]?.rain) ? jackets[0] : null);
  const extra =
    extras.find((x) => x.id === ctx.lock) ??
    extras.find((x) => x.liked || x.style === ctx.style);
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
        const reason = [
          events[ctx.event] +
            " · " +
            ["descontraído", "arrumado", "formal"][goal] +
            ".",
          cold < 19
            ? layer
              ? "Leve " + layer.name + " para o período mais frio."
              : "Pode esfriar. Falta uma camada disponível."
            : "Priorizei o conforto térmico.",
          ctx.rain >= 50
            ? shoe.rain
              ? "Calçado resistente à chuva."
              : "Atenção à chuva no trajeto."
            : "",
          pieces.some((x) => x.style === ctx.style)
            ? "Inclui seu estilo " + styles[ctx.style].toLowerCase() + "."
            : "",
        ].join(" ");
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
        (!ctx.lock || x.ids.includes(ctx.lock)) && !rejected.has(key(x.ids)),
    );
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
  const message = !shoes.length
    ? "Adicione ou libere um calçado."
    : !bases.length
      ? "Cadastre uma parte de cima e uma de baixo ou uma peça única."
      : "Sem opções para estes filtros. Revise a peça fixada ou limpe as recusas.";
  return { looks, message };
}
