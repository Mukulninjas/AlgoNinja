// Returns the animation steps for selection sort without mutating the input.
const getSelectionSortSteps = (input) => {
    const arr = input.slice();
    const steps = [];
    const n = arr.length;

    for (let i = 0; i < n; i++) {
        let minIdx = i;
        for (let j = i + 1; j < n; j++) {
            steps.push({ type: 'compare', indices: [minIdx, j] });
            if (arr[j] < arr[minIdx]) {
                minIdx = j;
                steps.push({ type: 'select', indices: [minIdx] });
            }
        }
        // Only swap when the minimum is not already in place.
        if (minIdx !== i) {
            [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
            steps.push({ type: 'swap', indices: [i, minIdx] });
        }
        steps.push({ type: 'sorted', indices: [i] });
    }

    return steps;
};

export { getSelectionSortSteps };
