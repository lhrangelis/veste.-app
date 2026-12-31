import React from "react";
import { Pressable, Text, View } from "react-native";
import Feather from "@expo/vector-icons/Feather";
import { useTheme, Btn, Flat, Title } from "../ui";
import {
  called,
  events,
  key,
  peak,
  type Item,
  type RecordLook,
} from "../domain/looks";
import { clean as washed, dirty } from "../domain/laundry";
import type { Why } from "../domain/opinions";
import type { Plan } from "../domain/plan";
import { count, placed } from "../domain/text";
import { savedAt } from "../domain/validity";
import type { Data } from "../state/store";
import { WashPrompt } from "./Laundry";
import { PlanNotice } from "./PlanNotice";
import { WhyNot } from "./WhyNot";

const hour = (h: number) => String(h).padStart(2, "0") + "h";
// O look mostrado no Início e o que se sabe sobre ele.
export type Shown = {
  // Vazio quando não há look possível. `message` diz o que falta.
  pieces: Item[];
  message: string;
  // Lugar entre as sugestões, ou -1 se a pessoa montou ou abriu o look.
  place: number;
  total: number;
  reason?: string;
  favorite: boolean;
  // Look agendado para hoje, e se é ele que está na tela.
  plan: Plan | null;
  onPlan: boolean;
  // O que no look agendado não combina com o clima.
  doubts: string[];
  // Lugar entre as ideias do Gemini, ou -1. `null` com ele desligado.
  idea: { place: number; total: number } | null;
};
export type HomeActions = {
  go: (page: number) => void;
  refresh: () => void;
  feel: (value: number) => void;
  unlock: (id: string) => void;
  launder: (ids: string[], to: typeof washed | typeof dirty) => void;
  skipWash: () => void;
  explain: (why: Why, piece?: string) => void;
  skipWhy: () => void;
  unplan: () => void;
  mark: (action: RecordLook["action"]) => void;
  others: () => void;
  backToPlan: () => void;
  next: () => void;
  ask: () => void;
  nextIdea: () => void;
  wake: () => void;
  clearNo: () => void;
};
export function Home({
  db,
  look,
  feel,
  old,
  asleep,
  worn,
  refused,
  on,
}: {
  db: Data;
  look: Shown;
  // Como a pessoa está agora: -1 com frio, 1 com calor.
  feel: number;
  // Data do clima salvo, se já passou.
  old: string | null;
  // Quantas peças estão esquecidas.
  asleep: number;
  // Peças do último uso, à espera da resposta sobre a lavagem.
  worn: string[];
  // Recusa à espera do motivo.
  refused: RecordLook | null;
  on: HomeActions;
}) {
  const { s, c } = useTheme();
  const { ctx, items, history } = db;
  const {
    pieces,
    message,
    place,
    total,
    reason,
    favorite,
    plan,
    onPlan,
    doubts,
    idea,
  } = look;
  const washing = items.filter((x) => x.status === dirty);
  const used = items.filter((x) => worn.includes(x.id) && !x.status);
  return (
    <>
      <Title
        text="Look do Dia"
        meta={
          (ctx.city || "Clima manual") +
          "  ·  " +
          hour(ctx.start) +
          " → " +
          hour(ctx.end)
        }
      />
      <Pressable
        accessibilityRole="button"
        onPress={() => on.go(2)}
        style={[s.box, s.row]}
      >
        <Feather
          name={ctx.start >= 18 ? "moon" : "sun"}
          size={19}
          color={c.green}
        />
        <View
          style={{
            flex: 1,
            flexDirection: "row",
            flexWrap: "wrap",
            justifyContent: "space-between",
            columnGap: 12,
          }}
        >
          <Text style={s.label}>
            {ctx.temp}° · mín. {ctx.low}°
            {peak(ctx) > ctx.temp ? " · máx. " + peak(ctx) + "°" : ""}
          </Text>
          <Text style={s.body}>{events[ctx.event]}</Text>
        </View>
        <Feather name="edit-2" size={16} color={c.green} />
      </Pressable>
      {!db.updated ? (
        <Text style={s.note}>
          Clima inicial de exemplo. Toque acima para informar a cidade e
          consultar a previsão.
        </Text>
      ) : (
        <Text style={s.note}>
          {ctx.source} · chuva {ctx.rain}%
          {db.updated > 0 ? " · " + savedAt(db.updated, new Date()) : ""}
        </Text>
      )}
      {!!old && (
        <View style={s.box}>
          <Text style={s.label}>Este clima era para {old.slice(0, 5)}</Text>
          <Text style={s.note}>
            As sugestões abaixo ainda seguem essa temperatura.
          </Text>
          <Btn
            text={ctx.city ? "Atualizar previsão" : "Informar o clima de agora"}
            icon={ctx.city ? "refresh-cw" : "edit-2"}
            on={() => (ctx.city ? on.refresh() : on.go(2))}
          />
        </View>
      )}
      {items.length > 0 && (
        <View style={s.wrap}>
          <Btn
            text="Estou com frio"
            icon="wind"
            kind={feel < 0 ? "active" : "normal"}
            on={() => on.feel(-1)}
          />
          <Btn
            text="Estou com calor"
            icon="thermometer"
            kind={feel > 0 ? "active" : "normal"}
            on={() => on.feel(1)}
          />
        </View>
      )}
      {ctx.locks.length > 0 && !onPlan && (
        <View style={s.wrap}>
          {items
            .filter((x) => ctx.locks.includes(x.id))
            .map((x) => (
              <Btn
                key={x.id}
                text={"Desafixar " + x.name}
                icon="lock"
                kind="active"
                on={() => on.unlock(x.id)}
              />
            ))}
        </View>
      )}
      {!!used.length && (
        <WashPrompt
          key={worn.join()}
          pieces={used}
          send={(list) => on.launder(list, dirty)}
          skip={on.skipWash}
        />
      )}
      {refused && (
        <WhyNot
          key={key(refused.ids)}
          pieces={refused.ids.flatMap(
            (id) => items.find((x) => x.id === id) ?? [],
          )}
          send={on.explain}
          skip={on.skipWhy}
        />
      )}
      {!!plan?.problems.length && (
        <PlanNotice
          plan={plan}
          release={(list) => on.launder(list, washed)}
          remove={on.unplan}
        />
      )}
      {pieces.length ? (
        <>
          <Flat pieces={pieces} />
          <View style={s.row}>
            <View style={{ flex: 1 }}>
              <Text style={s.meta}>
                {onPlan
                  ? "Planejado para hoje"
                  : idea && idea.place >= 0
                    ? "Ideia do Gemini · " + placed(idea.place, idea.total)
                    : place < 0
                      ? "Sua seleção"
                      : placed(place, total)}
              </Text>
              <Text style={s.sub}>
                {pieces[0].name} + {pieces[1].name}
              </Text>
            </View>
            <Btn
              icon="heart"
              text={favorite ? "Favorito" : "Favoritar"}
              kind={favorite ? "active" : "link"}
              on={() => on.mark("fav")}
            />
          </View>
          <Text style={s.body}>
            {(!onPlan && reason) || pieces.map(called).join(" · ")}
          </Text>
          {doubts.map((text) => (
            <Text key={text} style={s.label}>
              {text}
            </Text>
          ))}
          <View style={s.wrap}>
            <Btn text="Ajustar peças" icon="sliders" on={() => on.go(8)} />
            <Btn text="Usei hoje" icon="check" on={() => on.mark("use")} />
          </View>
          {onPlan && total > 0 && (
            <Btn
              text="Ver outras sugestões"
              kind="primary"
              icon="arrow-right"
              on={on.others}
            />
          )}
          {!onPlan && plan && !plan.problems.length && (
            <Btn
              text="Voltar ao look planejado"
              icon="calendar"
              on={on.backToPlan}
            />
          )}
          {!onPlan && total > 1 && (
            <Btn
              text="Montar outro look"
              kind="primary"
              icon="arrow-right"
              on={on.next}
            />
          )}
          {idea && idea.place >= 0 && idea.place + 1 < idea.total && (
            <Btn text="Próxima ideia do Gemini" icon="zap" on={on.nextIdea} />
          )}
          {idea && (
            <Btn
              text={
                idea.total
                  ? "Pedir novas ideias ao Gemini"
                  : "Pedir ideias ao Gemini"
              }
              icon="zap"
              on={on.ask}
            />
          )}
          <View style={s.wrap}>
            <Btn text="Não curti" icon="thumbs-down" on={() => on.mark("no")} />
            <Btn text="Planejar" icon="calendar" on={() => on.go(3)} />
          </View>
        </>
      ) : (
        <>
          <View style={s.box}>
            <Feather
              name={washing.length ? "droplet" : "camera"}
              size={30}
              color={c.green}
            />
            <Text style={s.sub}>
              {washing.length
                ? "Falta roupa limpa para um look"
                : items.length
                  ? "Ainda não dá para montar um look"
                  : "Vamos montar seu primeiro look?"}
            </Text>
            <Text style={s.body}>
              {washing.length
                ? count(washing.length) +
                  " na lavanderia. Libere o que já está limpo e as sugestões voltam."
                : items.length
                  ? message
                  : "Comece com uma parte de cima, uma de baixo e um calçado. Ou combine uma peça única com um calçado."}
            </Text>
          </View>
          {!!washing.length && (
            <Btn
              kind="primary"
              text={"Liberar lavanderia (" + washing.length + ")"}
              icon="check"
              on={() =>
                on.launder(
                  washing.map((x) => x.id),
                  washed,
                )
              }
            />
          )}
          <Btn
            kind={washing.length ? "normal" : "primary"}
            text="Adicionar peça"
            icon="plus"
            on={() => on.go(5)}
          />
          <Btn text="Revisar guarda-roupa" on={() => on.go(1)} />
        </>
      )}
      {asleep > 0 && (
        <Btn
          text={"Usar uma peça esquecida (" + asleep + ")"}
          icon="refresh-cw"
          on={on.wake}
        />
      )}
      <Btn text="Alterar clima e ocasião" kind="link" on={() => on.go(2)} />
      {history.some((r) => r.action === "no") && (
        <Btn text="Limpar recusas" on={on.clearNo} />
      )}
    </>
  );
}
