import React from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import { useTheme, Photo } from "../ui";
import { statuses, type Item } from "../domain/looks";
import { some } from "../domain/text";

// Só os cartões perto da tela existem. Com todas as fotos montadas, rolar um
// armário de 100 peças já travava.
export function Grid({
  pieces,
  header,
  empty,
  uses,
  open,
}: {
  pieces: Item[];
  header: React.ReactElement;
  // Texto para quando não há peça a mostrar.
  empty: string;
  // Usos por peça, quando a ordem é por uso.
  uses: Map<string, number> | null;
  open: (piece: Item) => void;
}) {
  const { s } = useTheme();
  return (
    <FlatList
      data={pieces}
      keyExtractor={(x) => x.id}
      numColumns={2}
      initialNumToRender={6}
      maxToRenderPerBatch={6}
      windowSize={5}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ padding: 20, paddingTop: 12, paddingBottom: 42 }}
      columnWrapperStyle={{ gap: 8, marginBottom: 8 }}
      ListHeaderComponent={
        <View style={{ gap: 15, marginBottom: 15 }}>{header}</View>
      }
      ListEmptyComponent={<Text style={s.body}>{empty}</Text>}
      renderItem={({ item: x }) => (
        <Pressable
          accessibilityRole="button"
          style={s.card}
          onPress={() => open(x)}
        >
          <Photo piece={x} style={s.photo} />
          <Text style={s.label}>
            {x.name}
            {x.liked ? " ♥" : ""}
          </Text>
          <Text style={s.note}>
            {x.color} · {statuses[x.status]}
            {uses
              ? " · " +
                some(uses.get(x.id) ?? 0, "uso", "usos").replace(" ", "\u00a0")
              : ""}
          </Text>
        </Pressable>
      )}
    />
  );
}
