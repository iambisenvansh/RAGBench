import {
  Layers,
  LayoutDashboard,
  FileText,
  Database,
  MessageSquare,
  FlaskConical,
  ChartBar,
  ChartNoAxesCombined,
  Settings
} from "lucide-react";

import { NavLink } from "react-router-dom";


const navigation = [
  {
    name: "Overview",
    path: "/",
    icon: LayoutDashboard
  },
  {
    name: "Documents",
    path: "/documents",
    icon: FileText
  },
  {
    name: "Datasets",
    path: "/datasets",
    icon: Database
  },
  {
    name: "Playground",
    path: "/playground",
    icon: MessageSquare
  },
  {
    name: "Experiments",
    path: "/experiments",
    icon: FlaskConical
  },
  {
    name: "Compare",
    path: "/compare",
    icon: ChartBar
  },
  {
    name: "Analytics",
    path: "/analytics",
    icon: ChartNoAxesCombined
  },
  {
    name: "Settings",
    path: "/settings",
    icon: Settings
  }
];

function Sidebar() {
  return (
    <aside className="w-64 min-h-screen bg-slate-900 border-r border-slate-800 flex flex-col shrink-0">

      {/* Logo */}

      <div className="p-6 flex items-center gap-3">

        <Layers size={32} className="text-indigo-500" />

        <div>
          <h1 className="text-xl font-bold text-white">
            RAGBench
          </h1>

          <p className="text-xs text-slate-400">
            Evaluation Platform
          </p>
        </div>

      </div>

      {/* Navigation */}

      <nav className="flex-1 px-4 py-6 space-y-2">

        <p className="text-xs text-slate-500 uppercase tracking-wider mb-4 px-3">
          Workspace
        </p>

        {navigation.map((item) => {

          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive
                    ? "bg-indigo-600 text-white"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`
              }
            >

              <Icon size={20} />

              <span>{item.name}</span>

            </NavLink>
          );

        })}

      </nav>

      {/* Footer */}

      <div className="p-6 border-t border-slate-800">

        <p className="text-sm text-slate-400">
          RAGBench v1.0
        </p>

        <p className="text-xs text-slate-500 mt-1">
          AI Benchmarking Platform
        </p>

      </div>

    </aside>
  );
}

export default Sidebar;