import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import DashboardLayout from "./layouts/DashboardLayout";
import Overview from "./pages/Overview";
import Placeholder from "./pages/Placeholder";

function App() {
  return (
    <BrowserRouter>

      <Routes>

        <Route path="/" element={<DashboardLayout />}>

          <Route
            index
            element={<Overview />}
          />

          <Route
            path="documents"
            element={
              <Placeholder
                title="Documents"
                description="Upload and manage your PDF documents."
              />
            }
          />

          <Route
            path="datasets"
            element={
              <Placeholder
                title="Datasets"
                description="Create and manage evaluation datasets."
              />
            }
          />

          <Route
            path="playground"
            element={
              <Placeholder
                title="RAG Playground"
                description="Ask questions and test retrieval strategies."
              />
            }
          />

          <Route
            path="experiments"
            element={
              <Placeholder
                title="Experiments"
                description="Run and monitor RAG evaluation experiments."
              />
            }
          />

          <Route
            path="compare"
            element={
              <Placeholder
                title="Compare Experiments"
                description="Compare retrieval strategies and evaluation metrics."
              />
            }
          />

          <Route
            path="settings"
            element={
              <Placeholder
                title="Settings"
                description="Manage your RAGBench configuration."
              />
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