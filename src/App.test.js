import { act, fireEvent, render, screen } from '@testing-library/react';
import App from './App';

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

const barHeights = () => screen.getAllByTestId('bar').map((bar) => parseFloat(bar.style.height));

test('renders controls and the default array', () => {
    render(<App />);
    expect(screen.getByRole('button', { name: 'Merge Sort' })).toBeInTheDocument();
    expect(screen.getByLabelText(/array size/i)).toHaveValue('30');
    expect(screen.getAllByTestId('bar')).toHaveLength(30);
});

test('changing the size slider regenerates the array', () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText(/array size/i), { target: { value: '12' } });
    expect(screen.getAllByTestId('bar')).toHaveLength(12);
});

test('controls are disabled while sorting and the array ends up sorted', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Merge Sort' }));

    expect(screen.getByRole('button', { name: 'Bubble Sort' })).toBeDisabled();
    expect(screen.getByLabelText(/array size/i)).toBeDisabled();

    act(() => { jest.runAllTimers(); });

    const heights = barHeights();
    expect(heights).toEqual([...heights].sort((a, b) => a - b));
    expect(screen.getByRole('button', { name: 'Bubble Sort' })).toBeEnabled();
});

test('stop cancels the running sort', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Bubble Sort' }));
    fireEvent.click(screen.getByRole('button', { name: 'Stop' }));
    expect(screen.getByRole('button', { name: 'Bubble Sort' })).toBeEnabled();
    expect(jest.getTimerCount()).toBe(0);
});
