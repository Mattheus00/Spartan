import { Platform } from 'react-native';

type NotificationsModule = typeof import('expo-notifications');

let notifications: NotificationsModule | null = null;

async function getNotifications() {
  if (Platform.OS === 'web') return null;
  if (notifications) return notifications;
  try {
    notifications = await import('expo-notifications');
    notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: false,
        shouldSetBadge: false,
      }),
    });
    return notifications;
  } catch {
    return null;
  }
}

export async function ensureReminderPermissions() {
  const mod = await getNotifications();
  if (!mod) return false;
  const current = await mod.getPermissionsAsync();
  if (current.granted) return true;
  const requested = await mod.requestPermissionsAsync();
  return requested.granted;
}

export async function scheduleDailyWorkoutReminder(hour: number) {
  const mod = await getNotifications();
  if (!mod) return { scheduled: false, reason: 'unavailable' as const };

  const granted = await ensureReminderPermissions();
  if (!granted) return { scheduled: false, reason: 'denied' as const };

  await mod.cancelAllScheduledNotificationsAsync();
  await mod.scheduleNotificationAsync({
    content: {
      title: 'Hora de treinar',
      body: 'Mais um dia para vencer. Built by discipline.',
    },
    trigger: {
      type: mod.SchedulableTriggerInputTypes.DAILY,
      hour: Math.max(0, Math.min(23, hour)),
      minute: 0,
    },
  });

  return { scheduled: true as const };
}

export async function cancelDailyWorkoutReminder() {
  const mod = await getNotifications();
  if (!mod) return;
  await mod.cancelAllScheduledNotificationsAsync();
}
