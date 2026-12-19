import { ArrayTracer, ptr, randomValues } from '../../../engine/arrayTracer';
import { cpp, lineMap } from '../../../engine/code';
import type { ArrayAlgorithm } from '../../../engine/types';

const code = cpp`
void heapify(vector<int>& a, int n, int i) {
    int largest = i;
    int l = 2 * i + 1;
    int r = 2 * i + 2;
    if (l < n && a[l] > a[largest]) largest = l;
    if (r < n && a[r] > a[largest]) largest = r;
    if (largest != i) {
        swap(a[i], a[largest]);
        heapify(a, n, largest);
    }
}

void heapSort(vector<int>& a) {
    int n = a.size();
    for (int i = n / 2 - 1; i >= 0; i--)
        heapify(a, n, i);
    for (int i = n - 1; i > 0; i--) {
        swap(a[0], a[i]);
        heapify(a, i, 0);
    }
}
`;

const L = lineMap(code, {
  largest: 'int largest = i;',
  left: 'if (l < n && a[l] > a[largest])',
  right: 'if (r < n && a[r] > a[largest])',
  sift: 'swap(a[i], a[largest]);',
  build: 'for (int i = n / 2 - 1',
  extract: 'swap(a[0], a[i]);',
});

const heapSort: ArrayAlgorithm = {
  slug: 'heap-sort',
  name: 'Heap Sort',
  category: 'sorting',
  difficulty: 'Medium',
  summary: 'Builds a max-heap, then repeatedly moves the largest element (the root) to the end and restores the heap.',
  complexity: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)', space: 'O(1)' },
  tags: ['Not stable', 'In-place', 'Uses a binary heap'],
  code: { cpp: code },
  visualizer: 'array',
  legend: ['compare', 'active', 'swap', 'sorted', 'dim'],
  stats: ['comparisons', 'swaps'],
  makeInput: (size) => ({ values: randomValues(size) }),
  run({ values }) {
    const t = new ArrayTracer(values);
    const n = t.length;

    const heapify = (size: number, root: number) => {
      let i = root;
      // Iterative form of the recursive heapify: identical steps.
      for (;;) {
        let largest = i;
        const l = 2 * i + 1;
        const r = 2 * i + 2;
        t.note({ line: L.largest, note: `Sift down from index ${i} (value ${t.get(i)}).`, pointers: [ptr('i', i)] }, { [i]: 'active' });
        if (l < size) {
          t.compare([l, largest], { line: L.left, note: `Is the left child ${t.get(l)} larger than ${t.get(largest)}?`, pointers: [ptr('i', i), ptr('l', l)] });
          if (t.get(l) > t.get(largest)) largest = l;
        }
        if (r < size) {
          t.compare([r, largest], { line: L.right, note: `Is the right child ${t.get(r)} larger than ${t.get(largest)}?`, pointers: [ptr('i', i), ptr('r', r)] });
          if (t.get(r) > t.get(largest)) largest = r;
        }
        if (largest === i) return;
        t.swap(i, largest, { line: L.sift, note: `Swap ${t.get(i)} down with its larger child ${t.get(largest)}.`, pointers: [ptr('i', i), ptr('child', largest)] });
        i = largest;
      }
    };

    t.note({ line: L.build, note: `Build a max-heap: sift down every parent from index ${Math.floor(n / 2) - 1} to 0.` });
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) heapify(n, i);

    for (let end = n - 1; end > 0; end--) {
      t.focus(0, end);
      t.swap(0, end, { line: L.extract, note: `The root ${t.get(0)} is the largest: move it to index ${end}.`, pointers: [ptr('root', 0), ptr('end', end)] });
      t.markSorted([end]);
      t.focus(0, end - 1);
      heapify(end, 0);
    }

    t.done({ line: 0, note: 'Done: the array is sorted.' });
    return t.steps;
  },
};

export default heapSort;
