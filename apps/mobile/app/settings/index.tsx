import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  Bell,
  ChevronRight,
  HelpCircle,
  Link2,
  Lock,
  Moon,
  Shield,
  Trash2,
  UserRound,
  Users,
  WifiOff,
} from 'lucide-react-native';
import { Screen } from '../../src/components/ui/Screen';
import { Text } from '../../src/components/ui/Text';
import { useTheme } from '../../src/providers/ThemeProvider';
import { useAppStore } from '../../src/stores/appStore';

const LINKS = [
  { label: 'Editar perfil', href: '/settings/profile', icon: UserRound },
  { label: 'Tema e preferências', href: '/settings/preferences', icon: Moon },
  { label: 'Privacidade', href: '/settings/privacy', icon: Lock },
  { label: 'Segurança', href: '/settings/security', icon: Shield },
  { label: 'Notificações', href: '/notifications', icon: Bell },
  { label: 'Integrações', href: '/integrations', icon: Link2 },
  { label: 'Fila offline', href: '/settings/offline', icon: WifiOff },
  { label: 'Amigos', href: '/friends', icon: Users },
  { label: 'Ajuda e suporte', href: '/settings/help', icon: HelpCircle },
  { label: 'Excluir conta', href: '/settings/delete-account', icon: Trash2 },
] as const;

export default function SettingsScreen() {
  const router = useRouter();
  const { colors, fonts, radius } = useTheme();
  const themePreference = useAppStore((s) => s.themePreference);

  return (
    <Screen scroll edges={['top', 'left', 'right', 'bottom']}>
      <Pressable onPress={() => router.back()} hitSlop={10}>
        <Text variant="bodySmall" color={colors.textSecondary}>
          Voltar
        </Text>
      </Pressable>

      <Text
        style={{
          fontFamily: fonts.barlowExtraBold,
          fontSize: 34,
          textTransform: 'uppercase',
          marginTop: 16,
        }}
      >
        Configurações
      </Text>
      <Text variant="caption" color={colors.textMuted} style={{ marginTop: 6 }}>
        Tema atual: {themePreference}
      </Text>

      <View style={{ marginTop: 22, gap: 8 }}>
        {LINKS.map((item) => {
          const Icon = item.icon;
          const danger = item.href === '/settings/delete-account';
          return (
            <Pressable
              key={item.href}
              onPress={() => router.push(item.href as never)}
              style={[
                styles.row,
                {
                  borderColor: colors.border,
                  backgroundColor: colors.surface,
                  borderRadius: radius.lg,
                },
              ]}
            >
              <Icon size={18} color={danger ? colors.error : colors.primary} />
              <Text
                variant="bodySmall"
                color={danger ? colors.error : colors.textPrimary}
                style={{ flex: 1 }}
              >
                {item.label}
              </Text>
              <ChevronRight size={18} color={colors.textMuted} />
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
});
