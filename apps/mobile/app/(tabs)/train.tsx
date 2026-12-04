import React, { useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import Animated, { FadeIn, FadeInDown, ZoomIn } from 'react-native-reanimated';
import {
  Bike,
  Camera,
  Dumbbell,
  Footprints,
  Image as ImageIcon,
  Activity,
  Waves,
} from 'lucide-react-native';
import { SpartanLogo } from '../../src/components/brand/SpartanLogo';
import { Button } from '../../src/components/ui/Button';
import { Screen } from '../../src/components/ui/Screen';
import { Text } from '../../src/components/ui/Text';
import { TextInput } from '../../src/components/ui/TextInput';
import { ACTIVITY_META, CHECKIN_ACTIVITY_OPTIONS } from '../../src/constants/activity';
import { useTheme } from '../../src/providers/ThemeProvider';
import { OfflineBanner } from '../../src/components/ui/OfflineBanner';
import { applyXpToUser, useAppStore } from '../../src/stores/appStore';
import { useAuthStore } from '../../src/stores/authStore';
import { useOfflineStore } from '../../src/stores/offlineStore';
import type { ActivityType } from '../../src/types/models';
import { parseDistanceMeters, parsePositiveDecimal } from '../../src/utils/numberInput';
import { toPersistableImageUri } from '../../src/utils/persistableImageUri';
import { estimateActivityPoints, estimateActivityXp } from '../../src/utils/scoring';

type Step = 'select' | 'form' | 'success';

const ICONS: Record<ActivityType, React.ComponentType<{ size?: number; color?: string }>> = {
  STRENGTH: Dumbbell,
  RUNNING: Footprints,
  WALKING: Footprints,
  CYCLING: Bike,
  FUNCTIONAL: Activity,
  SWIMMING: Waves,
  OTHER: Dumbbell,
};

export default function TrainScreen() {
  const router = useRouter();
  const { colors, fonts, radius, spacing } = useTheme();
  const submitWorkout = useAppStore((s) => s.submitWorkout);
  const updateUser = useAuthStore((s) => s.updateUser);
  const user = useAuthStore((s) => s.user);
  const isOnline = useOfflineStore((s) => s.isOnline);
  const enqueueWorkout = useOfflineStore((s) => s.enqueueWorkout);

  const [step, setStep] = useState<Step>('select');
  const [type, setType] = useState<ActivityType>('STRENGTH');
  const [duration, setDuration] = useState('60');
  const [distance, setDistance] = useState('');
  const [description, setDescription] = useState('');
  const [photoUri, setPhotoUri] = useState<string | undefined>();
  const [publishing, setPublishing] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [photoError, setPhotoError] = useState<string>();
  const [publishError, setPublishError] = useState<string>();
  const publishingRef = useRef(false);
  const [result, setResult] = useState<{
    points: number;
    xp: number;
    pendingSync?: boolean;
  } | null>(null);

  const needsDistance = type === 'RUNNING' || type === 'WALKING' || type === 'CYCLING';
  const requiresPhoto = type === 'STRENGTH';
  const durationMinutes = parsePositiveDecimal(duration) ?? 0;
  const durationValid = durationMinutes >= 10 &&
    Number.isFinite(new Date(Date.now() - durationMinutes * 60_000).getTime());
  const distanceMeters = needsDistance ? parseDistanceMeters(distance) : undefined;
  const distanceInvalid = needsDistance && distance.trim() !== '' && distanceMeters === undefined;
  const missingPhoto = requiresPhoto && !photoUri;
  const hasInvalidFields = !durationValid || distanceInvalid || missingPhoto;
  const estimatedPoints = durationValid ? estimateActivityPoints(durationMinutes * 60, type) : 0;
  const estimatedXp = durationValid ? estimateActivityXp(durationMinutes * 60) : 0;

  const pickPhoto = async (fromCamera: boolean) => {
    setPhotoError(undefined);
    try {
      if (Platform.OS !== 'web') {
        const permission = fromCamera
          ? await ImagePicker.requestCameraPermissionsAsync()
          : await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (!permission.granted) {
          setPhotoError('Autorize o acesso para adicionar a foto do treino.');
          return;
        }
      }

      const options: ImagePicker.ImagePickerOptions = {
        mediaTypes: ['images'],
        quality: 0.7,
        // Crop UI is native-only; on web it is ignored and blob URIs are fragile.
        allowsEditing: Platform.OS !== 'web',
        aspect: [4, 5],
        base64: Platform.OS === 'web',
      };
      const photo = fromCamera
        ? await ImagePicker.launchCameraAsync(options)
        : await ImagePicker.launchImageLibraryAsync(options);
      if (photo.canceled) return;

      const uri = await toPersistableImageUri(photo.assets[0]);
      if (!uri) {
        setPhotoError('Não foi possível carregar a foto selecionada.');
        return;
      }
      setPhotoUri(uri);
    } catch {
      setPhotoError('Não foi possível abrir as fotos. Tente novamente.');
    }
  };

  const publish = () => {
    if (publishingRef.current) return;
    setSubmitted(true);
    setPublishError(undefined);
    if (hasInvalidFields) return;

    publishingRef.current = true;
    setPublishing(true);
    const payload = {
      type,
      durationMinutes,
      distanceMeters,
      description: description.trim() || undefined,
      photoUrl: photoUri,
      challengeId: 'challenge-30',
    };

    try {
      if (!isOnline) {
        enqueueWorkout(payload);
        setResult({ points: estimatedPoints, xp: estimatedXp, pendingSync: true });
      } else {
        const submission = submitWorkout(payload);
        if (user) {
          const next = applyXpToUser(user.xp, submission.xp);
          updateUser({
            xp: next.xp,
            level: next.level,
            levelName: next.levelName,
            xpToNextLevel: next.xpToNextLevel,
            totalWorkouts: user.totalWorkouts + 1,
          });
        }
        setResult({ points: submission.points, xp: submission.xp });
      }
      setStep('success');
    } catch {
      setPublishError('Não foi possível registrar o treino. Tente novamente.');
    } finally {
      publishingRef.current = false;
      setPublishing(false);
    }
  };

  const finish = (destination: '/(tabs)' | '/(tabs)/ranking') => {
    setStep('select');
    setDuration('60');
    setDistance('');
    setDescription('');
    setPhotoUri(undefined);
    setPhotoError(undefined);
    setSubmitted(false);
    setResult(null);
    router.navigate(destination);
  };

  if (step === 'success' && result) {
    return (
      <Screen>
        <View style={styles.success}>
          <Animated.View entering={ZoomIn.duration(420)}>
            <SpartanLogo size={88} variant="symbol" />
          </Animated.View>
          <Animated.View entering={FadeInDown.delay(120).duration(400)} style={{ alignItems: 'center' }}>
            <Text
              style={{
                fontFamily: fonts.barlowExtraBold,
                fontSize: 42,
                lineHeight: 44,
                textAlign: 'center',
                textTransform: 'uppercase',
                marginTop: 24,
              }}
            >
              Mais um{'\n'}dia vencido.
            </Text>
            <Text variant="body" color={colors.textSecondary} align="center" style={{ marginTop: 12 }}>
              {result.pendingSync
                ? 'Aguardando sincronização — pontos competitivos ainda não confirmados.'
                : `+${result.points} pontos · +${result.xp} XP`}
            </Text>
          </Animated.View>
          <View style={{ width: '100%', gap: 12, marginTop: 36 }}>
            <Button label="Ver ranking" onPress={() => finish('/(tabs)/ranking')} />
            <Button
              label="Voltar ao início"
              variant="secondary"
              onPress={() => finish('/(tabs)')}
            />
          </View>
        </View>
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <OfflineBanner />
      <Animated.View entering={FadeIn.duration(300)}>
        <Text variant="caption" color={colors.primary} style={{ letterSpacing: 2 }}>
          REGISTRAR
        </Text>
        <Text
          style={{
            fontFamily: fonts.barlowExtraBold,
            fontSize: 34,
            lineHeight: 36,
            textTransform: 'uppercase',
            marginTop: 4,
          }}
        >
          {step === 'select' ? 'Escolha a modalidade' : 'Check-in'}
        </Text>
      </Animated.View>

      {step === 'select' ? (
        <View style={[styles.grid, { marginTop: 22 }]}>
          {CHECKIN_ACTIVITY_OPTIONS.map((activityType) => {
            const Icon = ICONS[activityType];
            return (
              <Pressable
                key={activityType}
                accessibilityRole="button"
                onPress={() => {
                  setType(activityType);
                  setStep('form');
                }}
                style={[
                  styles.activityCard,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    borderRadius: radius.lg,
                  },
                ]}
              >
                <Icon size={24} color={colors.textPrimary} />
                <Text variant="bodySmall">{ACTIVITY_META[activityType].label}</Text>
              </Pressable>
            );
          })}
        </View>
      ) : (
        <Animated.View entering={FadeInDown.duration(350)} style={{ marginTop: 20, gap: 16 }}>
          <Pressable accessibilityRole="button" onPress={() => {
            setSubmitted(false);
            setPhotoError(undefined);
            setPublishError(undefined);
            setStep('select');
          }}>
            <Text variant="caption" color={colors.textSecondary}>
              ← Trocar modalidade · {ACTIVITY_META[type].label}
            </Text>
          </Pressable>

          <TextInput
            label="Duração (minutos)"
            keyboardType="number-pad"
            value={duration}
            onChangeText={setDuration}
            helperText="Mínimo de 10 minutos."
            error={submitted && !durationValid ? 'Informe uma duração válida de pelo menos 10 minutos.' : undefined}
          />

          {needsDistance ? (
            <TextInput
              label="Distância (km, opcional)"
              keyboardType="decimal-pad"
              value={distance}
              onChangeText={setDistance}
              placeholder="Ex: 5,2"
              error={submitted && distanceInvalid ? 'Informe uma distância válida em quilômetros.' : undefined}
            />
          ) : null}

          <View
            style={[
              styles.photoBox,
              {
                borderRadius: radius.xl,
                borderColor: colors.border,
                backgroundColor: colors.surface,
              },
            ]}
          >
            {photoUri ? (
              <Image source={{ uri: photoUri }} style={styles.photo} contentFit="cover" />
            ) : (
              <View style={styles.photoEmpty}>
                <Camera size={28} color={colors.textMuted} />
                <Text variant="bodySmall" color={colors.textMuted} align="center">
                  {requiresPhoto ? 'Foto obrigatória para musculação' : 'Foto do treino (opcional)'}
                </Text>
              </View>
            )}
            <View style={styles.photoActions}>
              <Button
                label="Câmera"
                variant="secondary"
                fullWidth={false}
                leftIcon={<Camera size={16} color={colors.textPrimary} />}
                onPress={() => pickPhoto(true)}
              />
              <Button
                label="Galeria"
                variant="secondary"
                fullWidth={false}
                leftIcon={<ImageIcon size={16} color={colors.textPrimary} />}
                onPress={() => pickPhoto(false)}
              />
            </View>
          </View>
          {photoError || (submitted && missingPhoto) ? (
            <Text variant="bodySmall" color={colors.error} accessibilityLiveRegion="polite" role="alert">
              {photoError ?? 'Adicione uma foto para registrar o treino de musculação.'}
            </Text>
          ) : null}

          <TextInput
            label="Descrição (opcional)"
            value={description}
            onChangeText={setDescription}
            placeholder="Como foi o treino?"
          />

          <View
            style={[
              styles.estimate,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radius.lg,
                padding: spacing.base,
              },
            ]}
          >
            <Text variant="caption" color={colors.textMuted}>
              Estimativa (sujeita à validação do servidor)
            </Text>
            <Text
              style={{
                fontFamily: fonts.barlowBold,
                fontSize: 28,
                color: colors.primary,
                marginTop: 4,
              }}
            >
              +{estimatedPoints} pts · +{estimatedXp} XP
            </Text>
            <Text variant="caption" color={colors.textSecondary} style={{ marginTop: 4 }}>
              Desafio elegível: Projeto 30 dias · Visibilidade: Amigos
            </Text>
          </View>

          {publishError || (submitted && hasInvalidFields) ? (
            <Text variant="bodySmall" color={colors.error} accessibilityLiveRegion="polite" role="alert">
              {publishError ?? 'Confira os campos marcados antes de publicar.'}
            </Text>
          ) : null}
          <Button label="Publicar treino" loading={publishing} onPress={publish} />
        </Animated.View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  activityCard: {
    width: '47.5%',
    minHeight: 100,
    borderWidth: 1,
    padding: 16,
    gap: 12,
    justifyContent: 'space-between',
  },
  photoBox: {
    overflow: 'hidden',
    borderWidth: 1,
  },
  photo: {
    width: '100%',
    height: 240,
  },
  photoEmpty: {
    minHeight: 70,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  photoActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    padding: 12,
  },
  estimate: {
    borderWidth: 1,
  },
  success: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 40,
  },
});
