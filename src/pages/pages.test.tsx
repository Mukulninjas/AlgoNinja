import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { routes } from '../App';
import { parseValues } from '../components/InputPanel';

const renderAt = (path: string) => render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />);

const barValues = () => screen.getAllByTestId('bar').map((b) => Number(b.dataset.value));

beforeEach(() => {
  vi.useFakeTimers();
  // jsdom has no matchMedia; report "reduced motion" so the home demo stays still.
  window.matchMedia = vi.fn().mockImplementation((q: string) => ({ matches: q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {} }));
});
afterEach(() => vi.useRealTimers());

describe('home page', () => {
  test('shows every topic, live algorithms and planned ones', () => {
    renderAt('/');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('See every step');
    for (const name of ['Sorting', 'Searching', 'Pathfinding', 'Graphs', 'Dynamic Programming', 'Greedy']) {
      expect(screen.getAllByRole('heading', { name }).length).toBeGreaterThan(0);
    }
    expect(screen.getByRole('link', { name: 'Merge Sort' })).toHaveAttribute('href', '/algorithms/sorting/merge-sort');
    expect(screen.getAllByText('Coming soon').length).toBe(4);
  });
});

describe('catalog', () => {
  test('filters by search text', () => {
    renderAt('/algorithms');
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'binary' } });
    expect(screen.getByRole('heading', { name: 'Binary Search' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Bubble Sort' })).not.toBeInTheDocument();
  });

  test('filters by topic from the URL and shows planned items', () => {
    renderAt('/algorithms?category=graphs');
    expect(screen.getByRole('button', { name: 'Graphs' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/Coming soon/)).toBeInTheDocument();
  });

  test('offers to clear filters when nothing matches', () => {
    renderAt('/algorithms');
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'zzz' } });
    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(screen.getByRole('heading', { name: 'Bubble Sort' })).toBeInTheDocument();
  });
});

describe('algorithm page', () => {
  test('plays a sort to the end', () => {
    renderAt('/algorithms/sorting/merge-sort');
    expect(screen.getByRole('heading', { level: 1, name: 'Merge Sort' })).toBeInTheDocument();
    expect(screen.getAllByTestId('bar')).toHaveLength(24);

    fireEvent.click(screen.getByRole('button', { name: 'Play' }));
    for (let i = 0; i < 400; i++) act(() => vi.advanceTimersByTime(1000));

    const values = barValues();
    expect(values).toEqual(values.slice().sort((a, b) => a - b));
    expect(screen.getByText('Done: the array is sorted.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Replay' })).toBeInTheDocument();
  });

  test('keyboard arrows step forward and back', () => {
    renderAt('/algorithms/sorting/bubble-sort');
    const stepText = () => screen.getByText(/^Step \d+ of \d+$/).textContent;
    expect(stepText()).toMatch(/^Step 1 of/);
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(stepText()).toMatch(/^Step 3 of/);
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(stepText()).toMatch(/^Step 2 of/);
  });

  test('custom input replaces the array', () => {
    renderAt('/algorithms/sorting/insertion-sort');
    fireEvent.change(screen.getByLabelText('Your own numbers'), { target: { value: '5, 3 9,1' } });
    fireEvent.click(screen.getByRole('button', { name: 'Visualize' }));
    expect(barValues()).toEqual([5, 3, 9, 1]);
  });

  test('invalid custom input shows an error', () => {
    renderAt('/algorithms/sorting/insertion-sort');
    fireEvent.change(screen.getByLabelText('Your own numbers'), { target: { value: '5, x' } });
    fireEvent.click(screen.getByRole('button', { name: 'Visualize' }));
    expect(screen.getByRole('alert')).toHaveTextContent('"x" is not a whole number');
  });

  test('binary search sorts custom input and needs a target', () => {
    renderAt('/algorithms/searching/binary-search');
    fireEvent.change(screen.getByLabelText('Your own numbers'), { target: { value: '30 10 20' } });
    fireEvent.click(screen.getByRole('button', { name: 'Visualize' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a whole number to search for.');
    fireEvent.change(screen.getByLabelText('Target'), { target: { value: '20' } });
    fireEvent.click(screen.getByRole('button', { name: 'Visualize' }));
    expect(barValues()).toEqual([10, 20, 30]);
    expect(within(screen.getByText(/Searching for/)).getByText('20')).toBeInTheDocument();
  });

  test('unknown algorithm shows not found', () => {
    renderAt('/algorithms/sorting/bogo-sort');
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  });
});

test('parseValues validates input', () => {
  expect(parseValues('1, 2 3')).toEqual([1, 2, 3]);
  expect(parseValues('1')).toMatch(/at least/);
  expect(parseValues('1, 1000')).toMatch(/"1000"/);
  expect(parseValues('1, 2.5')).toMatch(/"2.5"/);
});
