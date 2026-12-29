import React from "react";
import { View, Text } from "react-native";
import { useTheme, Btn } from "../ui";

// Cidades com o mesmo nome. A escolha guarda o estado junto.
export function CityChoice({
  list,
  pick,
}: {
  list: string[];
  pick: (city: string) => void;
}) {
  const { s } = useTheme();
  if (!list.length) return null;
  return (
    <View style={s.box}>
      <Text style={s.label}>Qual delas?</Text>
      {list.map((city) => (
        <Btn
          key={city}
          text={city.split(" • ").slice(1).join(" • ") || city}
          label={city}
          icon="map-pin"
          on={() => pick(city)}
        />
      ))}
    </View>
  );
}
