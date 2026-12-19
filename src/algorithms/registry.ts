import type { Algorithm, CategoryId } from '../engine/types';
import { CATEGORIES } from './categories';

// Every src/algorithms/<category>/<slug>/index.ts is picked up automatically.
const modules = import.meta.glob<Algorithm>('./*/*/index.ts', { eager: true, import: 'default' });

const categoryOrder = CATEGORIES.map((c) => c.id);
const difficultyOrder = { Easy: 0, Medium: 1, Hard: 2 } as const;

export const ALGORITHMS: Algorithm[] = Object.entries(modules)
  .map(([path, algo]) => {
    const [, category, slug] = path.split('/');
    if (algo.category !== category || algo.slug !== slug) {
      throw new Error(`${path}: folder must match category "${algo.category}" and slug "${algo.slug}"`);
    }
    return algo;
  })
  .sort(
    (a, b) =>
      categoryOrder.indexOf(a.category) - categoryOrder.indexOf(b.category) ||
      difficultyOrder[a.difficulty] - difficultyOrder[b.difficulty] ||
      a.name.localeCompare(b.name),
  );

export const algorithmsIn = (category: CategoryId): Algorithm[] => ALGORITHMS.filter((a) => a.category === category);

export const findAlgorithm = (category: string, slug: string): Algorithm | undefined =>
  ALGORITHMS.find((a) => a.category === category && a.slug === slug);

export const algorithmPath = (a: Pick<Algorithm, 'category' | 'slug'>): string => `/algorithms/${a.category}/${a.slug}`;
