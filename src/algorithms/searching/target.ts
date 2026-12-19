/** Picks a search target: usually a value from the array, sometimes one that is missing. */
export function pickTarget(values: number[]): number {
  if (values.length > 0 && Math.random() < 0.75) {
    return values[Math.floor(Math.random() * values.length)];
  }
  const start = 5 + Math.floor(Math.random() * 96);
  for (let k = 0; k < 96; k++) {
    const candidate = 5 + ((start - 5 + k) % 96);
    if (!values.includes(candidate)) return candidate;
  }
  return 101; // every value 5..100 is present
}
