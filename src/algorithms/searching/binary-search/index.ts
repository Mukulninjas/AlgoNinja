import { ArrayTracer, ptr, randomValues } from '../../../engine/arrayTracer';
import { cpp, lineMap } from '../../../engine/code';
import type { ArrayAlgorithm } from '../../../engine/types';
import { pickTarget } from '../target';

const code = cpp`
int binarySearch(const vector<int>& a, int target) {
    int lo = 0, hi = a.size() - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == target) return mid;
        if (a[mid] < target) {
            lo = mid + 1;
        } else {
            hi = mid - 1;
        }
    }
    return -1;
}
`;

const L = lineMap(code, {
  init: 'int lo = 0',
  mid: 'int mid = lo',
  found: 'if (a[mid] == target)',
  less: 'if (a[mid] < target)',
  goRight: 'lo = mid + 1;',
  goLeft: 'hi = mid - 1;',
  notFound: 'return -1;',
});

const binarySearch: ArrayAlgorithm = {
  slug: 'binary-search',
  name: 'Binary Search',
  category: 'searching',
  difficulty: 'Easy',
  summary: 'Halves a sorted search range each step by comparing the target with the middle element.',
  complexity: { best: 'O(1)', average: 'O(log n)', worst: 'O(log n)', space: 'O(1)' },
  tags: ['Needs sorted input', 'Divide and conquer'],
  code: { cpp: code },
  visualizer: 'array',
  legend: ['compare', 'found', 'dim'],
  stats: ['comparisons'],
  needsTarget: true,
  requiresSorted: true,
  makeInput: (size) => {
    const values = randomValues(size).sort((a, b) => a - b);
    return { values, target: pickTarget(values) };
  },
  run({ values, target = 0 }) {
    const t = new ArrayTracer(values);
    let lo = 0;
    let hi = t.length - 1;
    t.note({ line: L.init, note: `Search for ${target}. The whole array a[0..${hi}] is the search range.`, pointers: [ptr('lo', lo), ptr('hi', hi)] });

    while (lo <= hi) {
      const mid = lo + Math.floor((hi - lo) / 2);
      const pointers = [ptr('lo', lo), ptr('mid', mid), ptr('hi', hi)];
      t.focus(lo, hi);
      t.note({ line: L.mid, note: `The middle of a[${lo}..${hi}] is index ${mid}.`, pointers }, { [mid]: 'active' });
      t.compare([mid], { line: L.found, note: `Is a[${mid}] = ${t.get(mid)} equal to ${target}?`, pointers });
      if (t.get(mid) === target) {
        t.note({ line: L.found, note: `Found ${target} at index ${mid}.`, pointers: [ptr('mid', mid)] }, { [mid]: 'found' });
        return t.steps;
      }
      if (t.get(mid) < target) {
        lo = mid + 1;
        t.focus(lo, hi);
        t.note({ line: L.goRight, note: `${t.get(mid)} < ${target}, so the target can only be to the right. Discard a[..${mid}].`, pointers: [ptr('lo', lo), ptr('hi', hi)] });
      } else {
        hi = mid - 1;
        t.focus(lo, hi);
        t.note({ line: L.goLeft, note: `${t.get(mid)} > ${target}, so the target can only be to the left. Discard a[${mid}..].`, pointers: [ptr('lo', lo), ptr('hi', hi)] });
      }
    }

    t.focus(1, 0); // everything dimmed
    t.note({ line: L.notFound, note: `The range is empty: ${target} is not in the array. Return -1.` });
    return t.steps;
  },
};

export default binarySearch;
