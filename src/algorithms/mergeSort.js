// Returns the animation steps for (top-down) merge sort without mutating the input.
const getMergeSortSteps = (input) => {
    const arr = input.slice();
    const aux = arr.slice();
    const steps = [];
    mergeSort(arr, aux, 0, arr.length - 1, steps);
    return steps;
};

const mergeSort = (arr, aux, lo, hi, steps) => {
    if (lo >= hi) return;
    const mid = Math.floor((lo + hi) / 2);
    mergeSort(arr, aux, lo, mid, steps);
    mergeSort(arr, aux, mid + 1, hi, steps);
    merge(arr, aux, lo, mid, hi, steps);
};

const merge = (arr, aux, lo, mid, hi, steps) => {
    for (let k = lo; k <= hi; k++) aux[k] = arr[k];

    let i = lo;
    let j = mid + 1;
    for (let k = lo; k <= hi; k++) {
        let value;
        if (i > mid) {
            value = aux[j++];
        } else if (j > hi) {
            value = aux[i++];
        } else {
            steps.push({ type: 'compare', indices: [i, j] });
            value = aux[i] <= aux[j] ? aux[i++] : aux[j++];
        }
        arr[k] = value;
        steps.push({ type: 'set', index: k, value });
    }
};

export { getMergeSortSteps };
