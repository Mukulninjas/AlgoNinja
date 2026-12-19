import { ArrayTracer, ptr, randomValues } from '../../../engine/arrayTracer';
import { cpp, lineMap } from '../../../engine/code';
import type { ArrayAlgorithm } from '../../../engine/types';

const code = cpp`
void selectionSort(vector<int>& a) {
    int n = a.size();
    for (int i = 0; i < n - 1; i++) {
        int minIdx = i;
        for (int j = i + 1; j < n; j++) {
            if (a[j] < a[minIdx]) {
                minIdx = j;
            }
        }
        if (minIdx != i) {
            swap(a[i], a[minIdx]);
        }
    }
}
`;

const L = lineMap(code, {
  start: 'void selectionSort',
  initMin: 'int minIdx = i;',
  compare: 'if (a[j] < a[minIdx])',
  newMin: 'minIdx = j;',
  check: 'if (minIdx != i)',
  swap: 'swap(a[i], a[minIdx]);',
});

const selectionSort: ArrayAlgorithm = {
  slug: 'selection-sort',
  name: 'Selection Sort',
  category: 'sorting',
  difficulty: 'Easy',
  summary: 'Finds the smallest remaining element and moves it to the front, growing a sorted prefix one element at a time.',
  complexity: { best: 'O(n²)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)' },
  tags: ['Not stable', 'In-place', 'At most n − 1 swaps'],
  code: { cpp: code },
  visualizer: 'array',
  legend: ['compare', 'active', 'swap', 'sorted'],
  stats: ['comparisons', 'swaps'],
  makeInput: (size) => ({ values: randomValues(size) }),
  run({ values }) {
    const t = new ArrayTracer(values);
    const n = t.length;
    t.note({ line: L.start, note: `Start selection sort on ${n} elements.` });

    for (let i = 0; i < n - 1; i++) {
      let minIdx = i;
      t.note(
        { line: L.initMin, note: `Find the smallest value in a[${i}..${n - 1}]. Start with a[${i}] = ${t.get(i)}.`, pointers: [ptr('i', i), ptr('min', i)] },
        { [i]: 'active' },
      );

      for (let j = i + 1; j < n; j++) {
        const pointers = [ptr('i', i), ptr('j', j), ptr('min', minIdx)];
        t.compare([j], {
          line: L.compare,
          note: `Is a[${j}] = ${t.get(j)} smaller than the current minimum ${t.get(minIdx)}?`,
          pointers,
          marks: { [minIdx]: 'active' },
        });
        if (t.get(j) < t.get(minIdx)) {
          minIdx = j;
          t.note(
            { line: L.newMin, note: `Yes: ${t.get(j)} is the new minimum.`, pointers: [ptr('i', i), ptr('min', minIdx)] },
            { [minIdx]: 'active' },
          );
        }
      }

      if (minIdx !== i) {
        t.swap(i, minIdx, {
          line: L.swap,
          note: `Move the minimum ${t.get(minIdx)} to index ${i} by swapping it with ${t.get(i)}.`,
          pointers: [ptr('i', i), ptr('min', minIdx)],
        });
      } else {
        t.note({ line: L.check, note: `${t.get(i)} is already the smallest, so no swap is needed.`, pointers: [ptr('i', i)] });
      }
      t.markSorted([i], { line: L.check, note: `${t.get(i)} is now in its final position, index ${i}.` });
    }

    t.done({ line: 0, note: 'Done: the array is sorted.' });
    return t.steps;
  },
};

export default selectionSort;
