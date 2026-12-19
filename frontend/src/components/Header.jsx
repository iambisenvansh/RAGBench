import { CircleUserRound } from "lucide-react";

function Header() {
  return (
    <header className="h-16 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-8">

      <div>

        <h2 className="text-lg font-semibold text-white">
          RAG Evaluation Platform
        </h2>

      </div>

      <div className="flex items-center gap-3">

        <CircleUserRound
          size={28}
          className="text-slate-400"
        />

        <span className="text-sm text-slate-300">
          Workspace
        </span>

      </div>

    </header>
  );
}

export default Header;