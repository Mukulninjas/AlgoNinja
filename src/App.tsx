import { createHashRouter, RouterProvider, type RouteObject } from 'react-router-dom';
import { Layout } from './components/Layout';
import { AlgorithmPage } from './pages/AlgorithmPage';
import { Catalog } from './pages/Catalog';
import { Home } from './pages/Home';
import { NotFound } from './pages/NotFound';

export const routes: RouteObject[] = [
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/algorithms', element: <Catalog /> },
      { path: '/algorithms/:category/:slug', element: <AlgorithmPage /> },
      { path: '*', element: <NotFound /> },
    ],
  },
];

// Hash URLs (/#/algorithms/...) work on GitHub Pages without server rewrites.
const router = createHashRouter(routes);

export default function App() {
  return <RouterProvider router={router} />;
}
