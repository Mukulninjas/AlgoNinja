# AlgoNinja

Learn algorithms by watching them run. AlgoNinja turns the algorithms behind DSA interviews into step-by-step animations you can play, pause, scrub and step through, with a plain-language caption for every step.

**Live now:** Sorting (bubble, selection, insertion, merge, quick, heap) and Searching (linear, binary).
**Coming next:** Pathfinding on grids, Graphs, Dynamic Programming, Greedy, then a C++ code panel that highlights each line in sync with the animation.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run test       # Vitest in watch mode (npm run test:run for a single run)
npm run build      # type-check + production build into dist/
npm run deploy     # build and publish dist/ to the gh-pages branch
```

Routes use the URL hash (`/#/algorithms/sorting/merge-sort`), so the build works on GitHub Pages under any repository name.

## Project layout

```
src/
  engine/        step types, ArrayTracer (records steps), lineMap (C++ line anchors), usePlayer (playback)
  visualizers/   ArrayBars, Legend   (grid, graph, DP table and tree visualizers come next)
  components/    layout, controls, input panel, cards
  pages/         Home, Catalog, AlgorithmPage, NotFound
  algorithms/
    categories.ts            topics, in learning-path order
    registry.ts              finds every algorithm folder automatically
    sorting/<slug>/index.ts  one folder per algorithm
    searching/<slug>/index.ts
  styles/        tokens.css (colours, type), then base, layout, viz and page styles
```

## Adding an algorithm

Create `src/algorithms/<category>/<slug>/index.ts` that default-exports an algorithm object (copy `sorting/bubble-sort` as a template). It contains:

- **Metadata:** name, difficulty, summary, complexity and tags.
- **`code.cpp`:** the C++ implementation shown to learners.
- **Line anchors:** `lineMap(code, { compare: 'if (a[j] > a[j + 1])', ... })` turns code snippets into line numbers, so every step points at the C++ line it represents. A typo in an anchor fails the tests.
- **`run(input)`:** performs the algorithm through an `ArrayTracer`, calling `compare`, `swap`, `write` and `note` with a caption and line for each step.

The registry, home page and catalog pick the new folder up automatically. The shared test suite then checks it: steps reference real lines, counters never decrease, and the output is correct.

## Design

The look follows an "engineering datasheet" direction: Space Grotesk and Inter, a cobalt `#1240e0` title strip, pale blue panels, and a deep navy dark mode. Bar-state colours (compare, swap, sorted, pivot) were checked with a colour-blindness palette validator in both themes. Every state also has a labelled legend entry, and pointer labels sit under the bars, so colour is never the only cue.
