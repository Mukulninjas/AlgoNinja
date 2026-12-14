import React, { useEffect, useRef, useState } from 'react';
import { getBubbleSortSteps } from '../algorithms/bubbleSort';
import { getMergeSortSteps } from '../algorithms/mergeSort';
import { getSelectionSortSteps } from '../algorithms/selectionSort';
import { applyStep, COLORS } from '../algorithms/applyStep';

const MIN_SIZE = 5;
const MAX_SIZE = 100;
const DEFAULT_SIZE = 30;
const MIN_SPEED = 1;
const MAX_SPEED = 10;
const DEFAULT_SPEED = 5;

const ALGORITHMS = [
    { name: 'Merge Sort', getSteps: getMergeSortSteps },
    { name: 'Bubble Sort', getSteps: getBubbleSortSteps },
    { name: 'Selection Sort', getSteps: getSelectionSortSteps },
];

// Higher speed => shorter delay. 1 -> 200ms per step, 10 -> ~1ms per step.
const delayFor = (speed) => Math.round(200 * Math.pow(0.55, speed - 1));

const randomValues = (size) =>
    Array.from({ length: size }, () => Math.floor(Math.random() * 96) + 5);

const toBars = (values, color = COLORS.default) =>
    values.map((value) => ({ value, color }));

const MainContainer = () => {
    const [speed, setSpeed] = useState(DEFAULT_SPEED);
    const [size, setSize] = useState(DEFAULT_SIZE);
    const [bars, setBars] = useState(() => toBars(randomValues(DEFAULT_SIZE)));
    const [isSorting, setIsSorting] = useState(false);

    const timerRef = useRef(null);
    const speedRef = useRef(speed);

    // Speed can be changed mid-animation; the running loop reads it from the ref.
    useEffect(() => { speedRef.current = speed; }, [speed]);

    // Cancel any pending animation frame on unmount.
    useEffect(() => () => clearTimeout(timerRef.current), []);

    const stopSorting = () => {
        clearTimeout(timerRef.current);
        timerRef.current = null;
        setIsSorting(false);
    };

    const newArray = (newSize = size) => {
        stopSorting();
        setBars(toBars(randomValues(newSize)));
    };

    const handleSizeChange = (e) => {
        const newSize = Number(e.target.value);
        setSize(newSize);
        newArray(newSize);
    };

    const runSort = (getSteps) => {
        if (isSorting) return;
        const values = bars.map((bar) => bar.value);
        const sorted = new Array(values.length).fill(false);
        const steps = getSteps(values);
        let stepIdx = 0;

        setIsSorting(true);
        setBars(toBars(values));

        const tick = () => {
            if (stepIdx >= steps.length) {
                setBars(toBars(values, COLORS.sorted));
                timerRef.current = null;
                setIsSorting(false);
                return;
            }
            const highlight = applyStep(values, sorted, steps[stepIdx++]);
            setBars(values.map((value, k) => ({
                value,
                color: highlight[k] ?? (sorted[k] ? COLORS.sorted : COLORS.default),
            })));
            timerRef.current = setTimeout(tick, delayFor(speedRef.current));
        };

        timerRef.current = setTimeout(tick, delayFor(speedRef.current));
    };

    return (
        <div>
            <div className='Nav-Container'>
                <div className='Size-Speed'>
                    <div className='MainSliderContainer'>
                        <label htmlFor='speedRange'>Sorting Speed</label>
                        <div className="slidecontainer">
                            <input
                                type="range"
                                id="speedRange"
                                className="slider"
                                min={MIN_SPEED}
                                max={MAX_SPEED}
                                value={speed}
                                onChange={(e) => setSpeed(Number(e.target.value))}
                            />
                        </div>
                    </div>
                    <div className='MainSliderContainer'>
                        <label htmlFor='sizeRange'>Array Size ({size})</label>
                        <div className="slidecontainer">
                            <input
                                type="range"
                                id="sizeRange"
                                className="slider"
                                min={MIN_SIZE}
                                max={MAX_SIZE}
                                value={size}
                                disabled={isSorting}
                                onChange={handleSizeChange}
                            />
                        </div>
                    </div>
                </div>
                <div className='Btn-Container'>
                    <button onClick={() => newArray()}>New Array</button>
                    {ALGORITHMS.map(({ name, getSteps }) => (
                        <button key={name} disabled={isSorting} onClick={() => runSort(getSteps)}>
                            {name}
                        </button>
                    ))}
                    {isSorting && <button onClick={stopSorting}>Stop</button>}
                </div>
            </div>
            <div className='Array-Container'>
                <div className='Array-Box'>
                    {bars.map((bar, idx) => (
                        <div
                            key={idx}
                            className='arrStick'
                            data-testid='bar'
                            style={{ height: `${(79 / 100) * bar.value}vh`, backgroundColor: bar.color }}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};

export default MainContainer;
