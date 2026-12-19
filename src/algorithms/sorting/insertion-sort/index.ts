import { ArrayTracer, ptr, randomValues } from '../../../engine/arrayTracer';
import { cpp, lineMap } from '../../../engine/code';
import type { ArrayAlgorithm } from '../../../engine/types';

const code = cpp`
void insertionSort(vector<int>& a) {
    int n = a.size();
    for (int i = 1; i < n; i++) {
        int key = a[i];
        int j = i - 1;
        while (j >= 0 && a[j] > key) {
            a[j + 1] = a[j];
            j--;
        }
        a[j + 1] = key;
    }
}
`;

const L = lineMap(code, {
  start: 'void insertionSort',
  pick: 'int key = a[i];',
  compare: 'while (j >= 0 && a[j] > key)',
  shift: 'a[j + 1] = a[j];',
  insert: 'a[j + 1] = key;',
});

const insertionSort: ArrayAlgorithm = {
  slug: 'insertion-sort',
  name: 'Insertion Sort',
  category: 'sorting',
  difficulty: 'Easy',
  summary: 'Takes each element in turn and slides it left into its place among the already-sorted elements before it.',
  complexity: { best: 'O(n)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)' },
  tags: ['Stable', 'In-place', 'Fast on nearly sorted data'],
  code: { cpp: code },
  visualizer: 'array',
  legend: ['compare', 'active', 'swap', 'sorted'],
  stats: ['comparisons', 'writes'],
  makeInput: (size) => ({ values: randomValues(size) }),
  run({ values }) {
    const t = new ArrayTracer(values);
    const n = t.length;
    t.note({ line: L.start, note: `Start insertion sort on ${n} elements. a[0] on its own is already sorted.` });

    for (let i = 1; i < n; i++) {
      const key = t.get(i);
      let j = i - 1;
      t.note({ line: L.pick, note: `Pick key = a[${i}] = ${key} and insert it into the sorted part a[0..${i - 1}].`, pointers: [ptr('key', i)] }, { [i]: 'active' });

      while (j >= 0) {
        t.compare([j], {
          line: L.compare,
          note: `Is a[${j}] = ${t.get(j)} greater than key ${key}?`,
          pointers: [ptr('j', j), ptr('gap', j + 1)],
          marks: { [j + 1]: 'active' },
        });
        if (t.get(j) <= key) break;
        t.write(j + 1, t.get(j), { line: L.shift, note: `Yes: shift ${t.get(j)} one place right.`, pointers: [ptr('j', j)] });
        j--;
      }

      t.write(j + 1, key, { line: L.insert, note: `Insert key ${key} at index ${j + 1}.`, pointers: [ptr('key', j + 1)] });
    }

    t.done({ line: 0, note: 'Done: the array is sorted.' });
    return t.steps;
  },
};

export default insertionSort;
