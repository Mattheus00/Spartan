import React, { useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Badge } from '../../src/components/ui/Badge';
import { Button } from '../../src/components/ui/Button';
import { Screen } from '../../src/components/ui/Screen';
import { Text } from '../../src/components/ui/Text';
import { TextInput } from '../../src/components/ui/TextInput';
import { ACTIVITY_META } from '../../src/constants/activity';
import { useTheme } from '../../src/providers/ThemeProvider';
import { useAppStore } from '../../src/stores/appStore';
import type { Visibility } from '../../src/types/models';
import {
  SOURCE_LABELS,
  STATUS_LABELS,
} from '../../src/utils/activities';
import { formatDistance, formatDuration } from '../../src/utils/scoring';

const VISIBILITY_OPTIONS: { label: string; value: Visibility }[] = [
  { label: 'Público', value: 'PUBLIC' },
  { label: 'Amigos', value: 'FRIENDS' },
  { label: 'Privado', value: 'PRIVATE' },
];

export default function ActivityDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors, fonts, radius } = useTheme();
  const activities = useAppStore((s) => s.activities);
  const updateActivity = useAppStore((s) => s.updateActivity);
  const deleteActivity = useAppStore((s) => s.deleteActivity);

  const activity = useMemo(
    () => activities.find((item) => item.id === id),
    [activities, id],
  );

  const [description, setDescription] = useState(activity?.description ?? '');
  const [visibility, setVisibility] = useState<Visibility>(
    activity?.visibility ?? 'FRIENDS',
  );

  if (!activity) {
    return (
      <Screen edges={['top', 'left', 'right', 'bottom']}>
        <Text variant="heading2">Atividade não encontrada</Text>
        <Button label="Voltar" onPress={() => router.back()} style={{ marginTop: 16 }} />
      </Screen>
    );
  }

  const save = () => {
    updateActivity(activity.id, { description, visibility });
    Alert.alert('Salvo', 'Atividade atualizada.');
  };

  const remove = () => {
    Alert.alert(
      'Excluir atividade',
      'Pontos e ranking serão recalculados. Continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: () => {
            deleteActivity(activity.id);
            router.replace('/activities' as never);
          },
        },
      ],
    );
  };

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
        {ACTIVITY_META[activity.type].label}
      </Text>

      {activity.photoUrl ? (
        <Image
          source={{ uri: activity.photoUrl }}
          style={[styles.photo, { borderRadius: radius.xl, marginTop: 16 }]}
          contentFit="cover"
        />
      ) : null}

      <View style={{ flexDirection: 'row', gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
        <Badge label={SOURCE_LABELS[activity.source]} tone="neutral" />
        <Badge
          label={STATUS_LABELS[activity.status]}
          tone={activity.status === 'VALIDATED' ? 'success' : 'warning'}
        />
        <Badge label={`+${activity.pointsAwarded ?? 0} pts`} tone="primary" />
      </View>

      <View
        style={[
          styles.card,
          {
            marginTop: 16,
            borderColor: colors.border,
            backgroundColor: colors.surface,
            borderRadius: radius.lg,
          },
        ]}
      >
        <Text variant="bodySmall" color={colors.textSecondary}>
          Duração: {formatDuration(activity.durationSeconds)}
        </Text>
        {activity.distanceMeters ? (
          <Text variant="bodySmall" color={colors.textSecondary}>
            Distância: {formatDistance(activity.distanceMeters)}
          </Text>
        ) : null}
        <Text variant="bodySmall" color={colors.textSecondary}>
          XP: +{activity.xpAwarded ?? 0}
        </Text>
        <Text variant="caption" color={colors.textMuted}>
          {new Date(activity.startedAt).toLocaleString('pt-BR')}
        </Text>
      </View>

      <View style={{ marginTop: 18, gap: 12 }}>
        <TextInput
          label="Descrição"
          value={description}
          onChangeText={setDescription}
          placeholder="Como foi o treino?"
        />

        <Text variant="heading3">Visibilidade</Text>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          {VISIBILITY_OPTIONS.map((option) => {
            const selected = visibility === option.value;
            return (
              <Pressable
                key={option.value}
                onPress={() => setVisibility(option.value)}
                style={[
                  styles.chip,
                  {
                    borderRadius: radius.md,
                    borderColor: selected ? colors.primary : colors.border,
                    backgroundColor: selected
                      ? 'rgba(255,100,28,0.14)'
                      : colors.surface,
                  },
                ]}
              >
                <Text
                  variant="caption"
                  color={selected ? colors.primary : colors.textMuted}
                >
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={{ marginTop: 24, gap: 10 }}>
        <Button label="Salvar alterações" onPress={save} />
        <Button label="Excluir atividade" variant="danger" onPress={remove} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  photo: {
    width: '100%',
    height: 220,
  },
  card: {
    borderWidth: 1,
    padding: 14,
    gap: 6,
  },
  chip: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
});
