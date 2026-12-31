import React, { useMemo, useState } from "react";
import { Text, View } from "react-native";
import type { Forgotten } from "../domain/forgotten";
import { dirty } from "../domain/laundry";
import { categories, type Item, type RecordLook } from "../domain/looks";
import {
  arrange,
  open as all,
  orders,
  shows,
  type Shelf,
} from "../domain/shelf";
import { some } from "../domain/text";
import { useTheme, Btn, Choices, Field, Title } from "../ui";
import { ForgottenBox } from "./ForgottenBox";
import { Grid } from "./Grid";
import { LaundryBox } from "./Laundry";
import { ReviewBox } from "./Review";

export function Wardrobe({
  brand,
  items,
  history,
  now,
  asleep,
  unsure,
  shelf,
  put,
  add,
  open,
  release,
  suggest,
  review,
}: {
  // Rola junto com a lista.
  brand: React.ReactElement;
  items: Item[];
  history: RecordLook[];
  now: Date;
  asleep: Forgotten[];
  // Quantas peças ainda precisam de conferência.
  unsure: number;
  // Busca, filtros e ordem escolhidos.
  shelf: Shelf;
  put: (change: Partial<Shelf>) => void;
  add: () => void;
  open: (piece: Item) => void;
  release: (ids: string[]) => void;
  suggest: (piece?: Forgotten) => void;
  review: () => void;
}) {
  const { s } = useTheme();
  const { list, uses } = useMemo(
    () => arrange(items, history, shelf, now),
    [items, history, shelf, now],
  );
  const picked = [
    shelf.show ? shows[shelf.show] : "",
    shelf.order ? orders[shelf.order] : "",
  ].filter(Boolean);
  const [more, showMore] = useState(picked.length > 0);
  const searching = !!shelf.search.trim(),
    narrowed = searching || shelf.category > 0 || shelf.show > 0;
  const header = (
    <>
      {brand}

      <Title
        text="Guarda-roupa"
        meta={some(items.length, "peça cadastrada", "peças cadastradas")}
      />
      <Btn text="Adicionar peça" kind="primary" icon="plus" on={add} />
      {/* Durante a busca, os avisos dão lugar ao resultado. */}
      {!searching && (
        <>
          <LaundryBox
            pieces={items.filter((x) => x.status === dirty)}
            release={release}
          />
          <ReviewBox total={unsure} open={review} />
          <ForgottenBox list={asleep} suggest={suggest} />
        </>
      )}
      <Field
        label="Buscar"
        placeholder="Ex. camisa preta"
        value={shelf.search}
        set={(search) => put({ search })}
      />
      <Choices
        label=""
        values={["Tudo", ...categories]}
        value={shelf.category}
        set={(category) => put({ category })}
      />
      <Btn
        text={
          more
            ? "Fechar filtros"
            : picked.length
              ? picked.join(" · ")
              : "Filtrar e ordenar"
        }
        icon="sliders"
        kind={picked.length ? "active" : "normal"}
        on={() => showMore(!more)}
      />
      {more && (
        <>
          <Choices
            label="Mostrar"
            values={shows}
            value={shelf.show}
            set={(show) => put({ show })}
          />
          <Choices
            label="Ordenar por"
            values={orders}
            value={shelf.order}
            set={(order) => put({ order })}
          />
        </>
      )}
      {narrowed && items.length > 0 && (
        <View style={s.row}>
          <Text style={s.note}>
            {list.length} de {some(items.length, "peça", "peças")}
          </Text>
          <Btn
            text="Limpar filtros"
            kind="link"
            on={() => put({ ...all, order: shelf.order })}
          />
        </View>
      )}
    </>
  );
  return (
    <Grid
      pieces={list}
      header={header}
      empty={
        items.length && narrowed
          ? "Nenhuma peça encontrada."
          : "Nenhuma peça aqui ainda."
      }
      uses={uses}
      open={open}
    />
  );
}
