import React, { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Bell } from 'lucide-react-native';
import { Avatar } from '../src/components/ui/Avatar';
import { Button } from '../src/components/ui/Button';
import { EmptyState } from '../src/components/ui/EmptyState';
import { Screen } from '../src/components/ui/Screen';
import { Text } from '../src/components/ui/Text';
import { useTheme } from '../src/providers/ThemeProvider';
import { useAppStore } from '../src/stores/appStore';
import type { NotificationItem } from '../src/types/models';

function groupLabel(iso: string) {
  const diffHours = (Date.now() - new Date(iso).getTime()) / 3_600_000;
  if (diffHours < 24) return 'Hoje';
  if (diffHours < 24 * 7) return 'Esta semana';
  return 'Anteriores';
}

export default function NotificationsScreen() {
  const router = useRouter();
  const { colors, fonts, radius } = useTheme();
  const notifications = useAppStore((s) => s.notifications);
  const markAllNotificationsRead = useAppStore((s) => s.markAllNotificationsRead);

  const groups = useMemo(() => {
    const map = new Map<string, NotificationItem[]>();
    notifications.forEach((item) => {
      const key = groupLabel(item.createdAt);
      const list = map.get(key) ?? [];
      list.push(item);
      map.set(key, list);
    });
    return Array.from(map.entries());
  }, [notifications]);

  return (
    <Screen scroll edges={['top', 'left', 'right', 'bottom']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <Text variant="bodySmall" color={colors.textSecondary}>
            Voltar
          </Text>
        </Pressable>
        <Text
          style={{
            fontFamily: fonts.barlowExtraBold,
            fontSize: 32,
            textTransform: 'uppercase',
          }}
        >
          Alertas
        </Text>
        <Button
          label="Marcar todas como lidas"
          variant="ghost"
          fullWidth={false}
          onPress={markAllNotificationsRead}
        />
      </View>

      {notifications.length === 0 ? (
        <EmptyState
          icon={<Bell size={28} color={colors.textMuted} />}
          title="Nenhuma notificação"
          description="Quando a arena se mover, você vê aqui."
        />
      ) : (
        <View style={{ gap: 22 }}>
          {groups.map(([label, items]) => (
            <View key={label} style={{ gap: 10 }}>
              <Text variant="caption" color={colors.textMuted}>
                {label}
              </Text>
              {items.map((item) => (
                <View
                  key={item.id}
                  style={[
                    styles.card,
                    {
                      borderRadius: radius.lg,
                      borderColor: item.read ? colors.border : colors.primary,
                      backgroundColor: item.read
                        ? colors.surface
                        : 'rgba(255,100,28,0.08)',
                    },
                  ]}
                >
                  <Avatar uri={item.avatarUrl} name={item.title} size={40} />
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text variant="heading3" style={{ fontSize: 15 }}>
                      {item.title}
                    </Text>
                    <Text variant="bodySmall" color={colors.textSecondary}>
                      {item.body}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: 12,
    marginBottom: 20,
  },
  card: {
    borderWidth: 1,
    padding: 12,
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
});
