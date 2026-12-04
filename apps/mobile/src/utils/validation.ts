export type PasswordRule = {
  id: 'minLength' | 'uppercase' | 'number';
  label: string;
  ok: boolean;
};

export function getPasswordRules(password: string): PasswordRule[] {
  return [
    { id: 'minLength', label: 'Mínimo 8 caracteres', ok: password.length >= 8 },
    { id: 'uppercase', label: 'Uma letra maiúscula', ok: /[A-Z]/.test(password) },
    { id: 'number', label: 'Um número', ok: /[0-9]/.test(password) },
  ];
}

export function validatePassword(password: string): {
  valid: boolean;
  rules: PasswordRule[];
  message?: string;
} {
  const rules = getPasswordRules(password);
  const valid = rules.every((rule) => rule.ok);
  return {
    valid,
    rules,
    message: valid
      ? undefined
      : 'A senha precisa ter ao menos 8 caracteres, uma letra maiúscula e um número.',
  };
}
