import { blocker, key, statuses, type Item, type RecordLook } from "./looks.ts";

export type Plan = {
  record: RecordLook;
  pieces: Item[];
  // Peças que impedem o look, com o motivo.
  problems: { piece: Item; reason: string }[];
};
// Look agendado para o dia e ainda não usado. Com mais de um, vale o que foi
// agendado primeiro. O histórico guarda os mais novos no começo.
export function planFor(
  day: string,
  items: Item[],
  history: RecordLook[],
  avoid: string,
): Plan | null {
  const used = new Set(
    history
      .filter((r) => r.action === "use" && r.date === day)
      .map((r) => key(r.ids)),
  );
  const record = history.findLast(
    (r) => r.action === "plan" && r.date === day && !used.has(key(r.ids)),
  );
  if (!record) return null;
  const pieces = record.ids.flatMap(
    (id) => items.find((x) => x.id === id) ?? [],
  );
  if (pieces.length < record.ids.length) return null;
  const blocked = blocker(avoid);
  return {
    record,
    pieces,
    problems: pieces.flatMap((piece) =>
      piece.status
        ? { piece, reason: statuses[piece.status].toLowerCase() }
        : blocked(piece)
          ? { piece, reason: "em “Nunca sugerir”" }
          : [],
    ),
  };
}
