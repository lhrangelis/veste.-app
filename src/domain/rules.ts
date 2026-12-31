export const normalized = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
// Palavras sem acento, no singular e com as cores no masculino. O resultado
// serve só para comparar, por isso "tênis" pode virar uma forma sem sentido.
export const words = (s: string) =>
  normalized(s)
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .map((w) =>
      w
        .replace(/oes$/, "ao")
        .replace(/([rz])es$/, "$1")
        .replace(/is$/, "l")
        .replace(/ns$/, "m")
        .replace(/s$/, "")
        .replace(
          /^(amarel|vermelh|pret|branc|rox|dourad|pratead|clar|escur)a$/,
          "$1o",
        ),
    );
// Cores que combinam com qualquer outra e palavras que só descrevem o tom.
const neutral = new Set(
  words(
    "preto branco cinza bege marinho marrom jeans off white creme cru nude " +
      "cáqui caramelo grafite chumbo gelo areia marfim prata prateado dourado",
  ),
);
const shade = new Set(words("claro escuro médio bebê pastel de com tom"));
// Cores vivas de uma peça, uma por parte: "Azul claro" e "azul" são a mesma,
// "Azul-marinho" é neutra e "Preto e vermelho" tem uma.
export const hues = (color: string) =>
  normalized(color)
    .split(/\s+e\s+|[,/+]/)
    .flatMap((part) => {
      const list = words(part),
        navy = list.some((w) => words("marinho jeans").includes(w));
      return navy
        ? []
        : list.filter((w) => !neutral.has(w) && !shade.has(w)).slice(0, 1);
    });
// Expressões inteiras: "lã" encontra "suéter de lã", mas não "blazer".
export function matcher(terms: string[]) {
  const list = terms
    .map((t) => words(t).join(" "))
    .filter(Boolean)
    .map((t) => " " + t + " ");
  return (text: string) => {
    const all = " " + words(text).join(" ") + " ";
    return list.some((t) => all.includes(t));
  };
}
export function blocker(avoid: string) {
  const match = matcher(avoid.split(","));
  return (x: { name: string; color: string }) =>
    match(x.name) || match(x.color);
}

// Na mesma ordem de `events`. `good` e `bad` são palavras do nome da peça e
// `styles` são índices da lista de estilos. Orientam a nota, sem proibir.
type Occasion = {
  formal: number;
  styles: number[];
  good: string;
  bad: string;
};
const occasions: Occasion[] = [
  // Dia a dia
  { formal: 0, styles: [0], good: "", bad: "gravata, salto" },
  // Trabalho
  {
    formal: 1,
    styles: [2, 4],
    good: "camisa, calça, blazer, sapato, mocassim",
    bad: "bermuda, short, regata, chinelo, sandália, moletom, legging",
  },
  // Faculdade
  {
    formal: 0,
    styles: [0, 1],
    good: "camiseta, calça, jeans, moletom, tênis",
    bad: "gravata, salto, chinelo",
  },
  // Encontro
  {
    formal: 1,
    styles: [1, 2],
    good: "camisa, vestido, jeans, bota",
    bad: "bermuda, regata, chinelo, moletom, legging",
  },
  // Barzinho
  {
    formal: 0,
    styles: [0, 1],
    good: "camisa, calça, jeans, jaqueta, bota",
    bad: "bermuda, chinelo, sandália, moletom, legging, gravata",
  },
  // Balada
  {
    formal: 1,
    styles: [1],
    good: "vestido, jaqueta, bota, salto",
    bad: "bermuda, chinelo, sandália, moletom, legging, gravata",
  },
  // Festa
  {
    formal: 1,
    styles: [1, 2],
    good: "vestido, camisa, salto, sapato",
    bad: "bermuda, regata, chinelo, moletom, legging",
  },
  // Casamento
  {
    formal: 2,
    styles: [2],
    good: "vestido, terno, blazer, social, gravata, salto, sapato",
    bad: "bermuda, short, camiseta, regata, jeans, tênis, chinelo, moletom, legging",
  },
  // Academia
  {
    formal: 0,
    styles: [3],
    good: "camiseta, regata, top, bermuda, short, legging, tênis",
    bad: "camisa, vestido, blazer, jeans, bota, sandália, chinelo, salto, sapato, social, gravata",
  },
  // Praia
  {
    formal: 0,
    styles: [0],
    good: "regata, camiseta, bermuda, short, vestido, maiô, biquíni, sunga, sandália, chinelo",
    bad: "calça, jeans, blazer, moletom, bota, salto, sapato, social, gravata",
  },
  // Passeio
  {
    formal: 0,
    styles: [0, 1],
    good: "camiseta, bermuda, tênis",
    bad: "salto, social, gravata",
  },
  // Viagem
  {
    formal: 0,
    styles: [0, 3],
    good: "camiseta, calça, moletom, legging, tênis",
    bad: "salto, bota, social, gravata",
  },
  // Jantar
  {
    formal: 1,
    styles: [2, 4],
    good: "camisa, vestido, calça, sapato, bota",
    bad: "bermuda, short, regata, chinelo, moletom, legging",
  },
  // Evento formal
  {
    formal: 2,
    styles: [2],
    good: "terno, blazer, camisa, vestido, social, gravata, salto, sapato",
    bad: "bermuda, short, camiseta, regata, jeans, tênis, sandália, chinelo, moletom, legging",
  },
];
const guides = occasions.map((o) => ({
  formal: o.formal,
  styles: o.styles,
  good: matcher(o.good.split(",")),
  bad: matcher(o.bad.split(",")),
}));
export const guide = (event: number) => guides[event] ?? guides[0];

// Aquecimento (0 a 2) e formalidade (0 a 2) que cada palavra do nome sugere.
// Vale a primeira que informar o valor, então material e corte vêm antes.
const hints: [terms: string, warm: number | null, formal: number | null][] = [
  ["lã, moletom, veludo, forrada, forrado", 2, null],
  ["linho", 0, null],
  ["social, terno, smoking, gravata, salto", null, 2],
  ["bermuda, short, regata, camiseta, chinelo, sandália, top", 0, 0],
  ["maiô, biquíni, sunga", 0, 0],
  ["vestido", 0, 1],
  ["saia", 0, null],
  ["camisa, blazer, sapato, mocassim", 1, 1],
  ["suéter, casaco, sobretudo, bota", 2, 1],
];
const clues = hints.map(
  ([terms, warm, formal]) => [matcher(terms.split(",")), warm, formal] as const,
);
export function traits(name: string, category: number) {
  const found = clues.filter(([match]) => match(name));
  return {
    warm: found.find((x) => x[1] !== null)?.[1] ?? (category === 2 ? 2 : 1),
    formal: found.find((x) => x[2] !== null)?.[2] ?? 0,
  };
}
