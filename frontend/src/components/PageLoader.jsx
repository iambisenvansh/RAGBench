import { Loader2 } from "lucide-react";

function PageLoader() {
  return (
    <div
      role="status"
      className="flex min-h-[60vh] flex-col
      items-center justify-center gap-4"
    >
      <Loader2
        size={42}
        className="animate-spin text-indigo-500"
      />

      <h2 className="text-lg font-semibold text-white">
        Loading Page...
      </h2>

      <p className="text-sm text-slate-400">
        Preparing your RAGBench workspace.
      </p>
    </div>
  );
}

export default PageLoader;