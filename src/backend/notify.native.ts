import { clock, type Reminders } from "../domain/reminders";

export const canRemind = true;
const channel = "lembretes";
// Carregada só com um lembrete ligado. No Expo Go, ela mostra um aviso.
const load = () => import("expo-notifications");
export async function allow() {
  const n = await load();
  // No Android 13 ou mais novo, a permissão só aparece depois do canal.
  await n.setNotificationChannelAsync(channel, {
    name: "Lembretes",
    importance: n.AndroidImportance.DEFAULT,
  });
  return (await n.requestPermissionsAsync()).granted;
}
let queue: Promise<unknown> = Promise.resolve();
// Troca todos os avisos agendados pelos atuais, um pedido por vez.
export function schedule(reminders: Reminders, backup: Date | null) {
  const job = queue
    .catch(() => {})
    .then(async () => {
      const n = await load();
      await n.cancelAllScheduledNotificationsAsync();
      const time = clock(reminders.look);
      if (time)
        await n.scheduleNotificationAsync({
          identifier: "look",
          content: {
            title: "Com que roupa eu vou?",
            body: "Abra o Veste e veja o look do dia.",
          },
          trigger: {
            type: n.SchedulableTriggerInputTypes.DAILY,
            channelId: channel,
            ...time,
          },
        });
      if (reminders.backup && backup)
        await n.scheduleNotificationAsync({
          identifier: "backup",
          content: {
            title: "Hora de um backup",
            body: "Salve uma cópia do seu armário em Perfil, no Veste.",
          },
          trigger: {
            type: n.SchedulableTriggerInputTypes.DATE,
            channelId: channel,
            date: backup,
          },
        });
    });
  queue = job;
  return job;
}
