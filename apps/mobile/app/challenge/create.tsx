import React, { useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Button } from '../../src/components/ui/Button';
import { Screen } from '../../src/components/ui/Screen';
import { Text } from '../../src/components/ui/Text';
import { TextInput } from '../../src/components/ui/TextInput';
import { useTheme } from '../../src/providers/ThemeProvider';
import { useAppStore } from '../../src/stores/appStore';
import { useAuthStore } from '../../src/stores/authStore';
import type { ActivityType, Challenge, ChallengeGoalType } from '../../src/types/models';
import { MOCK_PHOTOS } from '../../src/services/mocks/fixtures';
import { ACTIVITY_META } from '../../src/constants/activity';
import {
  CHALLENGE_GOALS,
  CHALLENGE_VISIBILITY_LABEL,
  formatChallengeGoal,
  parseChallengeGoal,
} from '../../src/utils/challengeGoals';

const STEPS = ['Informações', 'Modalidade', 'Objetivo', 'Período', 'Privacidade', 'Revisão'];

export default function CreateChallengeScreen() {
  const router = useRouter();
  const { colors, fonts, radius } = useTheme();
  const user = useAuthStore((s) => s.user);

  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [sport, setSport] = useState<'ALL' | ActivityType>('ALL');
  const [goalType, setGoalType] = useState<ChallengeGoalType>('WORKOUTS');
  const [goalValue, setGoalValue] = useState('30');
  const [days, setDays] = useState(30);
  const [visibility, setVisibility] = useState<'PUBLIC' | 'PRIVATE'>('PRIVATE');
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);

  const parsedGoal = parseChallengeGoal(goalType, goalValue);
  const canNext = (step !== 0 || name.trim().length > 2) && (step !== 2 || parsedGoal !== undefined);

  const create = async () => {
    if (savingRef.current || name.trim().length < 3 || parsedGoal === undefined) return;
    savingRef.current = true;
    setSaving(true);
    await new Promise((r) => setTimeout(r, 600));

    const start = new Date();
    const end = new Date();
    end.setDate(end.getDate() + days);

    const challenge: Challenge = {
      id: `challenge-${Date.now()}`,
      name: name.trim(),
      description: description.trim() || 'Desafio criado no Spartan.',
      coverUrl: MOCK_PHOTOS.strength,
      identity: 'CUSTOM',
      ownerId: user?.id ?? 'local',
      startDate: start.toISOString(),
      endDate: end.toISOString(),
      timezone: 'America/Sao_Paulo',
      goalType,
      goalValue: parsedGoal,
      visibility,
      status: 'ACTIVE',
      participantCount: 1,
      participantLimit: visibility === 'PUBLIC' ? 100 : 20,
      allowedActivityTypes:
        sport === 'ALL'
          ? ['STRENGTH', 'RUNNING', 'WALKING', 'CYCLING', 'FUNCTIONAL']
          : [sport],
      requirePhoto: sport === 'STRENGTH' || sport === 'ALL',
      modalityLabel: sport === 'ALL' ? 'Todos os esportes' : ACTIVITY_META[sport].label,
      currentUserProgress: 0,
      currentUserPosition: 1,
      daysRemaining: days,
      participantAvatars: user?.avatarUrl ? [user.avatarUrl] : [],
      isOfficial: false,
    };

    useAppStore.setState((state) => ({ challenges: [challenge, ...state.challenges] }));
    savingRef.current = false;
    setSaving(false);
    router.replace(`/challenge/${challenge.id}` as never);
  };

  return (
    <Screen scroll edges={['top', 'left', 'right', 'bottom']}>
      <Pressable accessibilityRole="button" onPress={() => router.back()} hitSlop={10}>
        <Text variant="bodySmall" color={colors.textSecondary}>
          Cancelar
        </Text>
      </Pressable>

      <Text
        style={{
          fontFamily: fonts.barlowExtraBold,
          fontSize: 34,
          lineHeight: 36,
          textTransform: 'uppercase',
          marginTop: 18,
        }}
      >
        Criar{'\n'}desafio.
      </Text>
      <Text variant="caption" color={colors.textMuted} style={{ marginTop: 8 }}>
        Etapa {step + 1} · {STEPS[step]}
      </Text>

      <Animated.View
        key={step}
        entering={FadeInDown.duration(280)}
        style={{ marginTop: 22, gap: 14 }}
      >
        {step === 0 ? (
          <>
            <TextInput label="Nome" value={name} onChangeText={setName} placeholder="Ex: Projeto 21" />
            <TextInput
              label="Descrição (opcional)"
              value={description}
              onChangeText={setDescription}
              placeholder="Qual é a missão do grupo?"
            />
          </>
        ) : null}

        {step === 1 ? (
          <ChipGroup
            options={[
              { label: 'Todos', value: 'ALL' },
              { label: 'Musculação', value: 'STRENGTH' },
              { label: 'Corrida', value: 'RUNNING' },
              { label: 'Ciclismo', value: 'CYCLING' },
              { label: 'Funcional', value: 'FUNCTIONAL' },
            ]}
            value={sport}
            onChange={setSport}
          />
        ) : null}

        {step === 2 ? (
          <>
            <ChipGroup
              options={[
                { label: CHALLENGE_GOALS.WORKOUTS.label, value: 'WORKOUTS' },
                { label: CHALLENGE_GOALS.POINTS.label, value: 'POINTS' },
                { label: CHALLENGE_GOALS.DISTANCE.label, value: 'DISTANCE' },
                { label: CHALLENGE_GOALS.DURATION.label, value: 'DURATION' },
              ]}
              value={goalType}
              onChange={setGoalType}
            />
            <TextInput
              label={CHALLENGE_GOALS[goalType].inputLabel}
              value={goalValue}
              onChangeText={setGoalValue}
              keyboardType={goalType === 'DISTANCE' ? 'decimal-pad' : 'number-pad'}
              helperText={goalType === 'DISTANCE' ? 'Exemplo: 5,2 km.' : undefined}
              error={parsedGoal === undefined
                ? goalType === 'DISTANCE'
                  ? 'Informe uma distância de pelo menos 0,001 km.'
                  : 'Informe um número inteiro maior que zero.'
                : undefined}
            />
          </>
        ) : null}

        {step === 3 ? (
          <ChipGroup
            options={[
              { label: '7 dias', value: 7 },
              { label: '15 dias', value: 15 },
              { label: '30 dias', value: 30 },
              { label: '60 dias', value: 60 },
            ]}
            value={days}
            onChange={setDays}
          />
        ) : null}

        {step === 4 ? (
          <ChipGroup
            options={[
              { label: CHALLENGE_VISIBILITY_LABEL.PRIVATE, value: 'PRIVATE' },
              { label: CHALLENGE_VISIBILITY_LABEL.PUBLIC, value: 'PUBLIC' },
            ]}
            value={visibility}
            onChange={setVisibility}
          />
        ) : null}

        {step === 5 ? (
          <View
            style={[
              styles.preview,
              {
                borderColor: colors.border,
                backgroundColor: colors.surface,
                borderRadius: radius.xl,
              },
            ]}
          >
            <Text variant="caption" color={colors.primary}>
              PRÉVIA
            </Text>
            <Text variant="heading2">{name || 'Sem nome'}</Text>
            <Text variant="bodySmall" color={colors.textSecondary}>
              {description || 'Sem descrição'}
            </Text>
            <Text variant="caption" color={colors.textMuted}>
              {parsedGoal === undefined ? 'Meta pendente' : `Meta de ${formatChallengeGoal(goalType, parsedGoal)}`}
              {' · '}{days} dias · {CHALLENGE_VISIBILITY_LABEL[visibility]}
            </Text>
          </View>
        ) : null}
      </Animated.View>

      <View style={{ marginTop: 28, gap: 10 }}>
        {step < STEPS.length - 1 ? (
          <Button
            label="Próximo"
            disabled={!canNext}
            onPress={() => setStep((s) => s + 1)}
          />
        ) : (
          <Button label="Criar desafio" loading={saving} onPress={create} />
        )}
        {step > 0 ? (
          <Button label="Voltar" variant="ghost" onPress={() => setStep((s) => s - 1)} />
        ) : null}
      </View>
    </Screen>
  );
}

function ChipGroup<T extends string | number>({
  options,
  value,
  onChange,
}: {
  options: { label: string; value: T }[];
  value: T;
  onChange: (value: T) => void;
}) {
  const { colors, radius } = useTheme();
  return (
    <View style={styles.chips}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={String(option.value)}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            aria-pressed={selected}
            onPress={() => onChange(option.value)}
            style={[
              styles.chip,
              {
                borderRadius: radius.md,
                borderColor: selected ? colors.primary : colors.border,
                backgroundColor: selected ? 'rgba(255,100,28,0.12)' : colors.surface,
              },
            ]}
          >
            <Text variant="bodySmall" color={selected ? colors.primary : colors.textPrimary}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  chip: {
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  preview: {
    borderWidth: 1,
    padding: 16,
    gap: 8,
  },
});
