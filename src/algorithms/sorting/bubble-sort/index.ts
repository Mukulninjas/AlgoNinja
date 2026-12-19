import { ArrayTracer, ptr, randomValues } from '../../../engine/arrayTracer';
import { cpp, lineMap } from '../../../engine/code';
import type { ArrayAlgorithm } from '../../../engine/types';

const code = cpp`
void bubbleSort(vector<int>& a) {
    int n = a.size();
    for (int i = 0; i < n - 1; i++) {
        bool swapped = false;
        for (int j = 0; j < n - i - 1; j++) {
            if (a[j] > a[j + 1]) {
                swap(a[j], a[j + 1]);
                swapped = true;
            }
        }
        // a[n - i - 1] is now in its final place
        if (!swapped) break;
    }
}
`;

const L = lineMap(code, {
  start: 'void bubbleSort',
  pass: 'for (int i = 0',
  compare: 'if (a[j] > a[j + 1])',
  swap: 'swap(a[j], a[j + 1]);',
  placed: '// a[n - i - 1]',
  early: 'if (!swapped) break;',
});

const bubbleSort: ArrayAlgorithm = {
  slug: 'bubble-sort',
  name: 'Bubble Sort',
  category: 'sorting',
  difficulty: 'Easy',
  summary: 'Repeatedly swaps neighbouring elements that are out of order, so the largest value bubbles to the end each pass.',
  complexity: { best: 'O(n)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)' },
  tags: ['Stable', 'In-place', 'Comparison sort'],
  code: { cpp: code },
  visualizer: 'array',
  legend: ['compare', 'swap', 'sorted'],
  stats: ['comparisons', 'swaps'],
  makeInput: (size) => ({ values: randomValues(size) }),
  run({ values }) {
    const t = new ArrayTracer(values);
    const n = t.length;
    t.note({ line: L.start, note: `Start bubble sort on ${n} elements.` });

    for (let i = 0; i < n - 1; i++) {
      let swapped = false;
      t.note({ line: L.pass, note: `Pass ${i + 1}: walk through the unsorted part, a[0..${n - i - 1}].` });

      for (let j = 0; j < n - i - 1; j++) {
        const pointers = [ptr('j', j), ptr('j+1', j + 1)];
        const [x, y] = [t.get(j), t.get(j + 1)];
        t.compare([j, j + 1], { line: L.compare, note: `Compare a[${j}] = ${x} with a[${j + 1}] = ${y}.`, pointers });
        if (x > y) {
          t.swap(j, j + 1, { line: L.swap, note: `${x} > ${y}, so swap them.`, pointers });
          swapped = true;
        }
      }

      const last = n - i - 1;
      t.markSorted([last], { line: L.placed, note: `${t.get(last)} has bubbled up to its final position, index ${last}.` });
      if (!swapped) {
        t.note({ line: L.early, note: 'No swaps in this pass, so the array is already sorted. Stop early.' });
        break;
      }
    }

    t.done({ line: 0, note: 'Done: the array is sorted.' });
    return t.steps;
  },
};

export default bubbleSort;
