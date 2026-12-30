import React, { useEffect, useState, useRef, useMemo } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Platform,
  ActivityIndicator,
  AppState,
  BackHandler,
  useColorScheme,
  Keyboard,
  KeyboardAvoidingView,
  Linking,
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
import {
  Theme,
  themes,
  Btn,
  Field,
  Choices,
  Flat,
  Photo,
  type Icon,
} from "../ui";
import {
  categories,
  statuses,
  styles,
  events,
  formals,
  warms,
  rank,
  combine,
  called,
  key,
  feelToday,
  peak,
  blocker,
  traits,
  normalized,
  type Item,
  type Context,
  type RecordLook,
} from "../domain/looks";
import { clean, read, restore, save, type Data } from "../state/data";
import { Backup } from "../screens/Backup";
import { WhyNot } from "../screens/WhyNot";
import type { Why } from "../domain/opinions";
import { LaundryBox, WashPrompt } from "../screens/Laundry";
import { clean as washed, dirty, wash } from "../domain/laundry";
import { dateText, daysBetween, rollDay, toDate } from "../domain/dates";
import { planFor } from "../domain/plan";
import { usedIds } from "../domain/history";
import { pin } from "../domain/adjust";
import { dropPiece, outfit, putPiece, tripPlans } from "../domain/wardrobe";
import { Adjust } from "../screens/Adjust";
import { forgotten, rescue, since, type Forgotten } from "../domain/forgotten";
import { ForgottenBox } from "../screens/ForgottenBox";
import { upcoming } from "../domain/calendar";
import { Calendar } from "../screens/Calendar";
import { Grid } from "../screens/Grid";
import { Records } from "../screens/Records";
import { TripPlan } from "../screens/TripPlan";
import { PlanNotice } from "../screens/PlanNotice";
import { briefly, count, placed, some } from "../domain/text";
import { expired, savedAt } from "../domain/validity";
import { degrees, price, typed } from "../domain/number";
import { Stats } from "../screens/Stats";
import { Review, ReviewBox } from "../screens/Review";
import { batch, settle, toReview, type Doubt } from "../domain/review";
import { Reminders } from "../screens/Reminders";
import { backupDue } from "../domain/reminders";
import { canRemind, schedule } from "../backend/notify";
import { isDark, modes } from "../domain/palette";
import { version } from "../../package.json";
import { analyze } from "../backend/photo";
import { cities, explain, forecast, planForecast } from "../backend/weather";
import { mismatch, pending, reach } from "../domain/outlook";
import { CityChoice } from "../screens/CityChoice";

const tabs = [
  "Início",
  "Guarda-roupa",
  "Montar look",
  "Planejamento",
  "Perfil",
];
const icons: Icon[] = ["home", "grid", "plus", "calendar", "user"];
const today = () => dateText(new Date());
const hour = (h: number) => String(h).padStart(2, "0") + "h";
const fresh = (c: Context) =>
  [c.start, c.end, c.temp, c.low, c.rain, peak(c)].map(String);
