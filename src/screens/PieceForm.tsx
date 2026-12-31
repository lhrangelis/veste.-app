import React, { useState } from "react";
import { View, Text } from "react-native";
import { useTheme, Btn, Choices, Field, Photo, Title } from "../ui";
import {
  categories,
  formals,
  statuses,
  styles,
  warms,
  type Item,
} from "../domain/looks";

// Revisão de uma peça nova ou edição de uma já cadastrada.
export function PieceForm({
  draft,
  saved,
  cutout,
  cost,
  confirm,
  capture,
  change,
  describe,
  setCost,
  save,
  use,
  remove,
  cancel,
  queue,
  jump,
  see,
}: {
  draft: Item;
  // A peça já está no armário.
  saved: boolean;
  // Foto original e recortada, quando houve recorte.
  cutout: string[];
  cost: string;
  // A exclusão já foi pedida e espera a confirmação.
  confirm: boolean;
  capture: (camera: boolean) => void;
  change: (piece: Item) => void;
  // Nome e categoria também ajustam aquecimento e formalidade.
  describe: (change: { name?: string; category?: number }) => void;
  setCost: (text: string) => void;
  save: (again: boolean) => void;
  use: () => void;
  remove: () => void;
  cancel: () => void;
  // Lugar entre as fotos escolhidas de uma vez, ou null com uma foto só.
  queue: { at: number; total: number } | null;
  // Passa para a próxima foto sem salvar esta.
  jump: () => void;
  // Preenche os dados com o Gemini, ou null com ele desligado.
  see: (() => void) | null;
}) {
  const { s } = useTheme();
  const more = !!queue && queue.at + 1 < queue.total;
  // Foto que a pessoa pediu para trocar. Com outra no lugar, a troca acabou.
  const [old, setOld] = useState<string | null>(null),
    swapping = old === draft.photo;
  return (
    <>
      <Title
        text="Revisar peça"
        meta={queue ? "Foto " + (queue.at + 1) + " de " + queue.total : ""}
      />
      <Photo
        piece={draft}
        style={[s.photo, { maxHeight: 240, alignSelf: "center" }]}
      />
      {!!draft.photo && (
        <Btn
          text={swapping ? "Manter esta foto" : "Trocar foto"}
          icon={swapping ? "x" : "refresh-cw"}
          on={() => setOld(swapping ? null : draft.photo)}
        />
      )}
      {(!draft.photo || swapping) && (
        <>
          <Text style={s.body}>
            {draft.photo
              ? "Depois de escolher, arraste as bordas para cortar perto da peça. A foto muda só quando você salvar."
              : "A foto desta peça não foi encontrada no aparelho. Os outros dados continuam salvos."}
          </Text>
          <View style={s.wrap}>
            <Btn
              text="Fotografar de novo"
              icon="camera"
              on={() => capture(true)}
            />
            <Btn
              text="Escolher da galeria"
              icon="image"
              on={() => capture(false)}
            />
          </View>
        </>
      )}
      {cutout.length > 0 && (
        <Btn
          text={
            draft.photo === cutout[0]
              ? "Remover fundo"
              : "Restaurar fundo original"
          }
          on={() =>
            change({
              ...draft,
              photo: cutout[draft.photo === cutout[0] ? 1 : 0],
            })
          }
        />
      )}
      {!!draft.photo && see && (
        <Btn text="Preencher com o Gemini" icon="zap" on={see} />
      )}
      <Field
        label="Nome"
        value={draft.name}
        set={(name) => describe({ name })}
      />
      <Field
        label="Cor predominante"
        value={draft.color}
        set={(color) => change({ ...draft, color })}
      />
      <Field
        label="Detalhes (opcional)"
        value={draft.detail ?? ""}
        set={(detail) => change({ ...draft, detail })}
        placeholder="Ex. Estampa listrada, algodão"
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
        set={(status) => change({ ...draft, status })}
      />
      <Choices
        label="Estilo"
        values={styles}
        value={draft.style}
        set={(style) => change({ ...draft, style })}
      />
      <Choices
        label="Formalidade"
        values={formals}
        value={draft.formal}
        set={(formal) => change({ ...draft, formal })}
      />
      <Choices
        label="Aquecimento"
        values={warms}
        value={draft.warm}
        set={(warm) => change({ ...draft, warm })}
      />
      <Field
        label="Preço em R$ (opcional)"
        number
        value={cost}
        set={setCost}
        placeholder="Ex. 129,90"
      />
      <View style={s.wrap}>
        <Btn
          text="Resiste à chuva"
          icon={draft.rain ? "check-square" : "square"}
          on={() => change({ ...draft, rain: !draft.rain })}
        />
        <Btn
          text="Favorita"
          kind={draft.liked ? "active" : "normal"}
          icon="heart"
          on={() => change({ ...draft, liked: !draft.liked })}
        />
      </View>
      <Btn
        text={more ? "Salvar e ver a próxima" : "Salvar peça"}
        icon="check"
        kind="primary"
        on={() => save(false)}
      />
      {more ? (
        <Btn text="Pular esta foto" icon="skip-forward" on={jump} />
      ) : (
        <Btn text="Salvar e adicionar outra" on={() => save(true)} />
      )}
      {saved && (
        <>
          {!draft.status && <Btn text="Quero usar esta peça" on={use} />}
          {confirm && (
            <Text style={s.body}>
              Os usos continuam no calendário. Favoritos e looks agendados com
              esta peça serão removidos.
            </Text>
          )}
          <Btn
            text={confirm ? "Confirmar exclusão" : "Excluir peça"}
            icon="trash-2"
            kind="link"
            on={remove}
          />
        </>
      )}
      <Btn text={more ? "Parar por aqui" : "Cancelar"} on={cancel} />
    </>
  );
}
