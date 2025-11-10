export function formatBac(value: number): string {
  return value.toFixed(3);
}

export function formatPercentage(value: number): string {
  return `${(value * 100).toFixed(1)}%`;
}
