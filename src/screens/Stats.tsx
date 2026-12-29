import React, { useMemo, useState } from "react";
import { View, Text } from "react-native";
import { useTheme, Btn, Choices, Photo } from "../ui";
import type { Item, RecordLook } from "../domain/looks";
import { costs, periods, usage } from "../domain/stats";
import { reais } from "../domain/number";
import { count, some } from "../domain/text";

function Row({
  piece,
  text,
  part,
}: {
  piece: Item;
  text: string;
  // Tamanho da barra, de 0 a 1.
  part?: number;
}) {
  const { s, c } = useTheme();
  return (
    <View style={[s.row, { justifyContent: "flex-start" }]}>
      <Photo
        piece={piece}
        style={{
          width: 48,
          height: 48,
          borderRadius: 10,
          backgroundColor: c.plate,
        }}
      />
      <View style={{ flex: 1, gap: 5 }}>
        <View style={s.row}>
          <Text style={[s.label, { flex: 1 }]}>{piece.name}</Text>
          <Text style={s.note}>{text}</Text>
        </View>
        {part !== undefined && (
          <View
            style={{
              height: 7,
              borderRadius: 4,
              backgroundColor: c.green,
              width: `${Math.max(3, part * 100)}%`,
            }}
          />
        )}
      </View>
    </View>
  );
}
export function Stats({
  items,
  history,
  now,
  open,
}: {
  items: Item[];
  history: RecordLook[];
  now: Date;
  open: (piece: Item) => void;
}) {
  const { s } = useTheme();
  const [period, setPeriod] = useState(0),
    [all, showAll] = useState(false);
  const { looks, used, idle, share } = useMemo(
      () => usage(items, history, now, periods[period]),
      [items, history, now, period],
    ),
    money = useMemo(() => costs(items, history, now), [items, history, now]);
  const times = (n: number) => some(n, "uso", "usos");
  return (
    <>
      <Choices
        label=""
        values={["30 dias", "90 dias", "Tudo"]}
        value={period}
        set={setPeriod}
      />
      <View style={s.box}>
        <Text style={s.title}>{share}%</Text>
        <Text style={s.body}>
          do armário em uso: {used.length} de {count(items.length)}, em{" "}
          {some(looks, "look registrado", "looks registrados")}.
        </Text>
        <Text style={s.note}>
          Conta o que você marcou com “Usei hoje”
          {periods[period] ? " nos últimos " + periods[period] + " dias" : ""}.
        </Text>
      </View>
      {used.length > 0 && (
        <>
          <Text style={s.sub}>Mais usadas</Text>
          {used.slice(0, 5).map((x) => (
            <Row
              key={x.piece.id}
              piece={x.piece}
              text={times(x.uses)}
              part={x.uses / used[0].uses}
            />
          ))}
        </>
      )}
      {idle.length > 0 && (
        <>
          <Text style={s.sub}>Sem uso no período ({idle.length})</Text>
          <View style={s.wrap}>
            {(all ? idle : idle.slice(0, 6)).map((x) => (
              <Btn key={x.id} text={x.name} on={() => open(x)} />
            ))}
            {idle.length > 6 && (
              <Btn
                text={all ? "Mostrar menos" : "Ver todas"}
                kind="link"
                on={() => showAll(!all)}
              />
            )}
          </View>
        </>
      )}
      <Text style={s.sub}>Custo por uso</Text>
      {money.total ? (
        <>
          <Text style={s.body}>
            {reais(money.total)} em peças com preço
            {money.idle
              ? ", sendo " + reais(money.idle) + " ainda sem uso"
              : ""}
            .
          </Text>
          {money.list.slice(0, 5).map((x) => (
            <Row
              key={x.piece.id}
              piece={x.piece}
              text={reais(x.each) + " · " + times(x.uses)}
            />
          ))}
          <Text style={s.note}>
            Preço dividido por todos os usos registrados, da peça que mais
            compensou em diante.
          </Text>
        </>
      ) : (
        <Text style={s.body}>
          Informe o preço ao editar uma peça para ver quanto cada uso custou. O
          preço fica só neste aparelho e no seu backup.
        </Text>
      )}
    </>
  );
}
