import { Outlet } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Header from "../components/Header";

function DashboardLayout() {
  return (
    <div className="flex min-h-screen bg-slate-950">

      {/* Sidebar */}

      <Sidebar />

      {/* Main Content */}

      <div className="flex-1 min-w-0 flex flex-col">

        <Header />

        <main className="flex-1 p-8">

          <Outlet />

        </main>

      </div>

    </div>
  );
}

export default DashboardLayout;