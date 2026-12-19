import { ArrayTracer, ptr, randomValues } from '../../../engine/arrayTracer';
import { cpp, lineMap } from '../../../engine/code';
import type { ArrayAlgorithm } from '../../../engine/types';

const code = cpp`
int partition(vector<int>& a, int lo, int hi) {
    int pivot = a[hi];
    int i = lo - 1;
    for (int j = lo; j < hi; j++) {
        if (a[j] < pivot) {
            i++;
            swap(a[i], a[j]);
        }
    }
    swap(a[i + 1], a[hi]);
    return i + 1;
}

void quickSort(vector<int>& a, int lo, int hi) {
    if (lo >= hi) return;
    int p = partition(a, lo, hi);
    quickSort(a, lo, p - 1);
    quickSort(a, p + 1, hi);
}
`;

const L = lineMap(code, {
  pivot: 'int pivot = a[hi];',
  compare: 'if (a[j] < pivot)',
  swap: 'swap(a[i], a[j]);',
  place: 'swap(a[i + 1], a[hi]);',
  base: 'if (lo >= hi) return;',
  partitionCall: 'int p = partition(a, lo, hi);',
});

const quickSort: ArrayAlgorithm = {
  slug: 'quick-sort',
  name: 'Quick Sort',
  category: 'sorting',
  difficulty: 'Medium',
  summary: 'Picks a pivot, moves smaller elements before it and larger ones after it, then sorts each side recursively (Lomuto partition).',
  complexity: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n²)', space: 'O(log n)' },
  tags: ['Not stable', 'In-place', 'Divide and conquer'],
  code: { cpp: code },
  visualizer: 'array',
  legend: ['compare', 'active', 'swap', 'sorted', 'dim'],
  stats: ['comparisons', 'swaps'],
  makeInput: (size) => ({ values: randomValues(size) }),
  run({ values }) {
    const t = new ArrayTracer(values);
    const n = t.length;

    const partition = (lo: number, hi: number): number => {
      const pivot = t.get(hi);
      let i = lo - 1;
      t.focus(lo, hi);
      t.note({ line: L.pivot, note: `Partition a[${lo}..${hi}] around the pivot ${pivot} (the last element).`, pointers: [ptr('lo', lo), ptr('pivot', hi)] }, { [hi]: 'active' });

      for (let j = lo; j < hi; j++) {
        const pointers = [ptr('i', Math.max(i, lo)), ptr('j', j), ptr('pivot', hi)];
        t.compare([j], { line: L.compare, note: `Is ${t.get(j)} smaller than the pivot ${pivot}?`, pointers, marks: { [hi]: 'active' } });
        if (t.get(j) < pivot) {
          i++;
          t.swap(i, j, {
            line: L.swap,
            note: i === j ? `Yes: ${t.get(j)} is already on the small side (i = j).` : `Yes: swap ${t.get(j)} into the small side at index ${i}.`,
            pointers: [ptr('i', i), ptr('j', j)],
            marks: { [hi]: 'active' },
          });
        }
      }

      t.swap(i + 1, hi, { line: L.place, note: `Put the pivot ${pivot} at index ${i + 1}: everything left of it is smaller.`, pointers: [ptr('p', i + 1)] });
      t.markSorted([i + 1]);
      return i + 1;
    };

    const sort = (lo: number, hi: number) => {
      if (lo > hi) return;
      if (lo === hi) {
        t.markSorted([lo], { line: L.base, note: `a[${lo}] = ${t.get(lo)} is a single element, so it is already in place.`, pointers: [ptr('lo', lo)] });
        return;
      }
      const p = partition(lo, hi);
      t.clearFocus();
      t.note({ line: L.partitionCall, note: `Pivot ${t.get(p)} is final at index ${p}. Now sort each side.`, pointers: [ptr('p', p)] });
      sort(lo, p - 1);
      sort(p + 1, hi);
    };

    t.note({ line: 0, note: `Start quick sort on ${n} elements.` });
    sort(0, n - 1);
    t.done({ line: 0, note: 'Done: the array is sorted.' });
    return t.steps;
  },
};

export default quickSort;
