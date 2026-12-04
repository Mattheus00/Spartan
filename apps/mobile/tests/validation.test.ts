import { getPasswordRules, validatePassword } from '../src/utils/validation';

describe('validatePassword', () => {
  it('rejeita senha sem maiúscula ou número', () => {
    const result = validatePassword('senhafraca');
    expect(result.valid).toBe(false);
    expect(result.rules.find((rule) => rule.id === 'uppercase')?.ok).toBe(false);
    expect(result.rules.find((rule) => rule.id === 'number')?.ok).toBe(false);
  });

  it('aceita senha com regras mínimas', () => {
    const result = validatePassword('Spartan1');
    expect(result.valid).toBe(true);
    expect(getPasswordRules('Spartan1').every((rule) => rule.ok)).toBe(true);
  });
});
