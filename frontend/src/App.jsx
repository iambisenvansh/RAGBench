import { lazy, Suspense } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import DashboardLayout from "./layouts/DashboardLayout";

import PageLoader from "./components/PageLoader";


// Lazy-loaded pages

const Overview = lazy(() =>
  import("./pages/Overview")
);

const Documents = lazy(() =>
  import("./pages/Documents")
);

const Datasets = lazy(() =>
  import("./pages/Datasets")
);

const Playground = lazy(() =>
  import("./pages/Playground")
);

const Experiments = lazy(() =>
  import("./pages/Experiments")
);

const Compare = lazy(() =>
  import("./pages/Compare")
);

const Analytics = lazy(() =>
  import("./pages/Analytics")
);

const Placeholder = lazy(() =>
  import("./pages/Placeholder")
);


function App() {

  return (

    <BrowserRouter>

      <Routes>

        <Route path="/" element={<DashboardLayout />}>

          <Route
            index
            element={
              <Suspense fallback={<PageLoader />}>
                <Overview />
              </Suspense>
            }
          />

          <Route
            path="documents"
            element={
              <Suspense fallback={<PageLoader />}>
                <Documents />
              </Suspense>
            }
          />

          <Route
            path="datasets"
            element={
              <Suspense fallback={<PageLoader />}>
                <Datasets />
              </Suspense>
            }
          />

          <Route
            path="playground"
            element={
              <Suspense fallback={<PageLoader />}>
                <Playground />
              </Suspense>
            }
          />

          <Route
            path="experiments"
            element={
              <Suspense fallback={<PageLoader />}>
                <Experiments />
              </Suspense>
            }
          />

          <Route
            path="compare"
            element={
              <Suspense fallback={<PageLoader />}>
                <Compare />
              </Suspense>
            }
          />

          <Route
            path="analytics"
            element={
              <Suspense fallback={<PageLoader />}>
                <Analytics />
              </Suspense>
            }
          />

          <Route
            path="settings"
            element={
              <Suspense fallback={<PageLoader />}>
                <Placeholder
                  title="Settings"
                  description="Manage your RAGBench configuration."
                />
              </Suspense>
            }
          />

          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />

        </Route>

      </Routes>

    </BrowserRouter>

  );

}

export default App;