export const COLORS = {
    default: '#000a',
    compare: 'green',
    swap: 'red',
    sorted: 'green',
};

// Applies one animation step to `values` and `sorted` (both mutated in place)
// and returns a map of index -> highlight colour for this frame.
export const applyStep = (values, sorted, step) => {
    const highlight = {};
    switch (step.type) {
        case 'compare':
            step.indices.forEach((k) => { highlight[k] = COLORS.compare; });
            break;
        case 'select':
            step.indices.forEach((k) => { highlight[k] = COLORS.swap; });
            break;
        case 'swap': {
            const [a, b] = step.indices;
            [values[a], values[b]] = [values[b], values[a]];
            highlight[a] = COLORS.swap;
            highlight[b] = COLORS.swap;
            break;
        }
        case 'set':
            values[step.index] = step.value;
            highlight[step.index] = COLORS.swap;
            break;
        case 'sorted':
            step.indices.forEach((k) => { sorted[k] = true; });
            break;
        default:
            throw new Error(`Unknown step type: ${step.type}`);
    }
    return highlight;
};
