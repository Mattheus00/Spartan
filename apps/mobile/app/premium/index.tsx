import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { Check } from 'lucide-react-native';
import { SpartanLogo } from '../../src/components/brand/SpartanLogo';
import { Button } from '../../src/components/ui/Button';
import { Screen } from '../../src/components/ui/Screen';
import { Text } from '../../src/components/ui/Text';
import { useTheme } from '../../src/providers/ThemeProvider';
import { useAuthStore } from '../../src/stores/authStore';

const BENEFITS = [
  'Desafios ilimitados',
  'Grupos maiores (até 100)',
  'Estatísticas avançadas',
  'Temas exclusivos',
  'Relatórios de evolução',
  'Conquistas cosméticas especiais',
];

type Plan = 'monthly' | 'yearly';

export default function PaywallScreen() {
  const router = useRouter();
  const { colors, fonts, radius } = useTheme();
  const user = useAuthStore((s) => s.user);
  const updateUser = useAuthStore((s) => s.updateUser);
  const [plan, setPlan] = useState<Plan>('yearly');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const unlock = async () => {
    // Mock de assinatura — sem pagamento real.
    setLoading(true);
    await new Promise((r) => setTimeout(r, 900));
    updateUser({ isPro: true });
    setLoading(false);
    setDone(true);
  };

  if (user?.isPro || done) {
    return (
      <Screen edges={['top', 'left', 'right', 'bottom']}>
        <Animated.View entering={ZoomIn.duration(350)} style={styles.center}>
          <SpartanLogo size={72} variant="symbol" />
          <Text
            style={{
              fontFamily: fonts.barlowExtraBold,
              fontSize: 36,
              textTransform: 'uppercase',
              textAlign: 'center',
              marginTop: 18,
            }}
          >
            Spartan PRO{'\n'}ativo.
          </Text>
          <Text variant="bodySmall" color={colors.textSecondary} align="center" style={{ marginTop: 10 }}>
            Esta é uma ativação simulada do modo demonstração. Nenhum pagamento real foi processado.
          </Text>
          <Button
            label="Gerenciar assinatura"
            onPress={() => router.replace('/premium/manage' as never)}
            style={{ marginTop: 28, alignSelf: 'stretch' }}
          />
          <Button
            label="Voltar ao perfil"
            variant="secondary"
            onPress={() => router.replace('/(tabs)/profile')}
            style={{ marginTop: 10, alignSelf: 'stretch' }}
          />
        </Animated.View>
      </Screen>
    );
  }

  return (
    <Screen scroll edges={['top', 'left', 'right', 'bottom']}>
      <Pressable onPress={() => router.back()} hitSlop={10} style={{ alignSelf: 'flex-end' }}>
        <Text variant="bodySmall" color={colors.textSecondary}>
          Fechar
        </Text>
      </Pressable>

      <Animated.View entering={FadeInDown.duration(350)} style={{ alignItems: 'center', marginTop: 12 }}>
        <SpartanLogo size={72} variant="symbol" />
        <Text
          style={{
            fontFamily: fonts.barlowExtraBold,
            fontSize: 42,
            lineHeight: 44,
            textTransform: 'uppercase',
            textAlign: 'center',
            marginTop: 18,
          }}
        >
          Não existe{'\n'}limite.
        </Text>
        <Text variant="body" color={colors.textSecondary} align="center" style={{ marginTop: 10 }}>
          Mais liberdade. Mais evolução. Mais Spartan.
        </Text>
      </Animated.View>

      <View style={{ marginTop: 28, gap: 10 }}>
        {BENEFITS.map((benefit) => (
          <View key={benefit} style={styles.benefit}>
            <Check size={16} color={colors.primary} />
            <Text variant="bodySmall">{benefit}</Text>
          </View>
        ))}
      </View>

      <View style={{ marginTop: 24, gap: 10 }}>
        <PlanCard
          selected={plan === 'yearly'}
          title="Anual"
          price="R$ 149,90"
          detail="Melhor valor · hipótese de produto"
          onPress={() => setPlan('yearly')}
        />
        <PlanCard
          selected={plan === 'monthly'}
          title="Mensal"
          price="R$ 19,90"
          detail="Cobrança recorrente simulada"
          onPress={() => setPlan('monthly')}
        />
      </View>

      <View style={{ marginTop: 22, gap: 10 }}>
        <Button
          label="Desbloqueie seu potencial"
          loading={loading}
          onPress={unlock}
        />
        <Button label="Restaurar compras" variant="ghost" onPress={() => undefined} />
        <Text variant="caption" color={colors.textMuted} align="center">
          Demonstração: não processa pagamento real. Em produção, preços vêm das lojas via RevenueCat.
        </Text>
      </View>
    </Screen>
  );

  function PlanCard({
    selected,
    title,
    price,
    detail,
    onPress,
  }: {
    selected: boolean;
    title: string;
    price: string;
    detail: string;
    onPress: () => void;
  }) {
    return (
      <Pressable
        onPress={onPress}
        style={[
          styles.plan,
          {
            borderRadius: radius.lg,
            borderColor: selected ? colors.primary : colors.border,
            backgroundColor: selected ? 'rgba(255,100,28,0.10)' : colors.surface,
          },
        ]}
      >
        <View style={{ flex: 1 }}>
          <Text variant="heading3" style={{ fontSize: 16 }}>
            {title}
          </Text>
          <Text variant="caption" color={colors.textMuted}>
            {detail}
          </Text>
        </View>
        <Text
          style={{
            fontFamily: fonts.barlowBold,
            fontSize: 22,
            color: colors.primary,
          }}
        >
          {price}
        </Text>
      </Pressable>
    );
  }
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 40,
  },
  benefit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  plan: {
    borderWidth: 1,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
});
