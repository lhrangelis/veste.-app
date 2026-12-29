import test from "node:test";
import assert from "node:assert/strict";
import { backupDue, clock, clockText } from "../src/domain/reminders.ts";
import { clean } from "../src/state/store.ts";
import { pack, unpack } from "../src/state/backup.ts";

test("lê o horário em grafias usuais", () => {
  for (const [text, value] of [
    ["07:30", "07:30"],
    ["7:30", "07:30"],
    ["7", "07:00"],
    ["7h", "07:00"],
    ["07h30", "07:30"],
    ["0730", "07:30"],
    ["23:59", "23:59"],
  ])
    assert.equal(clockText(clock(text)), value, text);
  for (const text of ["", "24:00", "7:60", "cedo", "7:3", "-1"])
    assert.equal(clock(text), null, text);
});
test("o lembrete de backup cai no futuro, às 10h", () => {
  const now = new Date(2026, 11, 29, 15),
    at = (d) => (d ? [d.getDate(), d.getMonth() + 1, d.getHours()] : null),
    due = (backup, items = [{ id: "a" }]) =>
      at(backupDue({ items, backup }, now));
  assert.deepEqual(due(new Date(2026, 11, 20, 18).getTime()), [19, 1, 10]);
  assert.deepEqual(due(new Date(2026, 9, 1).getTime()), [30, 12, 10]);
  assert.deepEqual(due(0), [5, 1, 10]);
  const first = String(new Date(2026, 11, 28).getTime());
  assert.deepEqual(due(0, [{ id: first }]), [4, 1, 10]);
  assert.equal(due(0, []), null);
  // Vence hoje mais tarde, mas as 10h já passaram.
  assert.deepEqual(due(new Date(2026, 10, 29, 18).getTime()), [30, 12, 10]);
});
test("um backup não liga lembretes em outro aparelho", () => {
  const data = {
    ...clean,
    name: "Ravi",
    reminders: { look: "07:30", backup: true },
  };
  const back = unpack(pack(data, new Date())).data;
  assert.deepEqual(back.reminders, { look: "", backup: false });
});
