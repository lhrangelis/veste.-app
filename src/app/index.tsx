import React, { useEffect, useState, useRef, useMemo } from "react";
import {
  View,
  Text,
  ScrollView,
  Platform,
  AppState,
  BackHandler,
  useColorScheme,
  Keyboard,
  KeyboardAvoidingView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { SplashScreen } from "expo-router";
import {
  useFonts,
  DMSerifDisplay_400Regular,
} from "@expo-google-fonts/dm-serif-display";
import Feather from "@expo/vector-icons/Feather";
import * as picker from "expo-image-picker";
import { setBackgroundColorAsync } from "expo-system-ui";
import { Theme, themes, Btn, Title } from "../ui";
import {
  rank,
  combine,
  key,
  feelToday,
  peak,
  blocker,
  traits,
  type Item,
  type Context,
  type RecordLook,
} from "../domain/looks";
import {
  clean,
  read,
  restore,
  save,
  secret,
  shot,
  type Data,
} from "../state/data";
import { AddPiece, limit } from "../screens/AddPiece";
import { Home as Today } from "../screens/Home";
import { Gemini } from "../screens/Gemini";
import { Outing } from "../screens/Outing";
import { PieceForm } from "../screens/PieceForm";
import { Planner } from "../screens/Planner";
import { Profile } from "../screens/Profile";
import {
  Brand,
  Busy,
  LeaveDialog,
  Nav,
  Notice,
  Opening,
} from "../screens/Shell";
import { Wardrobe } from "../screens/Wardrobe";
import { Backup } from "../screens/Backup";
import type { Why } from "../domain/opinions";
import { clean as washed, dirty, wash } from "../domain/laundry";
import { dateText, daysBetween, rollDay, toDate } from "../domain/dates";
import { planFor } from "../domain/plan";
import { pin } from "../domain/adjust";
import { dropPiece, outfit, putPiece, tripPlans } from "../domain/wardrobe";
import { Adjust } from "../screens/Adjust";
import { forgotten, rescue, since, type Forgotten } from "../domain/forgotten";
import { Records } from "../screens/Records";
import { TripPlan } from "../screens/TripPlan";
import { briefly, count, some } from "../domain/text";
import { changed, typedWeather as fresh } from "../domain/draft";
import { open } from "../domain/shelf";
import { expired } from "../domain/validity";
import { degrees, price, typed } from "../domain/number";
import { Stats } from "../screens/Stats";
import { Review } from "../screens/Review";
import { batch, settle, toReview, type Doubt } from "../domain/review";
import { UseLog } from "../screens/UseLog";
import { addUse, unconfirmed } from "../domain/history";
import { Reminders } from "../screens/Reminders";
import { backupDue } from "../domain/reminders";
import { canRemind, schedule } from "../backend/notify";
import { isDark } from "../domain/palette";
import { analyze } from "../backend/photo";
import * as gemini from "../backend/gemini";
import { explain as geminiSays, type Idea, type Seen } from "../domain/gemini";
import { cities, explain, forecast, planForecast } from "../backend/weather";
import { mismatch, pending } from "../domain/outlook";

const today = () => dateText(new Date());
const instant = () => Date.now();
// O instante do cadastro. Duas peças nunca dividem o mesmo.
const freshId = (items: Item[]) => {
  let n = instant();
  while (items.some((x) => x.id === String(n))) n++;
  return String(n);
};
const filled =
    "Preenchido pelo Gemini a partir da foto. Confira antes de salvar.",
  nothing =
    "O Gemini não encontrou uma roupa nesta foto. Preencha os dados ou troque a foto.";
// Lugar do look entre as ideias, ou -1.
const onIdea = (ideas: Idea[], ids: string[]) =>
  ideas.findIndex((x) => key(x.ids) === key(ids));
// Tela para onde o botão Voltar do Android leva.
const above: Record<number, number> = { 5: 1, 6: 1, 11: 1, 9: 3, 10: 4, 12: 3 };
export default function Home() {
  const [fonts, fontError] = useFonts({
    Display: DMSerifDisplay_400Regular,
    ...Feather.font,
  });
  const [db, setDb] = useState<Data>(clean),
    [ready, setReady] = useState(false),
    [page, setPage] = useState(0);
  const [draft, edit] = useState<Item | null>(null),
    [notice, setNotice] = useState<{
      text: string;
      brief: boolean;
      undo?: () => void;
    }>({ text: "", brief: false }),
    [busy, setBusy] = useState(""),
    [error, fail] = useState(""),
    [confirm, ask] = useState(false);
  const [shelf, setShelf] = useState(open),
    [index, select] = useState(0),
    // IDs do look montado à mão ou reaberto.
    [custom, setCustom] = useState<string[] | null>(null);
  // Chave do Gemini, vazia com ele desligado, e as últimas ideias dele.
  const [brain, setBrain] = useState(""),
    [ideas, setIdeas] = useState<Idea[]>([]);
  const swap = (list: Item[] | null) =>
    setCustom(list && list.map((x) => x.id));
  const [c, setC] = useState(clean.ctx),
    [nums, setNums] = useState(fresh(c)),
    [name, setName] = useState(""),
    [date, setDate] = useState(today());
  const msg = notice.text;
  // Erros e orientações ficam até a pessoa agir. Confirmações somem sozinhas.
  const note = (text: string) => setNotice({ text, brief: false });
  const done = (text: string, undo?: () => void) =>
    setNotice({ text, brief: true, undo });
  useEffect(() => {
    if (!notice.brief) return;
    const timer = setTimeout(
      () =>
        setNotice((now) => (now === notice ? { text: "", brief: false } : now)),
      briefly(notice.text, !!notice.undo),
    );
    return () => clearTimeout(timer);
  }, [notice]);
  // Preço como foi digitado. A peça guarda só o número.
  const [cost, setCost] = useState("");
  const [photoPair, pair] = useState<string[]>([]);
  // Fotos escolhidas de uma vez e qual delas está em revisão.
  const [queue, setQueue] = useState<{
    list: picker.ImagePickerAsset[];
    at: number;
  } | null>(null);
  // Cidades com o mesmo nome, à espera da escolha.
  const [towns, setTowns] = useState<string[]>([]);
  // Peças do último uso, à espera da resposta sobre a lavagem.
  const [worn, wear] = useState<string[]>([]);
  // Recusa recém-gravada, à espera do motivo.
  const [refused, refuse] = useState<RecordLook | null>(null);
  // Look agendado que a pessoa dispensou para ver as sugestões.
  const [skipped, skip] = useState("");
  const [day, setDay] = useState(today);
  const [turn, setTurn] = useState(0);
  // Página de destino à espera da decisão sobre a peça não salva.
  const [exit, setExit] = useState<number | null>(null);
  const saving = useRef(false);
  // Dados já gravados, para uma consulta que termina depois de outra mudança.
  const latest = useRef<Data>(clean);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const { ctx, items, history } = db;
  const night = isDark(db.theme, useColorScheme() === "dark");
  const theme = night ? themes.dark : themes.light;
  const { s, c: colors } = theme;
  useEffect(() => {
    // Área atrás do app: transições no Android e margens no navegador.
    void setBackgroundColorAsync(colors.cream).catch(() => {});
  }, [colors.cream]);
  const blocked = blocker(ctx.avoid);
  // Mudança não salva em uma peça, em Montar look ou no Perfil. Uma foto nova
  // conta desde o começo.
  const saved = draft && items.find((x) => x.id === draft.id);
  const unsaved =
    page === 6
      ? !!draft && JSON.stringify(draft) !== JSON.stringify(saved)
      : page === 2
        ? changed(ctx, c, nums)
        : page === 4 && !!db.name && (name !== db.name || changed(ctx, c));
  function leave(n: number) {
    // Tocar na própria aba não perde o que está sendo preenchido.
    if (unsaved && n === page) return;
    if (unsaved) setExit(n);
    else go(n);
  }
  function go(n: number) {
    setExit(null);
    setPage(n);
    if (n !== 6) setQueue(null);
    ask(false);
    setTowns([]);
    refuse(null);
    note("");
    scroll.current?.scrollTo({ y: 0, animated: false });
    if (n === 2 || n === 4) {
      setC(ctx);
      setNums(fresh(ctx));
      setName(db.name);
    }
  }
  // A tela só muda depois da gravação. Em caso de falha, tudo continua como
  // estava, inclusive o formulário, e basta repetir a ação.
  async function persist(
    change: Partial<Data>,
    added?: Item,
    removed?: string[],
  ) {
    if (saving.current) return false;
    saving.current = true;
    const slow = setTimeout(() => setBusy("Salvando…"), 300);
    try {
      const next = { ...latest.current, ...change };
      await save(next, added, removed);
      latest.current = next;
      setDb(next);
      note("");
      return true;
    } catch {
      note(
        "Não foi possível salvar e nada foi alterado. Confira o espaço livre no aparelho e tente de novo.",
      );
      return false;
    } finally {
      clearTimeout(slow);
      setBusy("");
      saving.current = false;
    }
  }
  // Apaga ou recusa com volta. Toda gravação fecha o aviso anterior, então
  // `before` ainda é o histórico certo quando a pessoa toca em "Desfazer".
  async function drop(
    next: RecordLook[],
    text: string,
    after?: () => void,
    back?: () => void,
  ) {
    const before = latest.current.history;
    if (!(await persist({ history: next }))) return;
    after?.();
    done(text, async () => {
      if (!(await persist({ history: before }))) return;
      refuse(null);
      back?.();
      done("Desfeito.");
    });
  }
  async function restoreAll(data: Data) {
    if (saving.current) return false;
    saving.current = true;
    setBusy("Restaurando…");
    try {
      const next = await restore({
        ...data,
        reminders: latest.current.reminders,
      });
      latest.current = next;
      setDb(next);
      setName(next.name);
      setC(next.ctx);
      setNums(fresh(next.ctx));
      edit(null);
      reset();
      wear([]);
      setPage(0);
      scroll.current?.scrollTo({ y: 0, animated: false });
      done("Backup restaurado.");
      return true;
    } catch {
      note(
        "Não foi possível restaurar e o armário atual foi mantido. Confira o espaço livre no aparelho.",
      );
      return false;
    } finally {
      setBusy("");
      saving.current = false;
    }
  }
  useEffect(() => {
    void secret.read().then(setBrain);
    read()
      .then((data) => {
        latest.current = data;
        setDb(data);
        setName(data.name);
        setC(data.ctx);
        setNums(fresh(data.ctx));
        setReady(true);
        if (!data.name) setPage(4);
      })
      .catch(() => fail("Não consegui abrir os dados locais. Reinicie o app."));
  }, []);
  useEffect(() => {
    // O app pode passar a noite aberto em segundo plano.
    let last = today();
    const sub = AppState.addEventListener("change", () => {
      const now = today(),
        before = last;
      last = now;
      setDay(now);
      setDate((chosen) => rollDay(chosen, before, now));
    });
    return () => sub.remove();
  }, []);
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (busy) return true;
      if (exit !== null) {
        setExit(null);
        return true;
      }
      if (!page || !db.name) return false;
      const up = above[page] ?? 0;
      if (unsaved) {
        setExit(up);
        return true;
      }
      setPage(up);
      scroll.current?.scrollTo({ y: 0, animated: false });
      ask(false);
      note("");
      return true;
    });
    return () => sub.remove();
  }, [page, busy, db.name, unsaved, exit]);
  // Refaz os avisos ao abrir, mudar as opções ou concluir um backup. Sem nenhum
  // ligado desde a abertura, não há o que cancelar.
  const armed = useRef(false);
  const { reminders, backup: backedUp } = db;
  useEffect(() => {
    const on = !!reminders.look || reminders.backup;
    if (!canRemind || !ready || (!on && !armed.current)) return;
    armed.current = on;
    schedule(
      reminders,
      backupDue({ items: latest.current.items, backup: backedUp }, new Date()),
    ).catch(() => {});
  }, [ready, reminders, backedUp, items.length]);
  // Com o teclado aberto, a barra de abas sai para sobrar espaço ao campo.
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    if (Platform.OS === "web") return;
    const subs = [
      Keyboard.addListener("keyboardDidShow", () => setTyping(true)),
      Keyboard.addListener("keyboardDidHide", () => setTyping(false)),
    ];
    return () => subs.forEach((x) => x.remove());
  }, []);
  const dayDate = useMemo(() => toDate(day)!, [day]);
  const feel = feelToday(ctx, day);
  const { looks, message } = useMemo(
    () => rank(items, { ...ctx, feel }, history, toDate(day)!),
    [items, ctx, feel, history, day],
  );
  const look = looks[index % Math.max(1, looks.length)];
  const plan = useMemo(
    () => planFor(day, items, history, ctx.avoid),
    [day, items, history, ctx.avoid],
  );
  const asleep = useMemo(
    () => forgotten(items, history, ctx.avoid, toDate(day) ?? new Date()),
    [items, history, ctx.avoid, day],
  );
  const planned =
    plan && !plan.problems.length && skipped !== day + key(plan.record.ids)
      ? plan.pieces
      : null;
  const chosen = custom && outfit(custom, items, ctx.avoid);
  const pieces = chosen?.ready
    ? chosen.pieces
    : (planned ?? look?.pieces ?? []);
  const ids = pieces.map((x) => x.id);
  // Favoritar ou registrar o uso não muda o look. Se ele continua entre as
  // sugestões, mantém o lugar e o motivo.
  const place = looks.findIndex((x) => key(x.ids) === key(ids));
  const shown = key(ids);
  const idea = onIdea(ideas, ids);
  const reason = useMemo(
    () =>
      ideas[idea]?.reason ??
      looks[place]?.reason ??
      combine(items, { ...ctx, feel, locks: [] }, history, toDate(day)!)
        .variants(ids)
        .find((x) => key(x.ids) === key(ids))?.reason,
    [ideas, idea, looks, place, items, ctx, feel, history, day, shown], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const onPlan = !!planned && key(ids) === key(planned.map((x) => x.id));
  const favorite = history.some(
    (r) => r.action === "fav" && key(r.ids) === key(ids),
  );
  async function mark(action: RecordLook["action"]) {
    if (!ids.length) return;
    if (action === "plan") {
      const day = toDate(date);
      if (!day) {
        note("Informe uma data válida em DD/MM/AAAA.");
        return;
      }
      if (daysBetween(new Date(), day) < 0) {
        note("Escolha hoje ou uma data futura.");
        return;
      }
    }
    if (action === "use") {
      if (!(await persist({ history: addUse(history, ids, today()) }))) return;
      refuse(null);
      wear(ids);
      swap(pieces);
      done("Uso registrado hoje.");
      scroll.current?.scrollTo({ y: 0 });
      return;
    }
    const old = history.filter(
      (r) =>
        !(
          r.action === action &&
          key(r.ids) === key(ids) &&
          (action === "fav" || r.date === date)
        ),
    );
    const remove = action === "fav" && favorite;
    const record: RecordLook = {
      action,
      ids,
      date: action === "plan" ? date : today(),
    };
    if (action === "no") {
      await drop(
        [record, ...old],
        "Look retirado das sugestões.",
        () => {
          refuse(record);
          reset();
          if (onPlan) skip(day + key(ids));
        },
        () => {
          if (onPlan) skip("");
          else swap(pieces);
        },
      );
      scroll.current?.scrollTo({ y: 0 });
      return;
    }
    const ok = await persist({ history: remove ? old : [record, ...old] });
    if (!ok) return;
    refuse(null);
    swap(pieces);
    done(
      remove
        ? "Removido dos favoritos."
        : {
            fav: "Look favoritado.",
            plan: "Look agendado para " + date + ".",
          }[action],
    );
    scroll.current?.scrollTo({ y: 0 });
    // A cidade já foi confirmada em uma consulta anterior.
    if (action === "plan" && date !== day && ctx.city.includes(" • "))
      void checkPlans(date);
  }
  // Uso em um dia escolhido no calendário. Volta com "Desfazer".
  const logUse = (ids: string[], day: string) =>
    drop(
      addUse(latest.current.history, ids, day),
      day === today()
        ? "Uso registrado hoje."
        : "Uso registrado em " + day + ".",
      () => {
        if (page !== 3) go(3);
      },
    );
  // Consulta os dias agendados. Ao agendar, `only` avisa sobre a data escolhida
  // e uma falha não incomoda: a consulta pode ser repetida em Planejamento.
  async function checkPlans(only?: string) {
    const list = pending(
      latest.current.history,
      db.trip,
      ctx.city,
      toDate(day)!,
    );
    if (!list.length) {
      if (!only)
        note(
          ctx.city.trim()
            ? "A previsão só alcança 16 dias."
            : "Informe a cidade em Montar look para conferir a previsão.",
        );
      return;
    }
    if (!only) setBusy("Consultando a previsão…");
    let days;
    try {
      days = (
        await Promise.all(list.map((x) => planForecast(x.city, x.dates)))
      ).flat();
    } catch (error) {
      if (!only) note(explain(error, "confira a cidade em Montar look"));
      return;
    } finally {
      if (!only) setBusy("");
    }
    if (!(await persist({ outlook: { saved: instant(), days } }))) return;
    const found = days.find((d) => d.date === only);
    if (!only) done("Previsão dos próximos looks atualizada.");
    else if (found) {
      const [warning] = mismatch(pieces, found, ctx.comfort);
      const text = "Look agendado para " + only + ". ";
      if (warning) note(text + warning);
      else done(text + "Previsão de " + found.low + "° a " + found.high + "°.");
    } else done("Look agendado para " + only + ".");
  }
  // Previsão guardada para um look da agenda, com o que não combina.
  function weatherOf(r: RecordLook, pieces: Item[]) {
    const found = db.outlook?.days.filter((d) => d.date === r.date) ?? [];
    const away = db.trip?.days.some(
      (d) => d.date === r.date && key(d.ids) === key(r.ids),
    );
    const sky =
      found.find((d) => d.city === (away ? db.trip!.city : ctx.city)) ??
      found[0];
    if (!sky || daysBetween(toDate(day)!, toDate(r.date)!) < 0) return null;
    return {
      text:
        sky.city.split(" • ")[0] +
        ", das 8h às 22h: " +
        sky.low +
        "° a " +
        sky.high +
        "° · chuva " +
        sky.rain +
        "% · consulta de " +
        dateText(new Date(db.outlook!.saved)).slice(0, 5),
      warnings: mismatch(pieces, sky, ctx.comfort),
    };
  }
  async function explainNo(why: Why, piece?: string) {
    const ok = await persist({
      history: latest.current.history.map((r) =>
        r === refused ? { ...r, why, ...(piece ? { piece } : {}) } : r,
      ),
    });
    if (!ok) return;
    refuse(null);
    reset();
    done("Anotado. As sugestões já consideram isso.");
  }
  async function launder(list: string[], to: typeof washed | typeof dirty) {
    if (!(await persist(wash({ items, ctx }, list, to)))) return;
    wear([]);
    reset();
    done(
      to === dirty
        ? count(list.length) + " na lavanderia."
        : count(list.length) +
            (list.length === 1 ? " liberada." : " liberadas."),
    );
  }
  // Um toque refaz a sugestão. Outro toque no mesmo botão volta ao normal.
  async function feelNow(value: number) {
    const next = { ...ctx, feel: feel === value ? 0 : value, feelDay: day };
    const [best] = rank(items, next, history, toDate(day)!).looks;
    if (!(await persist({ ctx: next }))) return;
    if (plan) skip(day + key(plan.record.ids));
    reset();
    if (next.feel && best && key(best.ids) === key(ids))
      done(
        "Esta já é a opção mais " +
          (value < 0 ? "quente" : "leve") +
          " para esta ocasião.",
      );
  }
  // Cada toque sem peça escolhida passa para a próxima esquecida.
  function wake(chosen?: Forgotten) {
    const found = rescue(
      chosen ? [chosen] : asleep,
      items,
      { ...ctx, feel },
      history,
      toDate(day)!,
    );
    if (!found.length) {
      note(
        "Não há combinação com " +
          (chosen ? chosen.piece.name : "estas peças") +
          " agora. Confira o que está disponível ou limpe as recusas.",
      );
      return;
    }
    const pick = found[turn % found.length];
    setTurn(chosen ? 0 : turn + 1);
    swap(pick.look.pieces);
    go(0);
    done(pick.piece.name + ", " + since(pick) + ".");
  }
  // Os looks da viagem substituem o que ela mesma já tinha agendado.
  async function packAgenda() {
    const { history: next, planned, skipped } = tripPlans(latest.current);
    if (!planned) {
      note("Faltam peças nos looks da mala. Refaça a mala antes de agendar.");
      return;
    }
    if (!(await persist({ history: next }))) return;
    go(3);
    if (skipped)
      note(
        "Looks da viagem na agenda. " +
          some(skipped, "dia ficou", "dias ficaram") +
          " de fora por falta de peça.",
      );
    else done("Looks da viagem na agenda.");
  }
  const unlock = (id: string) =>
    persist({ ctx: { ...ctx, locks: ctx.locks.filter((x) => x !== id) } });
  function showOthers() {
    skip(day + key(ids));
    reset();
    go(0);
  }
  function backToPlan() {
    skip("");
    reset();
    go(0);
  }
  function nextLook() {
    select((Math.max(0, place < 0 ? index : place) + 1) % looks.length);
    swap(null);
    go(0);
  }
  // O Gemini vê as fotos e devolve até três looks, já conferidos.
  async function askIdeas() {
    setBusy("O Gemini está vendo suas roupas…");
    try {
      const found = await gemini.advise(brain, {
        items,
        ctx: { ...ctx, feel },
        history,
        now: dayDate,
        shown: ideas.map((x) => x.ids),
      });
      if (!found.length) {
        note(
          "O Gemini não achou outro look bom com as peças disponíveis. As sugestões do aparelho continuam valendo.",
        );
        return;
      }
      setIdeas(found);
      refuse(null);
      setCustom(found[0].ids);
      go(0);
    } catch (error) {
      note(geminiSays(error) + " As sugestões do aparelho continuam valendo.");
    } finally {
      setBusy("");
    }
  }
  function nextIdea() {
    setCustom(ideas[idea + 1].ids);
    go(0);
  }
  async function startGemini(key: string) {
    setBusy("Testando a chave…");
    try {
      await gemini.check(key);
    } catch (error) {
      note(geminiSays(error) + " O Gemini continua desligado.");
      return false;
    } finally {
      setBusy("");
    }
    try {
      await secret.keep(key);
    } catch {
      note("A chave funciona, mas não foi possível guardá-la no aparelho.");
      return false;
    }
    setBrain(key);
    done("Gemini ligado.");
    return true;
  }
  async function stopGemini() {
    try {
      await secret.forget();
    } catch {
      note("Não foi possível apagar a chave. Tente de novo.");
      return;
    }
    setBrain("");
    setIdeas([]);
    done("Gemini desligado e chave apagada.");
  }
  // Refaz os dados da peça aberta. Situação, preço e favorita não mudam.
  async function fill() {
    if (!draft) return;
    setBusy("O Gemini está vendo a foto…");
    try {
      const seen = await gemini.see(brain, draft.photo);
      if (seen) edit({ ...draft, ...seen });
      note(seen ? filled : nothing);
      scroll.current?.scrollTo({ y: 0, animated: false });
    } catch (error) {
      note(geminiSays(error) + " Os dados da peça não mudaram.");
    } finally {
      setBusy("");
    }
  }
  const clearNo = () =>
    drop(
      history.filter((r) => r.action !== "no"),
      "Recusas limpas. As sugestões voltam a considerar tudo.",
      () => {
        refuse(null);
        reset();
      },
      reset,
    );
  async function saveProfile() {
    if (!name.trim()) {
      note("Preencha seu nome.");
      return;
    }
    if (!(await persist({ name: name.trim(), ctx: c }))) return;
    reset();
    go(db.name ? 0 : 5);
  }
  async function erase() {
    if (!confirm) return ask(true);
    const ok = await persist(
      clean,
      undefined,
      items.map((x) => x.id),
    );
    if (!ok) return;
    const forgot = await secret.forget().then(
      () => true,
      () => false,
    );
    if (forgot) setBrain("");
    setC(clean.ctx);
    setName("");
    edit(null);
    reset();
    ask(false);
    if (forgot) done("Dados removidos.");
    else
      note(
        "Dados removidos, mas a chave do Gemini continua no aparelho. Desligue o Gemini no Perfil.",
      );
  }
  function reset() {
    swap(null);
    select(0);
    setIdeas([]);
  }
  async function capture(
    camera: boolean,
    restored?: picker.ImagePickerResult,
    target?: Item,
    several = false,
  ) {
    let opening = !restored;
    try {
      if (
        !restored &&
        camera &&
        Platform.OS !== "web" &&
        !(await picker.requestCameraPermissionsAsync()).granted
      ) {
        note(
          "Permita a câmera nas configurações ou escolha uma foto da galeria.",
        );
        return;
      }
      const options: picker.ImagePickerOptions = {
        mediaTypes: ["images"],
        quality: 0.9,
        // O app enquadra a peça sozinho. Cortar à mão fica para quando ele não
        // consegue, ao trocar a foto.
        ...(several
          ? {
              allowsMultipleSelection: true,
              selectionLimit: limit,
              orderedSelection: true,
            }
          : { allowsEditing: !!target }),
      };
      // Se não der para guardar, só se perde a volta à peça certa caso o
      // Android feche o app durante a foto.
      if (!restored && target)
        await shot.keep(target, instant()).catch(() => {});
      const result =
        restored ??
        (await (camera
          ? picker.launchCameraAsync(options)
          : picker.launchImageLibraryAsync(options)));
      opening = false;
      if (!restored && target) await shot.forget().catch(() => {});
      if (result.canceled) return;
      if (!target && result.assets.length > 1) {
        // Galerias antigas ignoram o limite.
        await reviewNext(result.assets.slice(0, limit), 0);
        return;
      }
      if (!target) setQueue(null);
      await examine(result.assets[0], target);
    } catch {
      if (target) await shot.forget().catch(() => {});
      note(
        !opening
          ? "Não foi possível ler a foto. Tente outra imagem ou use a galeria."
          : !camera
            ? "Não consegui abrir a galeria. Tente de novo."
            : Platform.OS === "android" && Number(Platform.Version) < 29
              ? "Não consegui abrir a câmera. Neste Android, ela também precisa do acesso ao armazenamento. Toque em Fotografar e permita, ou use a galeria."
              : "Não consegui abrir a câmera. Tente de novo ou use a galeria.",
      );
    }
  }
  // Abre a revisão da próxima foto legível. Uma que falhe não para as outras.
  async function reviewNext(
    list: picker.ImagePickerAsset[],
    from: number,
    message = "",
  ) {
    let failed = 0;
    for (let at = from; at < list.length; at++)
      try {
        const hint = await examine(list[at]);
        setQueue({ list, at });
        note(
          [
            message,
            failed
              ? some(
                  failed,
                  "foto não pôde ser lida.",
                  "fotos não puderam ser lidas.",
                )
              : "",
            hint,
          ]
            .filter(Boolean)
            .join(" "),
        );
        return;
      } catch {
        failed++;
      }
    edit(null);
    go(1);
    if (failed)
      note(
        [
          message,
          some(
            failed,
            "foto não pôde ser lida.",
            "fotos não puderam ser lidas.",
          ),
        ]
          .filter(Boolean)
          .join(" "),
      );
    else if (message) done(message);
  }
  // Analisa uma foto e abre a revisão. Devolve a orientação mostrada.
  async function examine(asset: picker.ImagePickerAsset, target?: Item) {
    try {
      const remote = !target && !!brain;
      setBusy(
        remote ? "O Gemini está vendo a foto…" : "Analisando no aparelho…",
      );
      let answer: Promise<Seen | null | Error> | undefined;
      const { photo, guess, cut } = await analyze(asset, (photo) => {
        if (remote)
          answer = gemini.see(brain, photo).catch((error: Error) => error);
      });
      const seen = await answer;
      // A foto real é a que fica. O recorte só entra se a pessoa pedir.
      pair(cut ? [photo, cut] : []);
      setCost(typed(target?.price));
      if (target) {
        edit({ ...target, photo });
        go(6);
        const hint = "Confira a nova foto e toque em Salvar peça.";
        note(hint);
        return hint;
      }
      edit({
        id: freshId(latest.current.items),
        photo,
        name: guess?.name || "",
        category: guess?.category ?? -1,
        color: guess?.color || "",
        style: ctx.style,
        ...traits(guess?.name || "", guess?.category ?? -1),
        status: 0,
        liked: false,
        // Com o Gemini ligado, o palpite da silhueta não vale: ele já chamou um
        // tênis de camisa. Melhor em branco do que errado.
        ...(remote && { name: "", category: -1, ...traits("", -1) }),
        ...(seen instanceof Error ? {} : seen),
      });
      go(6);
      if (seen !== undefined && !(seen instanceof Error)) {
        const hint = seen ? filled : nothing;
        note(hint);
        return hint;
      }
      const local = guess
        ? guess.category < 0
          ? "Fiquei em dúvida sobre a peça. Escolha a categoria e o nome abaixo."
          : "Sugestão da IA local. Revise categoria, cor, aquecimento e formalidade."
        : "Não consegui separar a peça do fundo. Preencha os dados abaixo ou toque em Trocar foto para cortar mais perto.";
      const hint = seen
        ? geminiSays(seen) +
          " Toque em Preencher com o Gemini para tentar de novo ou preencha à mão."
        : local;
      note(hint);
      return hint;
    } finally {
      setBusy("");
    }
  }
  function openPiece(x: Item) {
    pair([]);
    edit(x);
    setCost(typed(x.price));
    go(6);
  }
  useEffect(() => {
    if (ready && Platform.OS === "android")
      picker
        .getPendingResultAsync()
        .then(async (r) => {
          const piece = await shot.take(items, instant());
          if (r && "assets" in r && !r.canceled)
            void capture(false, r, piece ?? undefined);
          else if (piece) {
            // O app inteiro foi fechado e a foto se perdeu.
            openPiece(piece);
            note(
              "O Android fechou o Veste antes de receber a foto. Escolha ou tire de novo.",
            );
          }
        })
        .catch(() => note("Selecione novamente a foto."));
  }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps
  // Uma foto nova, inclusive de peça já cadastrada, precisa ir para o disco.
  const newPhoto = (x: Item) =>
    items.find((i) => i.id === x.id)?.photo === x.photo ? undefined : x;
  // Quem salva pelo formulário já viu aquecimento e formalidade.
  const seen = (x: Item) => ({ ...x, reviewed: true });
  // Em peça nova, aquecimento, formalidade e chuva acompanham o nome e a categoria
  // enquanto a pessoa não escolher outro valor. Peça já salva não muda sozinha.
  function describe(change: { name?: string; category?: number }) {
    if (!draft) return;
    const next = { ...draft, ...change };
    if (!items.some((x) => x.id === draft.id)) {
      const before = traits(draft.name, draft.category),
        after = traits(next.name, next.category);
      if (draft.warm === before.warm) next.warm = after.warm;
      if (draft.formal === before.formal) next.formal = after.formal;
      if (draft.rain === before.rain) next.rain = after.rain;
    }
    edit(next);
  }
  async function saveItem(again: boolean) {
    if (!draft) return;
    if (!draft.name.trim() || draft.category < 0) {
      note("Informe nome e categoria.");
      scroll.current?.scrollTo({ y: 0 });
      return;
    }
    if (Number.isNaN(draft.price)) {
      note("Confira o preço. Use, por exemplo, 129,90.");
      return;
    }
    const ok = await persist(
      putPiece(latest.current, seen(draft)),
      newPhoto(draft),
    );
    if (!ok) return;
    reset();
    // Mostra a peça salva, na ordem que a pessoa escolheu.
    setShelf({ ...open, order: shelf.order });
    if (queue && queue.at + 1 < queue.list.length) {
      await reviewNext(queue.list, queue.at + 1, "Peça salva.");
      return;
    }
    go(again ? 5 : 1);
    done("Peça salva.");
  }
  // Salva e fixa a peça, para as próximas sugestões girarem em torno dela.
  async function usePiece() {
    if (!draft) return;
    if (!draft.name.trim() || Number.isNaN(draft.price)) return;
    const next = putPiece(latest.current, seen(draft));
    const ok = await persist(
      {
        ...next,
        ctx: {
          ...next.ctx,
          locks: pin(next.items, next.ctx.locks, draft.id),
        },
      },
      newPhoto(draft),
    );
    if (!ok) return;
    reset();
    go(0);
  }
  async function removeItem(x: Item) {
    const ok = await persist(dropPiece(latest.current, x.id), undefined, [
      x.id,
    ]);
    if (!ok) return;
    reset();
    go(1);
  }
  async function review(shown: Doubt[], chosen: string[], left: number) {
    const ok = await persist({
      items: settle(latest.current.items, shown, chosen),
    });
    if (!ok) return;
    reset();
    go(left ? 11 : 1);
    done(
      chosen.length
        ? some(chosen.length, "peça ajustada.", "peças ajustadas.")
        : "Peças mantidas como estavam.",
    );
  }
  function update(p: Partial<Context>) {
    setC({ ...c, ...p });
  }
  function setNum(i: number, v: string) {
    // Digitada à mão, a máxima acompanha a saída até receber valor próprio.
    const tied = i === 2 && nums[5] === nums[2];
    setNums(nums.map((s, j) => (j === i || (tied && j === 5) ? v : s)));
    update({ source: "Manual" });
  }
  // Um toque no Início: mesma cidade, horário e ocasião, com a previsão nova.
  async function refresh() {
    setBusy("Consultando a previsão…");
    let result;
    try {
      result = await forecast(ctx);
    } catch (error) {
      if (cities(error).length) go(2);
      setTowns(cities(error));
      note(explain(error, "digite os valores em Montar look"));
      return;
    } finally {
      setBusy("");
    }
    if (!(await persist({ ctx: { ...ctx, ...result }, updated: instant() })))
      return;
    reset();
    done("Previsão atualizada.");
  }
  async function applyWeather(online: boolean, city = c.city) {
    const [start, end] = nums.map(Number),
      [temp, low, rain, high] = nums.slice(2).map(degrees);
    if (
      nums.slice(0, 2).some((v) => !v.trim()) ||
      ![start, end].every((n) => Number.isInteger(n) && n >= 0 && n <= 23)
    ) {
      note("Use horas inteiras de 0 a 23.");
      return;
    }
    const next = { ...c, city, start, end, temp, low, rain, high };
    if (online) {
      setBusy("Consultando a previsão…");
      try {
        const result = { ...next, ...(await forecast(next)) };
        setC(result);
        setNums(fresh(result));
        setTowns([]);
        note("Previsão carregada. Confira a cidade e a data antes de gerar.");
      } catch (error) {
        setTowns(cities(error));
        note(explain(error, "digite os valores"));
      } finally {
        setBusy("");
      }
    } else {
      if (
        nums.some((x) => !x.trim()) ||
        ![temp, low, high, rain].every(Number.isFinite) ||
        low < -60 ||
        high > 60 ||
        rain < 0 ||
        rain > 100 ||
        low > temp ||
        temp > high
      ) {
        note(
          "Confira os valores: mínima até a saída, saída até a máxima e chuva entre 0 e 100%.",
        );
        return;
      }
      if (!(await persist({ ctx: next, updated: instant() }))) return;
      reset();
      go(0);
    }
  }
  const opening = !ready || (!fonts && !fontError);
  useEffect(() => {
    if (!opening || error) void SplashScreen.hideAsync().catch(() => {});
  }, [opening, error]);
  if (opening)
    return (
      <Opening
        text={error || (Platform.OS === "web" ? "Abrindo o Veste…" : "")}
      />
    );
  const records = (list: RecordLook[], empty: string) =>
    list.length ? (
      <Records
        list={list}
        items={items}
        avoid={ctx.avoid}
        open={async (pieces) => {
          if (!(await persist({ ctx: { ...ctx, locks: [] } }))) return;
          swap(pieces);
          go(0);
        }}
        remove={(r) =>
          drop(
            history.filter((x) => x !== r),
            {
              plan: "Look tirado da agenda.",
              use: "Uso removido.",
              fav: "Removido dos favoritos.",
              no: "",
            }[r.action],
          )
        }
        used={(r) =>
          unconfirmed(r, history, dayDate) ? () => logUse(r.ids, r.date) : null
        }
        weather={weatherOf}
      />
    ) : (
      <Text style={s.body}>{empty}</Text>
    );
  const old = expired(ctx, db.updated, new Date());
  // O look de hoje foi escolhido antes. Compara com o clima do Início.
  const doubts =
    onPlan && db.updated && !old
      ? mismatch(
          pieces,
          { low: Math.min(ctx.low, ctx.temp), high: peak(ctx), rain: ctx.rain },
          ctx.comfort,
        )
      : [];
  const unsure = page === 1 || page === 11 ? toReview(items) : [],
    now = unsure.slice(0, batch);
  const brand = (
    <Brand
      home={page === 7}
      named={!!db.name}
      go={() => leave(page === 7 ? 0 : 7)}
    />
  );
  const active = [0, 1, 2, 3, 4, 1, 1, 0, 0, 3, 4, 1, 3][page];
  return (
    <Theme.Provider value={theme}>
      {/* Em telas largas, as laterais seguem o tema. */}
      <View style={{ flex: 1, backgroundColor: colors.cream }}>
        <SafeAreaView style={s.screen}>
          <StatusBar style={night ? "light" : "dark"} />
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === "web" ? undefined : "padding"}
          >
            {page === 1 ? (
              <Wardrobe
                brand={brand}
                items={items}
                asleep={asleep}
                unsure={unsure.length}
                history={history}
                now={dayDate}
                shelf={shelf}
                put={(change) => setShelf({ ...shelf, ...change })}
                add={() => go(5)}
                open={openPiece}
                release={(list) => launder(list, washed)}
                suggest={wake}
                review={() => go(11)}
              />
            ) : (
              <ScrollView
                ref={scroll}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{
                  padding: 20,
                  paddingTop: 12,
                  gap: 15,
                  paddingBottom: 42,
                }}
              >
                {brand}
                {page === 0 && (
                  <Today
                    db={db}
                    look={{
                      pieces,
                      place,
                      total: looks.length,
                      reason,
                      favorite,
                      onPlan,
                      plan,
                      doubts,
                      message,
                      idea: brain ? { place: idea, total: ideas.length } : null,
                    }}
                    feel={feel}
                    old={old}
                    asleep={asleep.length}
                    worn={worn}
                    refused={refused}
                    on={{
                      go,
                      refresh,
                      feel: feelNow,
                      unlock,
                      launder,
                      skipWash: () => wear([]),
                      explain: explainNo,
                      skipWhy: () => refuse(null),
                      unplan: () =>
                        drop(
                          history.filter((r) => r !== plan?.record),
                          "Look tirado da agenda.",
                        ),
                      mark,
                      others: showOthers,
                      backToPlan,
                      next: nextLook,
                      ask: askIdeas,
                      nextIdea,
                      wake: () => wake(),
                      clearNo,
                    }}
                  />
                )}
                {page === 5 && (
                  <AddPiece
                    capture={capture}
                    several={() => capture(false, undefined, undefined, true)}
                    back={() => go(1)}
                    gemini={!!brain}
                  />
                )}

                {page === 6 && draft && (
                  <PieceForm
                    draft={draft}
                    saved={!!saved}
                    cutout={photoPair}
                    cost={cost}
                    confirm={confirm}
                    capture={(camera) => capture(camera, undefined, draft)}
                    change={edit}
                    describe={describe}
                    setCost={(text) => {
                      setCost(text);
                      edit({ ...draft, price: price(text) });
                    }}
                    save={saveItem}
                    use={usePiece}
                    remove={() => (confirm ? removeItem(draft) : ask(true))}
                    cancel={() => leave(1)}
                    queue={queue && { at: queue.at, total: queue.list.length }}
                    jump={() => queue && reviewNext(queue.list, queue.at + 1)}
                    see={brain ? fill : null}
                  />
                )}
                {page === 2 && (
                  <Outing
                    c={c}
                    nums={nums}
                    towns={towns}
                    locked={items.filter((x) => c.locks.includes(x.id))}
                    update={update}
                    setNum={setNum}
                    setCity={(city) => {
                      setTowns([]);
                      update({ city, source: "Manual" });
                    }}
                    search={(city) => applyWeather(true, city)}
                    apply={() => applyWeather(false)}
                  />
                )}
                {page === 4 && (
                  <Profile
                    db={db}
                    c={c}
                    name={name}
                    confirm={confirm}
                    setName={setName}
                    update={update}
                    save={saveProfile}
                    setTheme={(theme) => persist({ theme })}
                    stats={() => leave(10)}
                    erase={erase}
                    backup={
                      <Backup
                        db={db}
                        wait={setBusy}
                        note={note}
                        restore={restoreAll}
                        exported={async () => {
                          if (await persist({ backup: instant() }))
                            done("Backup concluído.");
                        }}
                      />
                    }
                    gemini={
                      <Gemini
                        on={!!brain}
                        start={startGemini}
                        stop={stopGemini}
                        note={note}
                      />
                    }
                    reminders={
                      <Reminders
                        value={reminders}
                        note={note}
                        save={async (next, message) => {
                          if (await persist({ reminders: next })) done(message);
                        }}
                      />
                    }
                  />
                )}
                {page === 8 && (
                  <>
                    <Title text="Ajustar peças" />
                    <Adjust
                      pieces={pieces}
                      stock={items.filter((x) => !x.status && !blocked(x))}
                      locks={ctx.locks}
                      change={swap}
                      lock={async (id, on) => {
                        const locks = on
                          ? pin(items, ctx.locks, id)
                          : ctx.locks.filter((x) => x !== id);
                        if (await persist({ ctx: { ...ctx, locks } }))
                          swap(pieces);
                      }}
                    />
                    <Btn text="Ver resultado" kind="primary" on={() => go(0)} />
                  </>
                )}
                {page === 9 && (
                  <>
                    <Title text="Mala de viagem" meta="Planejamento" />
                    <TripPlan
                      trip={db.trip}
                      items={items}
                      ctx={ctx}
                      history={history}
                      wait={setBusy}
                      note={note}
                      save={async (trip) => {
                        const ok = await persist({ trip });
                        // Marcar peças na lista não deve mover a tela.
                        if (ok && trip?.days !== db.trip?.days)
                          scroll.current?.scrollTo({ y: 0 });
                        return ok;
                      }}
                      schedule={packAgenda}
                    />
                    <Btn
                      text="Voltar ao planejamento"
                      kind="link"
                      on={() => go(3)}
                    />
                  </>
                )}
                {page === 10 && (
                  <>
                    <Title text="Estatísticas" meta="Meu perfil" />
                    <Stats
                      items={items}
                      history={history}
                      now={dayDate}
                      open={openPiece}
                    />
                    <Btn text="Voltar ao perfil" kind="link" on={() => go(4)} />
                  </>
                )}
                {page === 11 && (
                  <>
                    <Title text="Conferir peças" meta="Guarda-roupa" />
                    <Review
                      key={now.map((x) => x.piece.id).join()}
                      list={now}
                      total={unsure.length}
                      save={(chosen) =>
                        review(now, chosen, unsure.length - now.length)
                      }
                    />
                    <Btn
                      text="Voltar ao armário"
                      kind="link"
                      on={() => go(1)}
                    />
                  </>
                )}
                {page === 12 && (
                  <>
                    <Title text="O que você usou?" meta={date} />
                    <UseLog
                      items={items}
                      start={planFor(date, items, history, "")?.pieces ?? []}
                      date={date}
                      save={(ids) => logUse(ids, date)}
                    />
                    <Btn
                      text="Voltar ao planejamento"
                      kind="link"
                      on={() => go(3)}
                    />
                  </>
                )}
                {page === 7 && (
                  <>
                    <Title text="Favoritos" />
                    {records(
                      history.filter((r) => r.action === "fav"),
                      "Nenhum favorito ainda.",
                    )}
                  </>
                )}
                {page === 3 && (
                  <Planner
                    history={history}
                    trip={!!db.trip}
                    empty={!items.length}
                    pieces={pieces}
                    day={day}
                    date={date}
                    setDate={setDate}
                    plan={() => mark("plan")}
                    check={() => checkPlans()}
                    openTrip={() => go(9)}
                    log={() => go(12)}
                    records={records}
                  />
                )}
              </ScrollView>
            )}
            {!!msg && (
              <Notice text={msg} undo={notice.undo} close={() => note("")} />
            )}
            {db.name && !typing ? <Nav active={active} go={leave} /> : null}
          </KeyboardAvoidingView>
          {exit !== null && (
            <LeaveDialog
              title={
                page === 6 && !saved
                  ? "Descartar esta peça?"
                  : "Descartar as mudanças?"
              }
              text={
                page === 2
                  ? "O que você mudou ainda não vale para as sugestões. Para aplicar, toque em Ver combinações."
                  : page === 4
                    ? "O que você mudou no perfil ainda não foi salvo."
                    : saved
                      ? "O que você mudou em " +
                        saved.name +
                        " ainda não foi salvo."
                      : queue && queue.at + 1 < queue.list.length
                        ? "Esta foto e as próximas ainda não foram salvas."
                        : "A foto e os dados ainda não foram salvos."
              }
              stay={() => setExit(null)}
              leave={() => go(exit)}
            />
          )}
          {!!busy && <Busy text={busy} />}
        </SafeAreaView>
      </View>
    </Theme.Provider>
  );
}
