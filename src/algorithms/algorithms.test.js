import { getBubbleSortSteps } from './bubbleSort';
import { getMergeSortSteps } from './mergeSort';
import { getSelectionSortSteps } from './selectionSort';
import { applyStep } from './applyStep';

const ALGORITHMS = {
    bubble: getBubbleSortSteps,
    merge: getMergeSortSteps,
    selection: getSelectionSortSteps,
};

// Replays the animation steps the same way the UI does.
const replay = (input, steps) => {
    const values = input.slice();
    const sorted = new Array(values.length).fill(false);
    steps.forEach((step) => applyStep(values, sorted, step));
    return values;
};

const cases = [
    [],
    [7],
    [2, 1],
    [1, 2, 3, 4, 5],
    [5, 4, 3, 2, 1],
    [3, 3, 1, 3, 2],
    Array.from({ length: 100 }, () => Math.floor(Math.random() * 96) + 5),
];

describe.each(Object.entries(ALGORITHMS))('%s sort', (_, getSteps) => {
    test.each(cases.map((c) => [c]))('replaying steps sorts %j', (input) => {
        const copy = input.slice();
        const steps = getSteps(input);
        expect(input).toEqual(copy); // input is not mutated
        expect(replay(input, steps)).toEqual(copy.sort((a, b) => a - b));
    });
});

test('bubble sort stops early on already sorted input', () => {
    const steps = getBubbleSortSteps([1, 2, 3, 4, 5]);
    expect(steps.filter((s) => s.type === 'compare')).toHaveLength(4);
});

test('selection sort does not swap an element with itself', () => {
    const steps = getSelectionSortSteps([1, 2, 3]);
    expect(steps.some((s) => s.type === 'swap')).toBe(false);
});
