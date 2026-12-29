import type { Context } from "../domain/looks";
import type { TripWeather } from "../domain/trip";
import { choose, parse, type Place } from "../domain/places.ts";
// O motivo decide o que dizer à pessoa.
export type Trouble = "offline" | "city" | "empty" | "service" | "many";
export class WeatherError extends Error {
  kind: Trouble;
  city: string;
  // Cidades possíveis, quando há mais de uma com o nome.
  options: string[];
  constructor(kind: Trouble, city = "", options: string[] = []) {
    super(kind);
    this.kind = kind;
    this.city = city;
    this.options = options;
  }
}
export const cities = (error: unknown) =>
  error instanceof WeatherError ? error.options : [];
// `otherwise` diz como seguir sem a previsão.
export function explain(error: unknown, otherwise: string) {
  const { kind, city } =
    error instanceof WeatherError ? error : new WeatherError("service");
  return (
    {
      offline: "Sem conexão com a previsão. Confira a internet e tente de novo",
      city: "Não encontrei “" + city + "” no Brasil. Confira o nome",
      many: "Há mais de uma cidade “" + city + "”. Escolha o estado",
      empty: "Informe a cidade",
      service: "O serviço de previsão não respondeu bem. Tente mais tarde",
    }[kind] +
    " ou " +
    otherwise +
    "."
  );
}
async function query(url: string) {
  const ctl = new AbortController(),
    timeout = setTimeout(() => ctl.abort(), 12000);
  try {
    // fetch só falha sem resposta: sem rede, endereço inacessível ou demora.
    const res = await fetch(url, { signal: ctl.signal }).catch(() => {
      throw new WeatherError("offline");
    });
    if (!res.ok) throw new WeatherError("service");
    return await res.json();
  } finally {
    clearTimeout(timeout);
  }
}
export function interval(data: any, start: number, end: number) {
  const h = data.hourly,
    now = data.current.time.slice(0, 13);
  const i = h.time.findIndex(
    (s: string) => s.slice(0, 13) >= now && Number(s.slice(11, 13)) === start,
  );
  const j = i + ((end - start + 24) % 24 || 24);
  if (i < 0 || !h.time[j]) throw Error("Intervalo sem previsão");
  const temps = h.apparent_temperature.slice(i, j + 1),
    rain = h.precipitation_probability.slice(i, j + 1);
  if (![...temps, ...rain].every(Number.isFinite))
    throw Error("Previsão incompleta");
  return {
    temp: Math.round(temps[0]),
    low: Math.round(Math.min(...temps)),
    high: Math.round(Math.max(...temps)),
    rain: Math.max(...rain),
    source:
      "Open-Meteo · " +
      h.time[i].slice(5, 10).split("-").reverse().join("/") +
      " · volta " +
      Math.round(temps.at(-1)) +
      "° · agora " +
      Math.round(data.current.temperature_2m) +
      "°",
  };
}
async function locate(name: string) {
  const { city } = parse(name);
  if (city.length < 2) throw new WeatherError("empty");
  const g = await query(
    "https://geocoding-api.open-meteo.com/v1/search?name=" +
      encodeURIComponent(city) +
      "&count=100&language=pt&countryCode=BR",
  );
  const found = choose(name, (g.results ?? []) as Place[]);
  if (!found.length) throw new WeatherError("city", name.trim());
  if (found.length > 1)
    throw new WeatherError(
      "many",
      city,
      found.slice(0, 12).map((x) => x.label),
    );
  return found[0];
}
export async function forecast(c: Context) {
  const { place, label } = await locate(c.city);
  const data = await query(
    "https://api.open-meteo.com/v1/forecast?latitude=" +
      place.latitude +
      "&longitude=" +
      place.longitude +
      "&hourly=apparent_temperature,precipitation_probability&current=temperature_2m&timezone=auto&forecast_days=4",
  );
  return {
    ...interval(data, c.start, c.end),
    city: label,
  };
}
const span = (place: Place) =>
  "https://api.open-meteo.com/v1/forecast?latitude=" +
  place.latitude +
  "&longitude=" +
  place.longitude +
  "&hourly=apparent_temperature,precipitation_probability&timezone=auto&forecast_days=16";
// Resumo de cada dia entre 8h e 22h, quando a roupa faz diferença. `dates` no
// formato AAAA-MM-DD. A previsão alcança 16 dias.
export function daily(data: any, dates: string[]): TripWeather[] {
  const h = data.hourly;
  return dates.map((date) => {
    const hours = h.time.flatMap((t: string, i: number) => {
      const hour = Number(t.slice(11, 13));
      return t.startsWith(date) && hour >= 8 && hour <= 22 ? [i] : [];
    });
    const temps = hours.map((i: number) => h.apparent_temperature[i]),
      rain = hours.map((i: number) => h.precipitation_probability[i]);
    if (!hours.length || ![...temps, ...rain].every(Number.isFinite))
      throw Error("Dia sem previsão");
    return {
      low: Math.round(Math.min(...temps)),
      high: Math.round(Math.max(...temps)),
      rain: Math.max(...rain),
    };
  });
}
// Só os dias que a previsão cobre por inteiro.
export async function planForecast(city: string, dates: string[]) {
  const { place, label } = await locate(city);
  const data = await query(span(place));
  return dates.flatMap((date) => {
    try {
      const [day] = daily(data, [date.split("/").reverse().join("-")]);
      return { ...day, date, city: label };
    } catch {
      return [];
    }
  });
}
export async function tripForecast(city: string, dates: string[]) {
  const { place, label } = await locate(city);
  const data = await query(span(place));
  return { city: label, days: daily(data, dates) };
}
