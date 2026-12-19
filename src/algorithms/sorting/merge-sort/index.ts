import { ArrayTracer, ptr, randomValues } from '../../../engine/arrayTracer';
import { cpp, lineMap } from '../../../engine/code';
import type { ArrayAlgorithm } from '../../../engine/types';

const code = cpp`
void merge(vector<int>& a, int lo, int mid, int hi) {
    vector<int> left(a.begin() + lo, a.begin() + mid + 1);
    vector<int> right(a.begin() + mid + 1, a.begin() + hi + 1);
    int i = 0, j = 0, k = lo;
    while (i < left.size() && j < right.size()) {
        if (left[i] <= right[j]) {
            a[k++] = left[i++];
        } else {
            a[k++] = right[j++];
        }
    }
    while (i < left.size()) a[k++] = left[i++];
    while (j < right.size()) a[k++] = right[j++];
}

void mergeSort(vector<int>& a, int lo, int hi) {
    if (lo >= hi) return;
    int mid = lo + (hi - lo) / 2;
    mergeSort(a, lo, mid);
    mergeSort(a, mid + 1, hi);
    merge(a, lo, mid, hi);
}
`;

const L = lineMap(code, {
  copy: 'vector<int> left(',
  compare: 'if (left[i] <= right[j])',
  takeLeft: 'a[k++] = left[i++];',
  takeRight: 'a[k++] = right[j++];',
  restLeft: 'while (i < left.size()) a',
  restRight: 'while (j < right.size()) a',
  split: 'int mid = lo + (hi - lo) / 2;',
  mergeCall: 'merge(a, lo, mid, hi);',
});

const mergeSort: ArrayAlgorithm = {
  slug: 'merge-sort',
  name: 'Merge Sort',
  category: 'sorting',
  difficulty: 'Medium',
  summary: 'Splits the array in half, sorts each half recursively, then merges the two sorted halves into one.',
  complexity: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)', space: 'O(n)' },
  tags: ['Stable', 'Divide and conquer', 'Not in-place'],
  code: { cpp: code },
  visualizer: 'array',
  legend: ['compare', 'swap', 'sorted', 'dim'],
  stats: ['comparisons', 'writes'],
  makeInput: (size) => ({ values: randomValues(size) }),
  run({ values }) {
    const t = new ArrayTracer(values);
    const n = t.length;
    const range = (lo: number, mid: number, hi: number) => [ptr('lo', lo), ptr('mid', mid), ptr('hi', hi)];

    const merge = (lo: number, mid: number, hi: number) => {
      const final = lo === 0 && hi === n - 1;
      const left: number[] = [];
      const right: number[] = [];
      for (let x = lo; x <= mid; x++) left.push(t.get(x));
      for (let x = mid + 1; x <= hi; x++) right.push(t.get(x));
      t.focus(lo, hi);
      t.note({ line: L.copy, note: `Merge the sorted halves [${left.join(', ')}] and [${right.join(', ')}].`, pointers: range(lo, mid, hi) });

      let i = 0;
      let j = 0;
      let k = lo;
      const put = (value: number, line: number, note: string) => {
        t.write(k, value, { line, note, pointers: [ptr('k', k)] });
        if (final) t.markSorted([k]);
        k++;
      };

      while (i < left.length && j < right.length) {
        t.compare([lo + i, mid + 1 + j], {
          line: L.compare,
          note: `Compare ${left[i]} (left) with ${right[j]} (right).`,
          pointers: [ptr('i', lo + i), ptr('j', mid + 1 + j)],
        });
        if (left[i] <= right[j]) {
          put(left[i], L.takeLeft, `${left[i]} ≤ ${right[j]}: write ${left[i]} to index ${k}.`);
          i++;
        } else {
          put(right[j], L.takeRight, `${right[j]} < ${left[i]}: write ${right[j]} to index ${k}.`);
          j++;
        }
      }
      while (i < left.length) {
        put(left[i], L.restLeft, `Right half is used up: copy the leftover ${left[i]} to index ${k}.`);
        i++;
      }
      while (j < right.length) {
        put(right[j], L.restRight, `Left half is used up: copy the leftover ${right[j]} to index ${k}.`);
        j++;
      }
      t.clearFocus();
    };

    const sort = (lo: number, hi: number) => {
      if (lo >= hi) return;
      const mid = lo + Math.floor((hi - lo) / 2);
      t.focus(lo, hi);
      t.note({ line: L.split, note: `Split a[${lo}..${hi}] into a[${lo}..${mid}] and a[${mid + 1}..${hi}].`, pointers: range(lo, mid, hi) });
      sort(lo, mid);
      sort(mid + 1, hi);
      merge(lo, mid, hi);
    };

    t.note({ line: 0, note: `Start merge sort on ${n} elements.` });
    sort(0, n - 1);
    t.done({ line: 0, note: 'Done: the array is sorted.' });
    return t.steps;
  },
};

export default mergeSort;
