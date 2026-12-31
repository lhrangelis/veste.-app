import {
  categories,
  normalized,
  statuses,
  styles,
  type Item,
} from "./looks.ts";
import { words } from "./rules.ts";

// Palavras que ligam as outras e não ajudam a achar uma peça.
const links = new Set(["a", "o", "e", "de", "da", "do", "com", "em", "peca"]);
const split = (text: string) =>
  normalized(text)
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
// Singular e no masculino. Serve só para comparar uma palavra inteira.
const plain = (word: string) => (words(word)[0] ?? word).replace(/a$/, "o");
// Uma peça serve quando tem todas as palavras da busca, em qualquer ordem. No
// nome, na cor e na situação basta o começo, para achar enquanto a pessoa
// digita. Categoria e estilo pedem a palavra inteira: "calça" não traz calçados.
export function finder(text: string) {
  const all = split(text).filter((w) => !links.has(w));
  return (x: Item) => {
    const own = split([x.name, x.color, statuses[x.status]].join(" ")),
      kind = split(categories[x.category] + " " + styles[x.style]).map(plain);
    const plains = own.map(plain);
    return all.every(
      (w) =>
        own.some((o) => o.startsWith(w)) ||
        plains.includes(plain(w)) ||
        kind.includes(plain(w)),
    );
  };
}
