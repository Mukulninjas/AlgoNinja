import { ArrayTracer, ptr, randomValues } from '../../../engine/arrayTracer';
import { cpp, lineMap } from '../../../engine/code';
import type { ArrayAlgorithm } from '../../../engine/types';
import { pickTarget } from '../target';

const code = cpp`
int linearSearch(const vector<int>& a, int target) {
    for (int i = 0; i < a.size(); i++) {
        if (a[i] == target) {
            return i;
        }
    }
    return -1;
}
`;

const L = lineMap(code, {
  start: 'int linearSearch',
  compare: 'if (a[i] == target)',
  found: 'return i;',
  notFound: 'return -1;',
});

const linearSearch: ArrayAlgorithm = {
  slug: 'linear-search',
  name: 'Linear Search',
  category: 'searching',
  difficulty: 'Easy',
  summary: 'Checks every element from left to right until it finds the target or runs out of elements.',
  complexity: { best: 'O(1)', average: 'O(n)', worst: 'O(n)', space: 'O(1)' },
  tags: ['Works on unsorted data'],
  code: { cpp: code },
  visualizer: 'array',
  legend: ['compare', 'found', 'dim'],
  stats: ['comparisons'],
  needsTarget: true,
  makeInput: (size) => {
    const values = randomValues(size);
    return { values, target: pickTarget(values) };
  },
  run({ values, target = 0 }) {
    const t = new ArrayTracer(values);
    t.note({ line: L.start, note: `Search for ${target} by checking each element in order.` });

    for (let i = 0; i < t.length; i++) {
      t.compare([i], { line: L.compare, note: `Is a[${i}] = ${t.get(i)} equal to ${target}?`, pointers: [ptr('i', i)] });
      if (t.get(i) === target) {
        t.note({ line: L.found, note: `Found ${target} at index ${i}.`, pointers: [ptr('i', i)] }, { [i]: 'found' });
        return t.steps;
      }
      t.focus(i + 1, t.length - 1);
    }

    t.note({ line: L.notFound, note: `${target} is not in the array: return -1.` });
    return t.steps;
  },
};

export default linearSearch;
