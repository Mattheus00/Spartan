export function parsePositiveDecimal(input: string): number | undefined {
  const normalized = input.trim();
  if (!/^\d+(?:[.,]\d+)?$/.test(normalized)) return undefined;

  const value = Number(normalized.replace(',', '.'));
  return Number.isFinite(value) && value > 0 ? value : undefined;
}

export function parseDistanceMeters(input: string): number | undefined {
  const kilometers = parsePositiveDecimal(input);
  if (kilometers === undefined) return undefined;

  const meters = Math.round(kilometers * 1000);
  return Number.isSafeInteger(meters) && meters > 0 ? meters : undefined;
}
