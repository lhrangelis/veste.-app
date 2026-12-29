import React, { useState } from "react";
import { View, Text, Pressable } from "react-native";
import { useTheme, Btn } from "../ui";
import type { RecordLook } from "../domain/looks";
import { toDate } from "../domain/dates";
import { marks, monthGrid, months, weekdays } from "../domain/calendar";

export function Calendar({
  history,
  today,
  value,
  set,
}: {
  history: RecordLook[];
  today: string;
  value: string;
  set: (day: string) => void;
}) {
  const { s, c } = useTheme();
  const start = toDate(value) ?? new Date();
  const [month, show] = useState(
    new Date(start.getFullYear(), start.getMonth(), 1),
  );
  const found = marks(history);
  const move = (n: number) =>
    show(new Date(month.getFullYear(), month.getMonth() + n, 1));
  const now = toDate(today) ?? new Date(),
    away =
      month.getFullYear() !== now.getFullYear() ||
      month.getMonth() !== now.getMonth();
  return (
    <View style={{ gap: 8 }}>
      <View style={s.row}>
        <Text style={s.sub}>
          {months[month.getMonth()]} {month.getFullYear()}
        </Text>
        <View style={{ flexDirection: "row", gap: 6 }}>
          <Btn
            text=""
            label="Mês anterior"
            icon="chevron-left"
            on={() => move(-1)}
          />
          <Btn
            text=""
            label="Próximo mês"
            icon="chevron-right"
            on={() => move(1)}
          />
        </View>
      </View>
      <View style={{ flexDirection: "row" }}>
        {weekdays.map((d, i) => (
          <Text key={i} style={[s.note, { flex: 1, textAlign: "center" }]}>
            {d}
          </Text>
        ))}
      </View>
      {monthGrid(month.getFullYear(), month.getMonth()).map((week, i) => (
        <View key={i} style={{ flexDirection: "row" }}>
          {week.map((day, j) => {
            if (!day) return <View key={j} style={{ flex: 1 }} />;
            const mark = found.get(day),
              on = day === value;
            return (
              <Pressable
                key={day}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                accessibilityLabel={
                  day +
                  (day === today ? ", hoje" : "") +
                  (mark?.plan ? ", look planejado" : "") +
                  (mark?.use ? ", look usado" : "")
                }
                onPress={() => set(day)}
                style={{
                  flex: 1,
                  minHeight: 46,
                  borderRadius: 14,
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 3,
                  borderWidth: 1,
                  borderColor: day === today ? c.green : "transparent",
                  backgroundColor: on ? c.green : "transparent",
                }}
              >
                <Text style={[s.label, on && { color: c.cream }]}>
                  {Number(day.slice(0, 2))}
                </Text>
                <View style={{ flexDirection: "row", gap: 3, height: 7 }}>
                  {(["plan", "use"] as const).map(
                    (kind) =>
                      !!mark?.[kind] && (
                        <View
                          key={kind}
                          style={{
                            width: 7,
                            height: 7,
                            borderRadius: 4,
                            borderWidth: 1.5,
                            borderColor: on ? c.cream : c.green,
                            backgroundColor:
                              kind === "plan"
                                ? "transparent"
                                : on
                                  ? c.cream
                                  : c.green,
                          }}
                        />
                      ),
                  )}
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}
      <View style={s.row}>
        <Text style={s.note}>○ planejado · ● usado</Text>
        {away && (
          <Btn
            text="Voltar a hoje"
            kind="link"
            on={() => {
              show(new Date(now.getFullYear(), now.getMonth(), 1));
              set(today);
            }}
          />
        )}
      </View>
    </View>
  );
}
