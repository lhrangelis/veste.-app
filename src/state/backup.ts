import {
  categories,
  events,
  initial,
  readContext,
  statuses,
  styles,
  type Item,
  type RecordLook,
} from "../domain/looks.ts";
import { maxDays, without, type Trip } from "../domain/trip.ts";
import { modes } from "../domain/palette.ts";
import { tidy } from "../domain/adjust.ts";
import { keep } from "../domain/history.ts";
import { off } from "../domain/reminders.ts";
import { whys, type Why } from "../domain/opinions.ts";
import { isoText, toDate } from "../domain/dates.ts";
import { clean, type Data } from "./store.ts";

// Mudar só quando um arquivo novo não puder ser lido por versões anteriores.
// 2: fotos recortadas em WebP, desde a 0.9.9.
const format = 2;
export const backupName = (d: Date) => "veste-backup-" + isoText(d) + ".json";
export const pack = (data: Data, now: Date) =>
  JSON.stringify({ app: "veste", format, created: now.getTime(), data });

// Mensagens próprias para mostrar à pessoa.
export class BackupError extends Error {}
type Loose = Record<string, unknown>;
const isObject = (x: unknown): x is Loose =>
  typeof x === "object" && x !== null && !Array.isArray(x);
const isText = (x: unknown): x is string => typeof x === "string";
const isIndex = (x: unknown, size: number) =>
  Number.isInteger(x) && (x as number) >= 0 && (x as number) < size;
const isItem = (x: unknown) =>
  isObject(x) &&
  isText(x.id) &&
  x.id !== "" &&
  isText(x.name) &&
  isText(x.color) &&
  isIndex(x.category, categories.length) &&
  isIndex(x.status, statuses.length) &&
  isIndex(x.style, styles.length) &&
  isIndex(x.warm, 3) &&
  isIndex(x.formal, 3) &&
  typeof x.rain === "boolean" &&
  typeof x.liked === "boolean" &&
  (x.price === undefined ||
    (Number.isFinite(x.price) && (x.price as number) >= 0)) &&
  isText(x.photo) &&
  /^($|data:image\/(jpeg|png|webp);base64,)/.test(x.photo);
const isContext = (x: Loose) =>
  Object.entries(initial).every(([k, v]) => typeof x[k] === typeof v) &&
  Array.isArray(x.locks) &&
  x.locks.every(isText) &&
  [-1, 0, 1].includes(x.feel as number) &&
  isIndex(x.event, events.length) &&
  isIndex(x.style, styles.length) &&
  (x.high === undefined || Number.isFinite(x.high));
const isRecord = (x: unknown) =>
  isObject(x) &&
  Array.isArray(x.ids) &&
  x.ids.length > 0 &&
  x.ids.every(isText) &&
  isText(x.date) &&
  /^\d\d\/\d\d\/\d{4}$/.test(x.date) &&
  ["use", "fav", "no", "plan"].includes(x.action as string) &&
  (x.why === undefined || whys.includes(x.why as Why)) &&
  (x.piece === undefined || isText(x.piece));

const isTrip = (x: unknown) =>
  isObject(x) &&
  isText(x.city) &&
  isText(x.source) &&
  Array.isArray(x.packed) &&
  x.packed.every(isText) &&
  Array.isArray(x.washes) &&
  x.washes.every((n) => isIndex(n, maxDays)) &&
  Array.isArray(x.days) &&
  x.days.length > 0 &&
  x.days.length <= maxDays &&
  x.days.every(
    (d) =>
      isObject(d) &&
      isText(d.date) &&
      toDate(d.date) !== null &&
      isIndex(d.event, events.length) &&
      [d.low, d.high, d.rain].every(Number.isFinite) &&
      Array.isArray(d.ids) &&
      d.ids.every(isText),
  );

const isOutlook = (x: unknown) =>
  isObject(x) &&
  Number.isFinite(x.saved) &&
  Array.isArray(x.days) &&
  x.days.every(
    (d) =>
      isObject(d) &&
      isText(d.city) &&
      isText(d.date) &&
      toDate(d.date) !== null &&
      [d.low, d.high, d.rain].every(Number.isFinite),
  );

export function unpack(text: string): { data: Data; created: number } {
  let file: unknown;
  try {
    file = JSON.parse(text);
  } catch {
    throw new BackupError("Este arquivo está incompleto ou não é um backup.");
  }
  if (!isObject(file) || file.app !== "veste" || !isObject(file.data))
    throw new BackupError("Este arquivo não é um backup do Veste.");
  if (!Number.isInteger(file.format) || (file.format as number) > format)
    throw new BackupError(
      "Este backup foi feito em uma versão mais nova do Veste. Atualize o app.",
    );
  const raw: Loose = { ...clean, ...file.data };
  const ctx = readContext(isObject(raw.ctx) ? raw.ctx : {});
  const items = raw.items as Item[],
    history = raw.history as RecordLook[];
  if (
    !isText(raw.name) ||
    !raw.name.trim() ||
    !Number.isFinite(raw.updated) ||
    !isIndex(raw.theme, modes.length) ||
    !isContext(ctx) ||
    !Array.isArray(items) ||
    !items.every(isItem) ||
    new Set(items.map((x) => x.id)).size !== items.length ||
    !Array.isArray(history) ||
    !history.every(isRecord) ||
    (raw.trip !== null && !isTrip(raw.trip)) ||
    (raw.outlook !== null && !isOutlook(raw.outlook))
  )
    throw new BackupError("Este backup está danificado e não foi usado.");
  const ids = new Set(items.map((x) => x.id));
  let trip = raw.trip as Trip | null;
  for (const id of trip?.days.flatMap((d) => d.ids).concat(trip.packed) ?? [])
    if (!ids.has(id)) trip = without(trip, id);
  const created = Number.isFinite(file.created) ? (file.created as number) : 0;
  return {
    created,
    data: {
      ...(raw as Data),
      backup: created,
      // Lembretes dependem da permissão de cada aparelho.
      reminders: off,
      trip,
      ctx: { ...ctx, locks: tidy(items, ctx.locks) },
      history: keep(history, items),
    },
  };
}
