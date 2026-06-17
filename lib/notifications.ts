import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function registerForPushNotifications() {
  if (!Device.isDevice) return;

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("medication-reminders", {
      name: "Medication Reminders",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#6B8F6B",
    });
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  return finalStatus === "granted";
}

export async function scheduleMedicationReminder(
  medicationId: string,
  medicationName: string,
  petName: string,
  nextDueDate: string,
) {
  await cancelMedicationReminder(medicationId);

  const dueDate = new Date(nextDueDate);
  dueDate.setHours(9, 0, 0, 0);

  if (dueDate < new Date()) return;

  await Notifications.scheduleNotificationAsync({
    identifier: medicationId,
    content: {
      title: `🐰 ${petName}'s medication is due`,
      body: `${medicationName} is due today — don't forget!`,
      data: { medicationId },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: dueDate,
    },
  });

  const overdueDate = new Date(dueDate);
  overdueDate.setDate(overdueDate.getDate() + 1);

  await Notifications.scheduleNotificationAsync({
    identifier: `${medicationId}-overdue`,
    content: {
      title: `⚠️ ${petName}'s medication is overdue`,
      body: `${medicationName} was due yesterday — please give it as soon as possible`,
      data: { medicationId },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: overdueDate,
    },
  });
}

export async function cancelMedicationReminder(medicationId: string) {
  await Notifications.cancelScheduledNotificationAsync(medicationId);
  await Notifications.cancelScheduledNotificationAsync(
    `${medicationId}-overdue`,
  );
}
