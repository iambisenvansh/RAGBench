import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import DashboardLayout from "./layouts/DashboardLayout";
import Overview from "./pages/Overview";
import Placeholder from "./pages/Placeholder";
import Documents from "./pages/Documents";
import Datasets from "./pages/Datasets";
import Playground from "./pages/Playground";
import Experiments from "./pages/Experiments";
import Compare from "./pages/Compare";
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
            element={<Documents />}
          />

          <Route
            path="datasets"
            element={<Datasets />}
          />

          <Route
            path="playground"
            element={<Playground />}
          />

          <Route
  path="experiments"
  element={<Experiments />}
/>

          <Route
  path="compare"
  element={<Compare />}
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