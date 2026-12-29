import React from "react";
import { View, Text } from "react-native";
import { useTheme, Btn, Flat } from "../ui";
import type { Plan } from "../domain/plan";
import { dirty } from "../domain/laundry";

// Aviso para o look de hoje que não pode ser usado como foi agendado.
export function PlanNotice({
  plan,
  release,
  remove,
}: {
  plan: Plan;
  release: (ids: string[]) => void;
  remove: () => void;
}) {
  const { s } = useTheme();
  const washing = plan.problems.filter((x) => x.piece.status === dirty);
  return (
    <View style={s.box}>
      <Text style={s.meta}>Planejado para hoje</Text>
      <Text style={s.sub}>Falta peça para este look</Text>
      <Flat pieces={plan.pieces} small />
      <Text style={s.body}>
        {plan.problems.map((x) => x.piece.name + ": " + x.reason).join(" · ")}
      </Text>
      <Text style={s.note}>Abaixo, sugestões com o que está disponível.</Text>
      {washing.length > 0 && washing.length === plan.problems.length && (
        <Btn
          text="Já lavei, liberar"
          icon="check"
          on={() => release(washing.map((x) => x.piece.id))}
        />
      )}
      <Btn text="Tirar da agenda" kind="link" icon="x" on={remove} />
    </View>
  );
}
