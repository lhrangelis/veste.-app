import { SplashScreen, Stack } from "expo-router";

// A abertura fica na tela até o Início ler os dados e o tema.
void SplashScreen.preventAutoHideAsync().catch(() => {});
export default function Layout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
