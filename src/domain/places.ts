import { normalized } from "./rules.ts";

export type Place = {
  name: string;
  admin1?: string;
  admin2?: string;
  population?: number;
  latitude: number;
  longitude: number;
};
const states: Record<string, string> = {
  ac: "Acre",
  al: "Alagoas",
  ap: "Amapá",
  am: "Amazonas",
  ba: "Bahia",
  ce: "Ceará",
  df: "Distrito Federal",
  es: "Espírito Santo",
  go: "Goiás",
  ma: "Maranhão",
  mt: "Mato Grosso",
  ms: "Mato Grosso do Sul",
  mg: "Minas Gerais",
  pa: "Pará",
  pb: "Paraíba",
  pr: "Paraná",
  pe: "Pernambuco",
  pi: "Piauí",
  rj: "Rio de Janeiro",
  rn: "Rio Grande do Norte",
  rs: "Rio Grande do Sul",
  ro: "Rondônia",
  rr: "Roraima",
  sc: "Santa Catarina",
  sp: "São Paulo",
  se: "Sergipe",
  to: "Tocantins",
};
// "Santa Maria • Rio Grande do Sul", "Santa Maria, RS" ou "Santa Maria - RS".
// A terceira parte é o município, quando o estado não basta.
export function parse(text: string) {
  const [city, state = "", town = ""] = text
    .split(/\s*[•,/(]\s*|\s+[-–]\s+/)
    .map((x) => x.replace(")", "").trim());
  return { city, state: states[normalized(state)] ?? state, town };
}
const label = (p: Place, full = false) =>
  [p.name, p.admin1, full && p.admin2 !== p.name && p.admin2]
    .filter(Boolean)
    .join(" • ");
// Lugares que podem ser o que a pessoa digitou, com nomes que se distinguem.
// Um só dispensa a pergunta. Cada nome, digitado de novo, leva ao mesmo lugar.
export function choose(text: string, found: Place[]) {
  const { city, state, town } = parse(text),
    same = (a: string | undefined, b: string) =>
      normalized(a ?? "") === normalized(b);
  // Sem nome igual, vale o apelido que o serviço reconheceu.
  const exact = found.filter((p) => same(p.name, city));
  let list = exact.length ? exact : found.slice(0, 1);
  if (state) list = list.filter((p) => same(p.admin1, state));
  if (town) list = list.filter((p) => same(p.admin2, town));
  // Povoados não têm população no serviço. Só contam se não houver cidade.
  const cities = list.filter((p) => p.population);
  if (cities.length) list = cities;
  const names = list.map((p) => label(p));
  const seen = new Set<string>();
  return list
    .map((place, i) => ({
      place,
      label: label(
        place,
        !!town || names.filter((n) => n === names[i]).length > 1,
      ),
    }))
    .filter((x) => !seen.has(x.label) && seen.add(x.label));
}
