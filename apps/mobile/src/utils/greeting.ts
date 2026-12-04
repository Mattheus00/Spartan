export function getContextualGreeting(displayName?: string): string {
  const hour = new Date().getHours();
  let base = 'Olá, guerreiro';

  if (hour < 12) base = 'Bom dia, guerreiro';
  else if (hour < 18) base = 'Boa tarde, guerreiro';
  else base = 'Boa noite, guerreiro';

  if (displayName) {
    const first = displayName.split(' ')[0];
    return base.replace('guerreiro', first);
  }

  return `${base}.`;
}
