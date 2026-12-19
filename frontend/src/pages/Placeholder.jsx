import { Construction } from "lucide-react";

function Placeholder({ title, description }) {
  return (
    <div className="space-y-6">

      <div>

        <h1 className="text-3xl font-bold text-white">
          {title}
        </h1>

        <p className="text-slate-400 mt-2">
          {description}
        </p>

      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-16 text-center">

        <Construction
          size={48}
          className="mx-auto text-indigo-400 mb-4"
        />

        <h2 className="text-xl font-semibold text-white">
          Coming Soon
        </h2>

        <p className="text-slate-400 mt-2">
          This module will be implemented in the upcoming steps.
        </p>

      </div>

    </div>
  );
}

export default Placeholder;