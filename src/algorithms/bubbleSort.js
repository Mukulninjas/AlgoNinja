// Returns the animation steps for bubble sort without mutating the input.
// Stops early once a full pass makes no swaps.
const getBubbleSortSteps = (input) => {
    const arr = input.slice();
    const steps = [];
    const n = arr.length;

    for (let i = 0; i < n - 1; i++) {
        let swapped = false;
        for (let j = 0; j < n - i - 1; j++) {
            steps.push({ type: 'compare', indices: [j, j + 1] });
            if (arr[j] > arr[j + 1]) {
                [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
                steps.push({ type: 'swap', indices: [j, j + 1] });
                swapped = true;
            }
        }
        steps.push({ type: 'sorted', indices: [n - i - 1] });
        if (!swapped) break;
    }

    return steps;
};

export { getBubbleSortSteps };