export default function Home() {
  const [fonts, fontError] = useFonts({
    Display: DMSerifDisplay_400Regular,
    ...Feather.font,
  });
  const [db, setDb] = useState<Data>(clean),
    [ready, setReady] = useState(false),
    [page, setPage] = useState(0);
  const [draft, edit] = useState<Item | null>(null),
    [notice, setNotice] = useState({ text: "", brief: false }),
    [busy, setBusy] = useState(""),
    [error, fail] = useState(""),
    [confirm, ask] = useState(false);
  const [search, find] = useState(""),
    [filter, filterBy] = useState(0),
    [index, select] = useState(0),
    // IDs do look montado à mão ou reaberto.
    [custom, setCustom] = useState<string[] | null>(null);
  const swap = (list: Item[] | null) =>
    setCustom(list && list.map((x) => x.id));
  const [c, setC] = useState(clean.ctx),
    [nums, setNums] = useState(fresh(c)),
    [name, setName] = useState(""),
    [date, setDate] = useState(today());
  const msg = notice.text;
  // Erros e orientações ficam até a pessoa agir. Confirmações somem sozinhas.
  const note = (text: string) => setNotice({ text, brief: false });
  const done = (text: string) => setNotice({ text, brief: true });
  useEffect(() => {
    if (!notice.brief) return;
    const timer = setTimeout(
      () =>
        setNotice((now) => (now === notice ? { text: "", brief: false } : now)),
      briefly(notice.text),
    );
    return () => clearTimeout(timer);
  }, [notice]);
  // Preço como foi digitado. A peça guarda só o número.
  const [cost, setCost] = useState("");
  const [photoPair, pair] = useState<string[]>([]);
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
  // Mudança não salva em uma peça. Uma foto nova conta desde o começo.
  const saved = draft && items.find((x) => x.id === draft.id);
  const unsaved =
    page === 6 && !!draft && JSON.stringify(draft) !== JSON.stringify(saved);
  function leave(n: number) {
    if (unsaved) setExit(n);
    else go(n);
  }
  function go(n: number) {
    setExit(null);
    setPage(n);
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
  const backup = (
    <Backup
      db={db}
      wait={setBusy}
      note={note}
      restore={restoreAll}
      exported={async () => {
        if (await persist({ backup: Date.now() })) done("Backup concluído.");
      }}
    />
  );
  useEffect(() => {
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
      if (unsaved) {
        setExit(1);
        return true;
      }
      setPage(
        page === 5 || page === 6 || page === 11
          ? 1
          : page === 9
            ? 3
            : page === 10
              ? 4
              : 0,
      );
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
  const reason = useMemo(
    () =>
      looks[place]?.reason ??
      combine(items, { ...ctx, feel, locks: [] }, history, toDate(day)!)
        .variants(ids)
        .find((x) => key(x.ids) === key(ids))?.reason,
    [looks, place, items, ctx, feel, history, day, key(ids)], // eslint-disable-line react-hooks/exhaustive-deps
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
    const old = history.filter(
      (r) =>
        !(
          r.action === action &&
          key(r.ids) === key(ids) &&
          (action === "fav" || r.date === (action === "plan" ? date : today()))
        ),
    );
    const remove = action === "fav" && favorite;
    const record: RecordLook = {
      action,
      ids,
      date: action === "plan" ? date : today(),
    };
    const ok = await persist({ history: remove ? old : [record, ...old] });
    if (!ok) return;
    refuse(action === "no" ? record : null);
    if (action === "use") wear(ids);
    if (action !== "no") swap(pieces);
    else {
      swap(null);
      select(0);
      if (onPlan) skip(day + key(ids));
    }
    done(
      remove
        ? "Removido dos favoritos."
        : {
            use: "Uso registrado hoje.",
            fav: "Look favoritado.",
            no: "Look retirado das sugestões.",
            plan: "Look agendado para " + date + ".",
          }[action],
    );
    scroll.current?.scrollTo({ y: 0 });
    // A cidade já foi confirmada em uma consulta anterior.
    if (action === "plan" && date !== day && ctx.city.includes(" • "))
      void checkPlans(date);
  }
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
    if (!(await persist({ outlook: { saved: Date.now(), days } }))) return;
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
  function reset() {
    swap(null);
    select(0);
  }
  async function capture(
    camera: boolean,
    restored?: picker.ImagePickerResult,
    target?: Item,
  ) {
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
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.9,
      };
      const result =
        restored ??
        (await (camera
          ? picker.launchCameraAsync(options)
          : picker.launchImageLibraryAsync(options)));
      if (result.canceled) return;
      setBusy("Analisando no aparelho…");
      const { photo, guess, cut } = await analyze(result.assets[0]);
      pair(cut ? [photo, cut] : []);
      setCost(typed(target?.price));
      if (target) {
        edit({ ...target, photo: cut || photo });
        go(6);
        note("Confira a nova foto e toque em Salvar peça.");
        return;
      }
      edit({
        id: Date.now().toString(),
        photo: cut || photo,
        name: guess?.name || "",
        category: guess?.category ?? -1,
        color: guess?.color || "",
        style: ctx.style,
        ...traits(guess?.name || "", guess?.category ?? -1),
        status: 0,
        rain: false,
        liked: false,
      });
      go(6);
      note(
        guess
          ? guess.category < 0
            ? "Fiquei em dúvida sobre a peça. Escolha a categoria e o nome abaixo."
            : "Sugestão da IA local. Revise categoria, cor, aquecimento e formalidade."
          : "Não consegui separar a peça do fundo. Preencha os dados abaixo.",
      );
    } catch {
      note("Não foi possível ler a foto. Tente outra imagem ou use a galeria.");
    } finally {
      setBusy("");
    }
  }
  useEffect(() => {
    if (ready && Platform.OS === "android")
      picker
        .getPendingResultAsync()
        .then((r) => {
          if (r && "assets" in r && !r.canceled) void capture(false, r);
        })
        .catch(() => note("Selecione novamente a foto."));
  }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps
  function openPiece(x: Item) {
    pair([]);
    edit(x);
    setCost(typed(x.price));
    go(6);
  }
  // Uma foto nova, inclusive de peça já cadastrada, precisa ir para o disco.
  const newPhoto = (x: Item) =>
    items.find((i) => i.id === x.id)?.photo === x.photo ? undefined : x;
  // Quem salva pelo formulário já viu aquecimento e formalidade.
  const seen = (x: Item) => ({ ...x, reviewed: true });
  // Em peça nova, aquecimento e formalidade acompanham o nome e a categoria
  // enquanto a pessoa não escolher outro valor. Peça já salva não muda sozinha.
  function describe(change: { name?: string; category?: number }) {
    if (!draft) return;
    const next = { ...draft, ...change };
    if (!items.some((x) => x.id === draft.id)) {
      const before = traits(draft.name, draft.category),
        after = traits(next.name, next.category);
      if (draft.warm === before.warm) next.warm = after.warm;
      if (draft.formal === before.formal) next.formal = after.formal;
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
    filterBy(0);
    find("");
    go(again ? 5 : 1);
    done("Peça salva.");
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
    if (!(await persist({ ctx: { ...ctx, ...result }, updated: Date.now() })))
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
      if (!(await persist({ ctx: next, updated: Date.now() }))) return;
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
      // Mesma cor da abertura: o tema salvo ainda não foi lido.
      <SafeAreaView
        style={{
          flex: 1,
          justifyContent: "center",
          backgroundColor: "#38543b",
        }}
      >
        <StatusBar style="light" />
        <Text style={[s.body, { color: "#fcfbf6", textAlign: "center" }]}>
          {error || (Platform.OS === "web" ? "Abrindo o Veste…" : "")}
        </Text>
      </SafeAreaView>
    );
  const controls = (
    <>
      <Choices
        label="Seu estilo"
        values={styles}
        value={c.style}
        set={(style) => update({ style })}
      />
      <Choices
        label="Como você se sente?"
        values={["Sinto frio", "Equilíbrio", "Sinto calor"]}
        value={c.comfort + 1}
        set={(v) => update({ comfort: v - 1 })}
      />
      <Field
        label="Cor preferida"
        value={c.color}
        set={(color) => update({ color })}
        placeholder="Ex. Azul"
      />
      <Field
        label="Nunca sugerir (nomes ou cores)"
        value={c.avoid}
        set={(avoid) => update({ avoid })}
        placeholder="Ex. Lã, amarelo"
      />
    </>
  );
  const top = (title: string, meta?: string) => (
    <View style={{ gap: 7 }}>
      {meta && <Text style={s.meta}>{meta}</Text>}
      <Text style={s.title}>{title}</Text>
    </View>
  );
  const filtered = items.filter(
    (x) =>
      (filter === 0 || filter === x.category + 1) &&
      normalized(x.name + " " + x.color + " " + statuses[x.status]).includes(
        normalized(search),
      ),
  );
  const next = upcoming(history, day).filter((r) => r.date !== date);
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
        remove={(r) => persist({ history: history.filter((x) => x !== r) })}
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
  const ahead = history.some((r) => {
    const date = r.action === "plan" && toDate(r.date);
    if (!date) return false;
    const days = daysBetween(toDate(day)!, date);
    return days >= 0 && days <= reach;
  });
  const unsure = page === 1 || page === 11 ? toReview(items) : [],
    now = unsure.slice(0, batch);
  const washing = items.filter((x) => x.status === dirty);
  const used = items.filter((x) => worn.includes(x.id) && !x.status);
  const brand = (
    <View style={s.row}>
      <Text style={s.brand}>Veste.</Text>
      {db.name ? (
        <Btn
          text={page === 7 ? "Início" : "Favoritos"}
          icon={page === 7 ? "home" : "heart"}
          kind="link"
          on={() => leave(page === 7 ? 0 : 7)}
        />
      ) : null}
    </View>
  );
  const wardrobe = (
    <>
      {brand}

      {top(
        "Guarda-roupa",
        some(items.length, "peça cadastrada", "peças cadastradas"),
      )}
      <Btn text="Adicionar peça" kind="primary" icon="plus" on={() => go(5)} />
      <LaundryBox pieces={washing} release={(list) => launder(list, washed)} />
      <ReviewBox total={unsure.length} open={() => go(11)} />
      <ForgottenBox list={asleep} suggest={wake} />
      <Field
        label="Buscar"
        placeholder="Nome, cor ou situação"
        value={search}
        set={find}
      />
      <Choices
        label=""
        values={["Tudo", ...categories]}
        value={filter}
        set={filterBy}
      />
    </>
  );
  const active = [0, 1, 2, 3, 4, 1, 1, 0, 0, 3, 4, 1][page];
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
              <Grid pieces={filtered} header={wardrobe} open={openPiece} />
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
                  <>
                    {top(
                      "Look do Dia",
                      (ctx.city || "Clima manual") +
                        "  ·  " +
                        hour(ctx.start) +
                        " → " +
                        hour(ctx.end),
                    )}
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => go(2)}
                      style={[s.box, s.row]}
                    >
                      <Feather
                        name={ctx.start >= 18 ? "moon" : "sun"}
                        size={19}
                        color={colors.green}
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
                          {peak(ctx) > ctx.temp
                            ? " · máx. " + peak(ctx) + "°"
                            : ""}
                        </Text>
                        <Text style={s.body}>{events[ctx.event]}</Text>
                      </View>
                      <Feather name="edit-2" size={16} color={colors.green} />
                    </Pressable>
                    {!db.updated ? (
                      <Text style={s.note}>
                        Clima inicial de exemplo. Toque acima para informar a
                        cidade e consultar a previsão.
                      </Text>
                    ) : (
                      <Text style={s.note}>
                        {ctx.source} · chuva {ctx.rain}%
                        {db.updated > 0
                          ? " · " + savedAt(db.updated, new Date())
                          : ""}
                      </Text>
                    )}
                    {!!old && (
                      <View style={s.box}>
                        <Text style={s.label}>
                          Este clima era para {old.slice(0, 5)}
                        </Text>
                        <Text style={s.note}>
                          As sugestões abaixo ainda seguem essa temperatura.
                        </Text>
                        <Btn
                          text={
                            ctx.city
                              ? "Atualizar previsão"
                              : "Informar o clima de agora"
                          }
                          icon={ctx.city ? "refresh-cw" : "edit-2"}
                          on={() => (ctx.city ? refresh() : go(2))}
                        />
                      </View>
                    )}
                    {items.length > 0 && (
                      <View style={s.wrap}>
                        <Btn
                          text="Estou com frio"
                          icon="wind"
                          kind={feel < 0 ? "active" : "normal"}
                          on={() => feelNow(-1)}
                        />
                        <Btn
                          text="Estou com calor"
                          icon="thermometer"
                          kind={feel > 0 ? "active" : "normal"}
                          on={() => feelNow(1)}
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
                              on={() =>
                                persist({
                                  ctx: {
                                    ...ctx,
                                    locks: ctx.locks.filter(
                                      (id) => id !== x.id,
                                    ),
                                  },
                                })
                              }
                            />
                          ))}
                      </View>
                    )}
                    {!!used.length && (
                      <WashPrompt
                        key={worn.join()}
                        pieces={used}
                        send={(list) => launder(list, dirty)}
                        skip={() => wear([])}
                      />
                    )}
                    {refused && (
                      <WhyNot
                        key={key(refused.ids)}
                        pieces={refused.ids.flatMap(
                          (id) => items.find((x) => x.id === id) ?? [],
                        )}
                        send={explainNo}
                        skip={() => refuse(null)}
                      />
                    )}
                    {!!plan?.problems.length && (
                      <PlanNotice
                        plan={plan}
                        release={(list) => launder(list, washed)}
                        remove={() =>
                          persist({
                            history: history.filter((r) => r !== plan.record),
                          })
                        }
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
                                : place < 0
                                  ? "Sua seleção"
                                  : placed(place, looks.length)}
                            </Text>
                            <Text style={s.sub}>
                              {pieces[0].name} + {pieces[1].name}
                            </Text>
                          </View>
                          <Btn
                            icon="heart"
                            text={favorite ? "Favorito" : "Favoritar"}
                            kind={favorite ? "active" : "link"}
                            on={() => mark("fav")}
                          />
                        </View>
                        <Text style={s.body}>
                          {(!onPlan && reason) ||
                            pieces.map(called).join(" · ")}
                        </Text>
                        {doubts.map((text) => (
                          <Text key={text} style={s.label}>
                            {text}
                          </Text>
                        ))}
                        <View style={s.wrap}>
                          <Btn
                            text="Ajustar peças"
                            icon="sliders"
                            on={() => go(8)}
                          />
                          <Btn
                            text="Usei hoje"
                            icon="check"
                            on={() => mark("use")}
                          />
                        </View>
                        {onPlan && looks.length > 0 && (
                          <Btn
                            text="Ver outras sugestões"
                            kind="primary"
                            icon="arrow-right"
                            on={() => {
                              skip(day + key(ids));
                              reset();
                              go(0);
                            }}
                          />
                        )}
                        {!onPlan && plan && !plan.problems.length && (
                          <Btn
                            text="Voltar ao look planejado"
                            icon="calendar"
                            on={() => {
                              skip("");
                              reset();
                              go(0);
                            }}
                          />
                        )}
                        {!onPlan && looks.length > 1 && (
                          <Btn
                            text="Montar outro look"
                            kind="primary"
                            icon="arrow-right"
                            on={() => {
                              select(
                                (Math.max(0, place < 0 ? index : place) + 1) %
                                  looks.length,
                              );
                              swap(null);
                              go(0);
                            }}
                          />
                        )}
                        <View style={s.wrap}>
                          <Btn
                            text="Não curti"
                            icon="thumbs-down"
                            on={() => mark("no")}
                          />
                          <Btn
                            text="Planejar"
                            icon="calendar"
                            on={() => go(3)}
                          />
                        </View>
                      </>
                    ) : (
                      <>
                        <View style={s.box}>
                          <Feather
                            name={washing.length ? "droplet" : "camera"}
                            size={30}
                            color={colors.green}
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
                              launder(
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
                          on={() => go(5)}
                        />
                        <Btn text="Revisar guarda-roupa" on={() => go(1)} />
                      </>
                    )}
                    {asleep.length > 0 && (
                      <Btn
                        text={"Usar uma peça esquecida (" + asleep.length + ")"}
                        icon="refresh-cw"
                        on={() => wake()}
                      />
                    )}
                    <Btn
                      text="Alterar clima e ocasião"
                      kind="link"
                      on={() => go(2)}
                    />
                    {history.some((r) => r.action === "no") && (
                      <Btn
                        text="Limpar recusas"
                        on={async () => {
                          const ok = await persist({
                            history: history.filter((r) => r.action !== "no"),
                          });
                          if (!ok) return;
                          refuse(null);
                          reset();
                        }}
                      />
                    )}
                  </>
                )}
                {page === 5 && (
                  <>
                    {top("Adicionar peça", "Foto · revisão · cadastro")}
                    <View
                      style={[
                        s.box,
                        { padding: 30, alignItems: "center", gap: 18 },
                      ]}
                    >
                      <Feather name="camera" size={55} color={colors.green} />
                      <Text style={s.sub}>Uma peça por vez</Text>
                      <Text style={s.body}>
                        Estenda a roupa sobre um fundo liso de cor contrastante.
                        Deixe uma margem livre ao redor e fotografe de cima.
                      </Text>
                    </View>
                    <Btn
                      kind="primary"
                      text="Fotografar"
                      icon="camera"
                      on={() => capture(true)}
                    />
                    <Btn
                      text="Escolher da galeria"
                      icon="image"
                      on={() => capture(false)}
                    />
                    <Text style={s.note}>
                      A análise acontece no aparelho. A IA estima a categoria
                      pela silhueta. Você revisa antes de salvar.
                    </Text>
                    <Btn
                      text="Voltar ao armário"
                      kind="link"
                      on={() => go(1)}
                    />
                  </>
                )}

                {page === 6 && draft && (
                  <>
                    {top("Revisar peça")}
                    <Photo
                      piece={draft}
                      style={[s.photo, { maxHeight: 240, alignSelf: "center" }]}
                    />
                    {!draft.photo && (
                      <>
                        <Text style={s.body}>
                          A foto desta peça não foi encontrada no aparelho. Os
                          outros dados continuam salvos.
                        </Text>
                        <View style={s.wrap}>
                          <Btn
                            text="Fotografar de novo"
                            icon="camera"
                            on={() => capture(true, undefined, draft)}
                          />
                          <Btn
                            text="Escolher da galeria"
                            icon="image"
                            on={() => capture(false, undefined, draft)}
                          />
                        </View>
                      </>
                    )}
                    {photoPair.length > 0 && (
                      <Btn
                        text={
                          draft.photo === photoPair[0]
                            ? "Remover fundo"
                            : "Restaurar fundo original"
                        }
                        on={() =>
                          edit({
                            ...draft,
                            photo:
                              photoPair[draft.photo === photoPair[0] ? 1 : 0],
                          })
                        }
                      />
                    )}
                    <Field
                      label="Nome"
                      value={draft.name}
                      set={(name) => describe({ name })}
                    />
                    <Field
                      label="Cor predominante"
                      value={draft.color}
                      set={(color) => edit({ ...draft, color })}
                    />
                    <Choices
                      label="Categoria"
                      values={categories}
                      value={draft.category}
                      set={(category) => describe({ category })}
                    />
                    <Choices
                      label="Situação"
                      values={statuses}
                      value={draft.status}
                      set={(status) => edit({ ...draft, status })}
                    />
                    <Choices
                      label="Estilo"
                      values={styles}
                      value={draft.style}
                      set={(style) => edit({ ...draft, style })}
                    />
                    <Choices
                      label="Formalidade"
                      values={formals}
                      value={draft.formal}
                      set={(formal) => edit({ ...draft, formal })}
                    />
                    <Choices
                      label="Aquecimento"
                      values={warms}
                      value={draft.warm}
                      set={(warm) => edit({ ...draft, warm })}
                    />
                    <Field
                      label="Preço em R$ (opcional)"
                      number
                      value={cost}
                      set={(text) => {
                        setCost(text);
                        edit({ ...draft, price: price(text) });
                      }}
                      placeholder="Ex. 129,90"
                    />
                    <View style={s.wrap}>
                      <Btn
                        text="Resiste à chuva"
                        icon={draft.rain ? "check-square" : "square"}
                        on={() => edit({ ...draft, rain: !draft.rain })}
                      />
                      <Btn
                        text="Favorita"
                        kind={draft.liked ? "active" : "normal"}
                        icon="heart"
                        on={() => edit({ ...draft, liked: !draft.liked })}
                      />
                    </View>
                    <Btn
                      text="Salvar peça"
                      icon="check"
                      kind="primary"
                      on={() => saveItem(false)}
                    />
                    <Btn
                      text="Salvar e adicionar outra"
                      on={() => saveItem(true)}
                    />
                    {items.some((x) => x.id === draft.id) && (
                      <>
                        {!draft.status && (
                          <Btn
                            text="Quero usar esta peça"
                            on={async () => {
                              if (
                                !draft.name.trim() ||
                                Number.isNaN(draft.price)
                              )
                                return;
                              const next = putPiece(
                                latest.current,
                                seen(draft),
                              );
                              const ok = await persist(
                                {
                                  ...next,
                                  ctx: {
                                    ...next.ctx,
                                    locks: pin(
                                      next.items,
                                      next.ctx.locks,
                                      draft.id,
                                    ),
                                  },
                                },
                                newPhoto(draft),
                              );
                              if (!ok) return;
                              reset();
                              go(0);
                            }}
                          />
                        )}
                        {confirm && (
                          <Text style={s.body}>
                            Os usos continuam no calendário. Favoritos e looks
                            agendados com esta peça serão removidos.
                          </Text>
                        )}
                        <Btn
                          text={confirm ? "Confirmar exclusão" : "Excluir peça"}
                          icon="trash-2"
                          kind="link"
                          on={() => (confirm ? removeItem(draft) : ask(true))}
                        />
                      </>
                    )}
                    <Btn text="Cancelar" on={() => leave(1)} />
                  </>
                )}
                {page === 2 && (
                  <>
                    {top("Qual é o rolê?", "Montar look")}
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
                    {items
                      .filter((x) => c.locks.includes(x.id))
                      .map((x) => (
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
                      set={(city) => {
                        setTowns([]);
                        update({ city, source: "Manual" });
                      }}
                      placeholder="Ex. Curitiba"
                    />
                    <CityChoice
                      list={towns}
                      pick={(city) => applyWeather(true, city)}
                    />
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
                    <Btn
                      text="Consultar previsão"
                      icon="cloud"
                      on={() => applyWeather(true)}
                    />
                    <Text style={s.note}>
                      {c.source} · próxima saída no horário local. Você também
                      pode preencher à mão.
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
                    <Field
                      label="Chuva %"
                      number
                      value={nums[4]}
                      set={(v) => setNum(4, v)}
                    />
                    <Btn
                      text="Ver combinações"
                      kind="primary"
                      on={() => applyWeather(false)}
                    />
                    <Btn
                      kind="link"
                      text="Previsão por Open-Meteo"
                      on={() => Linking.openURL("https://open-meteo.com/")}
                    />
                  </>
                )}
                {page === 4 && (
                  <>
                    {top(
                      db.name
                        ? "Meu perfil"
                        : "Seu armário, novas combinações.",
                      db.name ? "Veste. • " + version : "Boas-vindas",
                    )}
                    <Text style={s.body}>
                      {db.name
                        ? count(items.length) +
                          " · " +
                          some(
                            usedIds(history, items).length,
                            "usada",
                            "usadas",
                          )
                        : "Crie seu perfil neste aparelho. As fotos ficam aqui. Para consultar o clima, só a cidade é enviada ao Open-Meteo."}
                    </Text>
                    {!!db.name && items.length > 0 && (
                      <Btn
                        text="Ver estatísticas"
                        icon="bar-chart-2"
                        on={() => go(10)}
                      />
                    )}
                    <Field
                      label="Como quer ser chamado?"
                      value={name}
                      set={setName}
                      placeholder="Seu nome"
                    />
                    {controls}
                    <Btn
                      kind="primary"
                      text={db.name ? "Salvar preferências" : "Criar perfil"}
                      on={async () => {
                        if (!name.trim()) {
                          note("Preencha seu nome.");
                          return;
                        }
                        if (!(await persist({ name: name.trim(), ctx: c })))
                          return;
                        reset();
                        go(db.name ? 0 : 5);
                      }}
                    />
                    {!!db.name && (
                      <Choices
                        label="Aparência"
                        values={modes}
                        value={db.theme}
                        set={(theme) => persist({ theme })}
                      />
                    )}
                    {backup}
                    {canRemind && !!db.name && (
                      <Reminders
                        value={reminders}
                        note={note}
                        save={async (next, message) => {
                          if (await persist({ reminders: next })) done(message);
                        }}
                      />
                    )}
                    {db.name && (
                      <>
                        <Text style={s.note}>
                          Perfil local sem sincronização. Ao remover os dados do
                          app, só um backup traz seu armário de volta.
                        </Text>
                        <Btn
                          text={
                            confirm
                              ? "Confirmar e apagar todos os dados"
                              : "Apagar perfil e fotos"
                          }
                          icon="trash"
                          on={async () => {
                            if (!confirm) return ask(true);
                            const ok = await persist(
                              clean,
                              undefined,
                              items.map((x) => x.id),
                            );
                            if (!ok) return;
                            setC(clean.ctx);
                            setName("");
                            edit(null);
                            reset();
                            ask(false);
                            done("Dados removidos.");
                          }}
                        />
                      </>
                    )}
                  </>
                )}
                {page === 8 && (
                  <>
                    {top("Ajustar peças")}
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
                    {top("Mala de viagem", "Planejamento")}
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
                    {top("Estatísticas", "Meu perfil")}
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
                    {top("Conferir peças", "Guarda-roupa")}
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
                {page === 7 && (
                  <>
                    {top("Favoritos")}
                    {records(
                      history.filter((r) => r.action === "fav"),
                      "Nenhum favorito ainda.",
                    )}
                  </>
                )}
                {page === 3 && (
                  <>
                    {top("Planejamento")}
                    {items.length > 0 && (
                      <Btn
                        text={
                          db.trip
                            ? "Abrir a mala de viagem"
                            : "Montar mala de viagem"
                        }
                        icon="briefcase"
                        on={() => go(9)}
                      />
                    )}
                    <Calendar
                      key={day}
                      history={history}
                      today={day}
                      value={date}
                      set={setDate}
                    />
                    {!!pieces.length &&
                      (daysBetween(toDate(day)!, toDate(date)!) < 0 ? (
                        <Text style={s.note}>
                          Para agendar, escolha hoje ou uma data futura.
                        </Text>
                      ) : (
                        <>
                          <Text style={s.meta}>Look atual</Text>
                          <Flat pieces={pieces} small />
                          <Btn
                            text={"Agendar para " + date}
                            icon="calendar"
                            kind="primary"
                            on={() => mark("plan")}
                          />
                        </>
                      ))}
                    {ahead && (
                      <Btn
                        text="Conferir a previsão dos looks"
                        icon="cloud"
                        on={() => checkPlans()}
                      />
                    )}
                    <Text style={s.sub}>
                      {date === day ? "Hoje" : "Em " + date}
                    </Text>
                    {records(
                      history.filter(
                        (r) =>
                          r.date === date &&
                          (r.action === "plan" || r.action === "use"),
                      ),
                      "Nenhum look neste dia.",
                    )}
                    {next.length > 0 && (
                      <>
                        <Text style={s.sub}>Próximos looks</Text>
                        {records(next, "")}
                      </>
                    )}
                  </>
                )}
              </ScrollView>
            )}
            {!!msg && (
              <Pressable
                onPress={() => note("")}
                style={[s.box, s.row, { margin: 8 }]}
              >
                <Text
                  accessibilityLiveRegion="polite"
                  style={[s.body, { flex: 1 }]}
                >
                  {msg}
                </Text>
                <Feather name="x" size={16} color={colors.ink} />
              </Pressable>
            )}
            {db.name && !typing ? (
              <View style={s.nav}>
                {tabs.map((tab, i) => (
                  <Pressable
                    accessibilityRole="tab"
                    accessibilityState={{ selected: active === i }}
                    key={tab}
                    onPress={() => leave(i)}
                    style={{
                      flex: 1,
                      alignItems: "center",
                      gap: 4,
                      borderRadius: 14,
                      paddingVertical: 6,
                      backgroundColor:
                        active === i ? colors.pale : colors.cream,
                    }}
                  >
                    <View
                      style={{
                        backgroundColor: i === 2 ? colors.green : "transparent",
                        padding: 4,
                        borderRadius: 10,
                      }}
                    >
                      <Feather
                        name={icons[i]}
                        size={21}
                        color={i === 2 ? colors.cream : colors.green}
                      />
                    </View>
                    <Text
                      // Cinco abas em 360 dp: a fonte ampliada quebraria os nomes.
                      maxFontSizeMultiplier={1.1}
                      numberOfLines={1}
                      style={{
                        fontSize: 10,
                        color: colors.green,
                        fontWeight: "600",
                        letterSpacing: -0.35,
                      }}
                    >
                      {tab}
                    </Text>
                  </Pressable>
                ))}
              </View>
            ) : null}
          </KeyboardAvoidingView>
          {exit !== null && (
            <View
              accessibilityViewIsModal
              style={{
                position: "absolute",
                inset: 0,
                backgroundColor: colors.veil,
                justifyContent: "center",
                padding: 20,
              }}
            >
              <View style={[s.box, { padding: 20, gap: 12 }]}>
                <Text accessibilityRole="header" style={s.sub}>
                  {saved ? "Descartar as mudanças?" : "Descartar esta peça?"}
                </Text>
                <Text style={s.body}>
                  {saved
                    ? "O que você mudou em " +
                      saved.name +
                      " ainda não foi salvo."
                    : "A foto e os dados ainda não foram salvos."}
                </Text>
                <Btn
                  kind="primary"
                  text="Continuar editando"
                  on={() => setExit(null)}
                />
                <Btn text="Descartar" icon="trash-2" on={() => go(exit)} />
              </View>
            </View>
          )}
          {!!busy && (
            <View
              style={{
                position: "absolute",
                inset: 0,
                backgroundColor: colors.veil,
                alignItems: "center",
                justifyContent: "center",
                gap: 14,
              }}
            >
              <ActivityIndicator color={colors.green} />
              <Text style={s.body}>{busy}</Text>
            </View>
          )}
        </SafeAreaView>
      </View>
    </Theme.Provider>
  );
}
