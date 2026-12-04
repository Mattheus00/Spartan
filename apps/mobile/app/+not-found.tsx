import { Link, Stack } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Text } from '../src/components/ui/Text';
import { useTheme } from '../src/providers/ThemeProvider';

export default function NotFoundScreen() {
  const { colors } = useTheme();

  return (
    <>
      <Stack.Screen options={{ title: 'Não encontrado' }} />
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text variant="heading2">Esta tela não existe.</Text>
        <Link href="/" style={styles.link}>
          <Text variant="bodySmall" color={colors.primary}>
            Voltar ao início
          </Text>
        </Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    gap: 12,
  },
  link: {
    marginTop: 8,
    paddingVertical: 12,
  },
});
