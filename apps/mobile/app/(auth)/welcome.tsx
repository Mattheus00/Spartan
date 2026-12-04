import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Link, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import {
  ArrowRight,
  ChartNoAxesColumnIncreasing,
  Dumbbell,
  UsersRound,
} from 'lucide-react-native';
import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text as NativeText,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SpartanLogo } from '../../src/components/brand/SpartanLogo';
import { useAuthStore } from '../../src/stores/authStore';
import { fontFamilies } from '../../src/theme/typography';

const hero = require('../../assets/brand/spartan-welcome-hero.webp');
const footer = require('../../assets/brand/spartan-welcome-footer.webp');
const background = '#0C0A09';
const cream = '#FCF3E4';
const orange = '#FF670B';

const features = [
  { label: 'Treinos', Icon: Dumbbell },
  { label: 'Desafios', Icon: UsersRound },
  { label: 'Ranking', Icon: ChartNoAxesColumnIncreasing },
] as const;

const confirmPress = () => {
  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
};

export default function WelcomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const loginAsDemo = useAuthStore((s) => s.loginAsDemo);
  const busy = useAuthStore((s) => s.isLoading);
  const pageWidth = Math.min(width, 440);
  const scale = Math.min(pageWidth / 312, 1.28);
  const artHeight = pageWidth * 1.25;
  const artTop = 23 * scale;
  const headlineTop = Math.max(204, Math.min(pageWidth * 0.94, height * 0.46));
  const sidePadding = Math.max(
    16,
    22 * scale,
    insets.left + 8,
    insets.right + 8,
  );
  const headlineSize = 35 * scale;

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <ScrollView
        style={{ width: pageWidth }}
        contentContainerStyle={[
          styles.page,
          { paddingBottom: Math.max(insets.bottom + 10, 54 * scale) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View
          pointerEvents="none"
          style={[styles.heroArt, { top: artTop, height: artHeight }]}
        >
          <Image
            source={hero}
            contentFit="cover"
            style={StyleSheet.absoluteFill}
          />
          <LinearGradient
            colors={[
              'rgba(12,10,9,0)',
              'rgba(12,10,9,0)',
              'rgba(12,10,9,0.38)',
              background,
            ]}
            locations={[0, 0.55, 0.77, 1]}
            style={StyleSheet.absoluteFill}
          />
        </View>
        <View
          pointerEvents="none"
          style={[styles.footerArt, { height: pageWidth * (53 / 306) }]}
        >
          <Image
            source={footer}
            contentFit="cover"
            style={StyleSheet.absoluteFill}
          />
          <LinearGradient
            colors={[background, 'rgba(12,10,9,0)']}
            locations={[0, 0.48]}
            style={StyleSheet.absoluteFill}
          />
        </View>

        <View style={{ paddingHorizontal: sidePadding }}>
          <View
            style={[
              styles.head,
              {
                minHeight: headlineTop,
                paddingTop: Math.max(insets.top + 6, 14 * scale),
              },
            ]}
          >
            <SpartanLogo size={43 * scale} variant="horizontal" color={cream} />
          </View>
          <View style={styles.copy}>
            <NativeText
              accessibilityRole="header"
              style={[
                styles.headline,
                { fontSize: headlineSize, lineHeight: headlineSize },
              ]}
            >
              SUA EVOLUÇÃO{'\n'}
              <NativeText style={styles.orange}>COMEÇA AQUI.</NativeText>
            </NativeText>
            <View
              style={[
                styles.accentLine,
                { marginTop: 10 * scale, width: 32 * scale },
              ]}
            />
            <NativeText
              style={[
                styles.description,
                {
                  marginTop: 11 * scale,
                  maxWidth: 244 * scale,
                  fontSize: 12 * scale,
                  lineHeight: 15 * scale,
                },
              ]}
            >
              Treine, desafie seus amigos e construa seu legado.
            </NativeText>
          </View>

          <View style={[styles.features, { marginTop: 12 * scale }]}>
            {features.map(({ label, Icon }, index) => (
              <View key={label} style={styles.feature}>
                {index > 0 ? <View style={styles.separator} /> : null}
                <View
                  style={[
                    styles.featureBadge,
                    { width: 35 * scale, height: 35 * scale },
                  ]}
                >
                  <Icon color={orange} size={20 * scale} strokeWidth={1.65} />
                </View>
                <NativeText
                  style={[styles.featureLabel, { fontSize: 10 * scale }]}
                >
                  {label}
                </NativeText>
              </View>
            ))}
          </View>

          <View
            style={[styles.actions, { marginTop: 21 * scale, gap: 7 * scale }]}
          >
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                confirmPress();
                router.push('/(auth)/register');
              }}
              style={({ pressed }) => [
                styles.action,
                styles.primary,
                { minHeight: Math.max(44, 40 * scale) },
                pressed && styles.pressed,
              ]}
            >
              <LinearGradient
                colors={['#FF9C29', '#FF5800']}
                start={{ x: 0, y: 0.4 }}
                end={{ x: 1, y: 0.6 }}
                style={StyleSheet.absoluteFill}
                pointerEvents="none"
              />
              <NativeText
                style={[
                  styles.actionLabel,
                  { color: '#120B06', fontSize: 13 * scale },
                ]}
              >
                Criar minha conta
              </NativeText>
              <View
                pointerEvents="none"
                style={[styles.arrow, { right: 15 * scale }]}
              >
                <ArrowRight
                  color="#120B06"
                  size={19 * scale}
                  strokeWidth={2.3}
                />
              </View>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                confirmPress();
                router.push('/(auth)/login');
              }}
              style={({ pressed }) => [
                styles.action,
                styles.secondary,
                { minHeight: Math.max(42, 35 * scale) },
                pressed && styles.pressed,
              ]}
            >
              <NativeText
                style={[
                  styles.actionLabel,
                  { color: cream, fontSize: 12.5 * scale },
                ]}
              >
                Já tenho uma conta
              </NativeText>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ busy, disabled: busy }}
              disabled={busy}
              onPress={async () => {
                await loginAsDemo();
                router.replace('/(tabs)');
              }}
              hitSlop={6}
              style={({ pressed }) => [
                styles.demoAction,
                pressed && styles.pressed,
              ]}
            >
              <NativeText
                style={[styles.demoLabel, { fontSize: 10.5 * scale }]}
              >
                Entrar no modo demonstração
              </NativeText>
            </Pressable>
            <NativeText
              style={[
                styles.legal,
                { fontSize: 9 * scale, lineHeight: 14 * scale },
              ]}
            >
              Consulte os{' '}
              <Link
                href={{
                  pathname: '/legal/[document]',
                  params: { document: 'terms' },
                }}
                style={styles.legalLink}
              >
                Termos de uso
              </Link>
              {' e a '}
              <Link
                href={{
                  pathname: '/legal/[document]',
                  params: { document: 'privacy' },
                }}
                style={styles.legalLink}
              >
                Política de privacidade
              </Link>
              .
            </NativeText>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', backgroundColor: background },
  page: { flexGrow: 1, overflow: 'hidden' },
  heroArt: { position: 'absolute', left: 0, right: 0 },
  footerArt: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  head: { paddingLeft: 4 },
  copy: { paddingHorizontal: 4 },
  headline: {
    color: cream,
    fontFamily: fontFamilies.barlowBlackItalic,
    includeFontPadding: false,
    letterSpacing: 0.2,
  },
  orange: { color: orange },
  accentLine: { height: 2, borderRadius: 1, backgroundColor: orange },
  description: { color: '#CCC4BC', fontFamily: fontFamilies.interMedium },
  features: {
    flexDirection: 'row',
    alignItems: 'stretch',
    paddingHorizontal: 4,
  },
  feature: { flex: 1, alignItems: 'center', gap: 3 },
  separator: {
    position: 'absolute',
    start: 0,
    top: 5,
    bottom: 2,
    width: StyleSheet.hairlineWidth,
    backgroundColor: '#35231A',
  },
  featureBadge: {
    borderRadius: 11,
    borderWidth: 1,
    borderColor: '#302018',
    backgroundColor: '#20130B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureLabel: { color: '#C6BDB4', fontFamily: fontFamilies.interSemiBold },
  actions: { alignItems: 'stretch' },
  action: {
    borderRadius: 99,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 44,
    paddingVertical: 6,
  },
  primary: { backgroundColor: orange },
  secondary: {
    backgroundColor: '#1A1816',
    borderColor: '#3B342E',
    borderWidth: 1,
  },
  actionLabel: {
    position: 'relative',
    fontFamily: fontFamilies.interBold,
    textAlign: 'center',
  },
  arrow: { position: 'absolute', top: 0, bottom: 0, justifyContent: 'center' },
  pressed: { opacity: 0.78 },
  demoAction: { alignSelf: 'center', paddingHorizontal: 6, paddingVertical: 4 },
  demoLabel: {
    color: orange,
    fontFamily: fontFamilies.interBold,
    textAlign: 'center',
  },
  legal: {
    color: '#B4ABA1',
    fontFamily: fontFamilies.interMedium,
    textAlign: 'center',
    paddingHorizontal: 4,
  },
  legalLink: { color: orange, textDecorationLine: 'underline' },
});
