/**
 * Maps names to 1-based line numbers in a source listing, so algorithm steps can
 * point at code lines without hard-coded numbers. Each anchor must match the
 * start of exactly one (trimmed) line; anything else throws, which the tests catch
 * as soon as the code and the anchors drift apart.
 */
export function lineMap<K extends string>(source: string, anchors: Record<K, string>): Record<K, number> {
  const lines = source.split('\n').map((line) => line.trim());
  const result = {} as Record<K, number>;

  for (const key of Object.keys(anchors) as K[]) {
    const needle = anchors[key];
    const hits: number[] = [];
    lines.forEach((line, idx) => {
      if (line.startsWith(needle)) hits.push(idx + 1);
    });
    if (hits.length !== 1) {
      throw new Error(`Code anchor "${key}" ("${needle}") matched ${hits.length} lines, expected exactly 1`);
    }
    result[key] = hits[0];
  }

  return result;
}

/** Strips the leading newline left by template literals. */
export const cpp = (strings: TemplateStringsArray): string => strings.join('').replace(/^\n/, '').trimEnd();
