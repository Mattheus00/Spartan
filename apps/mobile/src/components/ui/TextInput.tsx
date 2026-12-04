import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput as RNTextInput,
  View,
  type TextInputProps as RNTextInputProps,
} from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';
import { useTheme } from '../../providers/ThemeProvider';
import { Text } from './Text';

type AppTextInputProps = RNTextInputProps & {
  label?: string;
  error?: string;
  helperText?: string;
  isPassword?: boolean;
};

export function TextInput({
  label,
  error,
  helperText,
  isPassword,
  style,
  ...rest
}: AppTextInputProps) {
  const { colors, radius, spacing, fonts } = useTheme();
  const [focused, setFocused] = useState(false);
  const [secure, setSecure] = useState(Boolean(isPassword));

  return (
    <View style={styles.wrap}>
      {label ? (
        <Text variant="label" color={colors.textSecondary} style={styles.label}>
          {label}
        </Text>
      ) : null}
      <View
        style={[
          styles.field,
          {
            backgroundColor: colors.surface,
            borderColor: error
              ? colors.error
              : focused
                ? colors.primary
                : colors.border,
            borderRadius: radius.md,
            paddingHorizontal: spacing.base,
          },
        ]}
      >
        <RNTextInput
          {...rest}
          secureTextEntry={secure}
          placeholderTextColor={colors.textMuted}
          accessibilityLabel={label ?? rest.placeholder ?? 'Campo de texto'}
          accessibilityHint={error ?? helperText ?? rest.accessibilityHint}
          aria-invalid={error ? true : undefined}
          accessibilityState={{ disabled: Boolean(rest.editable === false) }}
          onFocus={(e) => {
            setFocused(true);
            rest.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            rest.onBlur?.(e);
          }}
          style={[
            styles.input,
            {
              color: colors.textPrimary,
              fontFamily: fonts.interRegular,
            },
            style,
          ]}
        />
        {isPassword ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={secure ? 'Mostrar senha' : 'Ocultar senha'}
            hitSlop={8}
            onPress={() => setSecure((v) => !v)}
          >
            {secure ? (
              <Eye size={20} color={colors.textMuted} />
            ) : (
              <EyeOff size={20} color={colors.textMuted} />
            )}
          </Pressable>
        ) : null}
      </View>
      {error || helperText ? (
        <Text
          variant="caption"
          color={error ? colors.error : colors.textSecondary}
          accessibilityLiveRegion="polite"
          role={error ? 'alert' : undefined}
          style={styles.message}
        >
          {error ?? helperText}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 6,
  },
  label: {
    marginLeft: 2,
  },
  field: {
    minHeight: 54,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 14,
  },
  message: {
    marginLeft: 2,
  },
});
