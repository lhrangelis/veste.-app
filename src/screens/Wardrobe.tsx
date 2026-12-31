import React from "react";
import type { Forgotten } from "../domain/forgotten";
import { dirty } from "../domain/laundry";
import { categories, type Item } from "../domain/looks";
import { finder } from "../domain/search";
import { some } from "../domain/text";
import { Btn, Choices, Field, Title } from "../ui";
import { ForgottenBox } from "./ForgottenBox";
import { Grid } from "./Grid";
import { LaundryBox } from "./Laundry";
import { ReviewBox } from "./Review";

export function Wardrobe({
  brand,
  items,
  asleep,
  unsure,
  search,
  filter,
  find,
  filterBy,
  add,
  open,
  release,
  suggest,
  review,
}: {
  // Rola junto com a lista.
  brand: React.ReactElement;
  items: Item[];
  asleep: Forgotten[];
  // Quantas peças ainda precisam de conferência.
  unsure: number;
  search: string;
  // Zero mostra tudo. Os outros são a categoria mais um.
  filter: number;
  find: (text: string) => void;
  filterBy: (filter: number) => void;
  add: () => void;
  open: (piece: Item) => void;
  release: (ids: string[]) => void;
  suggest: (piece?: Forgotten) => void;
  review: () => void;
}) {
  const matches = finder(search);
  const filtered = items.filter(
    (x) => (filter === 0 || filter === x.category + 1) && matches(x),
  );
  const header = (
    <>
      {brand}

      <Title
        text="Guarda-roupa"
        meta={some(items.length, "peça cadastrada", "peças cadastradas")}
      />
      <Btn text="Adicionar peça" kind="primary" icon="plus" on={add} />
      <LaundryBox
        pieces={items.filter((x) => x.status === dirty)}
        release={release}
      />
      <ReviewBox total={unsure} open={review} />
      <ForgottenBox list={asleep} suggest={suggest} />
      <Field
        label="Buscar"
        placeholder="Ex. camisa preta"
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
  return (
    <Grid
      pieces={filtered}
      header={header}
      empty={
        items.length && search.trim()
          ? "Nenhuma peça encontrada."
          : "Nenhuma peça aqui ainda."
      }
      open={open}
    />
  );
}
