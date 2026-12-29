import type { Context } from "../domain/looks";
async function query(url: string) {
  const ctl = new AbortController(),
    timeout = setTimeout(() => ctl.abort(), 12000);
  try {
    const res = await fetch(url, { signal: ctl.signal });
    if (!res.ok) throw Error("Serviço indisponível");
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
export async function forecast(c: Context) {
  const city = c.city.split(" • ")[0].trim();
  if (city.length < 2) throw Error("Informe a cidade");
  const g = await query(
    "https://geocoding-api.open-meteo.com/v1/search?name=" +
      encodeURIComponent(city) +
      "&count=1&language=pt&countryCode=BR",
  );
  const place = g.results?.[0];
  if (!place) throw Error("Cidade não encontrada");
  const data = await query(
    "https://api.open-meteo.com/v1/forecast?latitude=" +
      place.latitude +
      "&longitude=" +
      place.longitude +
      "&hourly=apparent_temperature,precipitation_probability&current=temperature_2m&timezone=auto&forecast_days=4",
  );
  return {
    ...interval(data, c.start, c.end),
    city: [place.name, place.admin1].filter(Boolean).join(" • "),
  };
}
