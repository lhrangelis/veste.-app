import React from "react";
import { View, Text, Linking } from "react-native";
import { useTheme, Btn, Choices, Field, Title } from "../ui";
import { events, type Context, type Item } from "../domain/looks";
import { CityChoice } from "./CityChoice";

// Montar look: ocasião, cidade, horários e clima.
export function Outing({
  c,
  nums,
  towns,
  locked,
  update,
  setNum,
  setCity,
  search,
  apply,
}: {
  // Escolhas ainda não aplicadas às sugestões.
  c: Context;
  // Saída, volta, temperatura, mínima, chuva e máxima, como foram digitadas.
  nums: string[];
  towns: string[];
  locked: Item[];
  update: (change: Partial<Context>) => void;
  setNum: (i: number, text: string) => void;
  setCity: (city: string) => void;
  search: (city?: string) => void;
  apply: () => void;
}) {
  const { s } = useTheme();
  return (
    <>
      <Title text="Qual é o rolê?" meta="Montar look" />
      <Choices
        label="Ocasião"
        values={events}
        value={c.event}
        set={(event) => update({ event })}
      />
      <Choices
        label="Ajuste de formalidade"
        values={["Mais casual", "Padrão", "Mais elegante"]}
        value={c.formal + 1}
        set={(n) => update({ formal: n - 1 })}
      />
      {locked.map((x) => (
        <Btn
          key={x.id}
          text={"Desafixar " + x.name}
          icon="lock"
          kind="active"
          on={() =>
            update({
              locks: c.locks.filter((id) => id !== x.id),
            })
          }
        />
      ))}
      <Field
        label="Cidade no Brasil"
        value={c.city}
        set={setCity}
        placeholder="Ex. Curitiba"
      />
      <CityChoice list={towns} pick={search} />
      <View style={s.row}>
        {["Saída (0–23h)", "Volta (0–23h)"].map((l, i) => (
          <Field
            key={l}
            label={l}
            number
            value={nums[i]}
            set={(v) => setNum(i, v)}
          />
        ))}
      </View>
      <Btn text="Consultar previsão" icon="cloud" on={() => search()} />
      <Text style={s.note}>
        {c.source} · próxima saída no horário local. Você também pode preencher
        à mão.
      </Text>
      <View style={s.row}>
        {["Saída °C", "Mínima °C", "Máxima °C"].map((l, i) => (
          <Field
            key={l}
            label={l}
            number
            value={nums[[2, 3, 5][i]]}
            set={(v) => setNum([2, 3, 5][i], v)}
          />
        ))}
      </View>
      <Field label="Chuva %" number value={nums[4]} set={(v) => setNum(4, v)} />
      <Btn text="Ver combinações" kind="primary" on={apply} />
      <Btn
        kind="link"
        text="Previsão por Open-Meteo"
        on={() => Linking.openURL("https://open-meteo.com/")}
      />
    </>
  );
}
