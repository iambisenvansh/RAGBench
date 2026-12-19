import {
  Layers,
  Target,
  Boxes,
  BrainCircuit
} from "lucide-react";

const stats = [
  {
    title: "Retrieval Strategies",
    value: "4",
    description: "Dense, BM25, Hybrid, Reranking",
    icon: Layers
  },
  {
    title: "Evaluation Metrics",
    value: "8",
    description: "Answer and retrieval evaluation",
    icon: Target
  },
  {
    title: "Chunking Strategy",
    value: "Fixed Size",
    description: "Configurable size and overlap",
    icon: Boxes
  },
  {
    title: "LLM Model",
    value: "Llama 3.2",
    description: "Local Ollama model",
    icon: BrainCircuit
  }
];

function Overview() {
  return (
    <div className="space-y-8">

      {/* Page Heading */}

      <div>

        <h1 className="text-3xl font-bold text-white">
          Dashboard Overview
        </h1>

        <p className="text-slate-400 mt-2">
          Monitor and evaluate your RAG pipelines.
        </p>

      </div>

      {/* Statistics Cards */}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">

        {stats.map((item) => {

          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="bg-slate-900 border border-slate-800 rounded-xl p-6 hover:border-indigo-500 transition-colors"
            >

              <div className="flex items-center justify-between">

                <p className="text-sm text-slate-400">
                  {item.title}
                </p>

                <Icon
                  size={24}
                  className="text-indigo-400"
                />

              </div>

              <h2 className="text-2xl font-bold text-white mt-4">
                {item.value}
              </h2>

              <p className="text-xs text-slate-500 mt-2">
                {item.description}
              </p>

            </div>
          );

        })}

      </div>

      {/* Welcome Section */}

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-8">

        <h2 className="text-2xl font-semibold text-white">
          Welcome to RAGBench
        </h2>

        <p className="text-slate-400 mt-3 leading-relaxed">
          RAGBench is a Retrieval-Augmented Generation
          evaluation and benchmarking platform. Upload
          documents, create evaluation datasets, test
          retrieval strategies and compare experiment
          performance.
        </p>

      </div>

    </div>
  );
}

export default Overview;