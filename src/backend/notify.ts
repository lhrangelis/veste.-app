import type { Reminders } from "../domain/reminders.ts";

// O navegador não agenda avisos com a página fechada.
export const canRemind = false;
export const allow = async () => false;
export const schedule = async (
  _reminders: Reminders,
  _backup: Date | null,
): Promise<void> => {};
