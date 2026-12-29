import { addDays } from "./dates.ts";
import type { Item } from "./looks.ts";

// Horário do look como "07:30", ou vazio quando desligado.
export type Reminders = { look: string; backup: boolean };
export const off: Reminders = { look: "", backup: false };
// Aceita "7", "730", "7:30", "7h" e "07h30".
export function clock(text: string) {
  const m = /^(\d{1,2})(?:\s*[:h.]\s*(\d{2})?|(\d{2}))?$/i.exec(text.trim());
  if (!m) return null;
  const hour = Number(m[1]),
    minute = Number(m[2] ?? m[3] ?? 0);
  if (hour > 23 || minute > 59) return null;
  return { hour, minute };
}
export const clockText = (c: { hour: number; minute: number }) =>
  String(c.hour).padStart(2, "0") + ":" + String(c.minute).padStart(2, "0");
// Um mês depois do último backup, ou uma semana depois da primeira peça. Se já
// passou, o próximo dia. Sempre às 10h.
export function backupDue(
  { items, backup }: { items: Pick<Item, "id">[]; backup: number },
  now: Date,
) {
  if (!items.length) return null;
  const first = Math.min(
    ...items.map((x) => parseInt(x.id, 10)).filter((n) => n > 1e12 && n < 1e14),
  );
  const due = backup
    ? addDays(new Date(backup), 30)
    : addDays(Number.isFinite(first) ? new Date(first) : now, 7);
  const next = due > now ? due : addDays(now, 1);
  next.setHours(10, 0, 0, 0);
  return next > now ? next : addDays(next, 1);
}
