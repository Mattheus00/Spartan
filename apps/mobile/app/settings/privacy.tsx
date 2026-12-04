import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { Avatar } from '../../src/components/ui/Avatar';
import { Button } from '../../src/components/ui/Button';
import { Screen } from '../../src/components/ui/Screen';
import { Text } from '../../src/components/ui/Text';
import { legalContact } from '../../src/content/legalDocuments';
import { useTheme } from '../../src/providers/ThemeProvider';
import { useAppStore } from '../../src/stores/appStore';
import { useAuthStore } from '../../src/stores/authStore';

function ToggleRow({
  title,
  description,
  value,
  onToggle,
}: {
  title: string;
  description: string;
  value: boolean;
  onToggle: () => void;
}) {
  const { colors, radius } = useTheme();
  return (
    <Pressable
      onPress={onToggle}
      style={[
        styles.row,
        {
          borderColor: colors.border,
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
        },
      ]}
    >
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="heading3" style={{ fontSize: 15 }}>
          {title}
        </Text>
        <Text variant="caption" color={colors.textMuted}>
          {description}
        </Text>
      </View>
      <View
        style={[
          styles.switch,
          { backgroundColor: value ? colors.primary : colors.borderStrong },
        ]}
      >
        <View style={[styles.knob, { alignSelf: value ? 'flex-end' : 'flex-start' }]} />
      </View>
    </Pressable>
  );
}

export default function PrivacyScreen() {
  const router = useRouter();
  const { colors, fonts, radius } = useTheme();
  const user = useAuthStore((s) => s.user);
  const updateUser = useAuthStore((s) => s.updateUser);
  const blockedUserIds = useAppStore((s) => s.blockedUserIds);
  const unblockUser = useAppStore((s) => s.unblockUser);
  const [activitiesVisible, setActivitiesVisible] = useState(true);
  const [photosVisible, setPhotosVisible] = useState(true);
  const [statsVisible, setStatsVisible] = useState(false);
  const blockedUsers = useMemo(
    () =>
      blockedUserIds.map((id) => ({
        id,
        displayName: 'Usuário bloqueado',
        username: id.slice(0, 8),
        avatarUrl: undefined as string | undefined,
      })),
    [blockedUserIds],
  );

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
          fontSize: 32,
          textTransform: 'uppercase',
          marginTop: 16,
        }}
      >
        Privacidade
      </Text>
      <Text variant="bodySmall" color={colors.textSecondary} style={{ marginTop: 8 }}>
        Configurações conservadoras por padrão. O backend valida as permissões reais.
      </Text>

      <View style={{ marginTop: 22, gap: 10 }}>
        <ToggleRow
          title="Perfil privado"
          description="Apenas amigos veem suas atividades"
          value={Boolean(user?.isPrivate)}
          onToggle={() => updateUser({ isPrivate: !user?.isPrivate })}
        />
        <ToggleRow
          title="Atividades visíveis"
          description="Quem pode ver seus treinos no feed"
          value={activitiesVisible}
          onToggle={() => setActivitiesVisible((v) => !v)}
        />
        <ToggleRow
          title="Fotos visíveis"
          description="Exibir fotografias de check-in"
          value={photosVisible}
          onToggle={() => setPhotosVisible((v) => !v)}
        />
        <ToggleRow
          title="Estatísticas públicas"
          description="XP e sequências no perfil"
          value={statsVisible}
          onToggle={() => setStatsVisible((v) => !v)}
        />
      </View>

      <Text variant="heading3" style={{ marginTop: 28, marginBottom: 12 }}>
        Bloqueados
      </Text>
      {blockedUsers.length === 0 ? (
        <Text variant="bodySmall" color={colors.textMuted}>
          Ninguém bloqueado no momento.
        </Text>
      ) : (
        <View style={{ gap: 8 }}>
          {blockedUsers.map((item) => (
            <View
              key={item.id}
              style={[
                styles.row,
                {
                  borderColor: colors.border,
                  backgroundColor: colors.surface,
                  borderRadius: radius.lg,
                },
              ]}
            >
              <Avatar uri={item.avatarUrl} name={item.displayName} size={36} />
              <View style={{ flex: 1 }}>
                <Text variant="heading3" style={{ fontSize: 15 }}>
                  {item.displayName}
                </Text>
                <Text variant="caption" color={colors.textMuted}>
                  @{item.username}
                </Text>
              </View>
              <Button
                label="Desbloquear"
                variant="ghost"
                fullWidth={false}
                onPress={() => unblockUser(item.id)}
              />
            </View>
          ))}
        </View>
      )}

      <View style={{ marginTop: 24, gap: 10 }}>
        <Link
          href={{ pathname: '/legal/[document]', params: { document: 'privacy' } }}
          style={[styles.link, { color: colors.primaryPressed }]}
        >
          Política de privacidade
        </Link>
        <Link
          href={`mailto:${legalContact.email}?subject=Direitos%20de%20privacidade%20no%20Spartan`}
          style={[styles.link, { color: colors.primaryPressed }]}
        >
          Solicitar acesso, correção ou exclusão de dados
        </Link>
        <Button label="Salvar" onPress={() => router.back()} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  link: { fontSize: 14, lineHeight: 21, textDecorationLine: 'underline' },
  row: {
    borderWidth: 1,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  switch: {
    width: 46,
    height: 28,
    borderRadius: 999,
    padding: 3,
  },
  knob: {
    width: 22,
    height: 22,
    borderRadius: 999,
    backgroundColor: '#F4F3EF',
  },
});
