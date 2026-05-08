export function buildScenarioId(prefix: string, n: number): string {
  return `${prefix}_${String(n).padStart(3, '0')}`;
}
