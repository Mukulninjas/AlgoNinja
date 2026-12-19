import type { CategoryId } from '../engine/types';

export interface Category {
  id: CategoryId;
  name: string;
  blurb: string;
  /** Algorithms planned but not built yet, listed as "coming soon". */
  planned: string[];
}

/** In learning-path order. */
export const CATEGORIES: Category[] = [
  {
    id: 'sorting',
    name: 'Sorting',
    blurb: 'Put values in order and see how each method trades comparisons, swaps and memory.',
    planned: [],
  },
  {
    id: 'searching',
    name: 'Searching',
    blurb: 'Find a target fast, from a simple scan to halving a sorted range.',
    planned: [],
  },
  {
    id: 'pathfinding',
    name: 'Pathfinding',
    blurb: 'Find the shortest route across a grid map with walls and weighted cells.',
    planned: ['BFS on a grid', 'DFS on a grid', 'Dijkstra', 'A* search', 'Greedy best-first'],
  },
  {
    id: 'graphs',
    name: 'Graphs',
    blurb: 'Traverse nodes and edges, order dependencies and build spanning trees.',
    planned: ['BFS', 'DFS', 'Topological sort', 'Dijkstra', 'Bellman-Ford', 'Floyd-Warshall', 'Prim', 'Kruskal', 'Cycle detection'],
  },
  {
    id: 'dp',
    name: 'Dynamic Programming',
    blurb: 'Fill a table of subproblems and watch each answer reuse earlier ones.',
    planned: ['Fibonacci', '0/1 knapsack', 'Longest common subsequence', 'Edit distance', 'Coin change', 'Longest increasing subsequence'],
  },
  {
    id: 'greedy',
    name: 'Greedy',
    blurb: 'Make the best local choice at each step and see when that gives the best overall answer.',
    planned: ['Activity selection', 'Fractional knapsack', 'Huffman coding', 'Job sequencing'],
  },
];

export const categoryById = (id: string): Category | undefined => CATEGORIES.find((c) => c.id === id);
