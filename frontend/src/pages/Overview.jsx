import { useEffect, useState } from "react";

import {
  FlaskConical,
  CheckCircle2,
  Layers,
  Target,
  RefreshCw,
} from "lucide-react";

import { getExperiments } from "../services/experimentService";

function Overview() {
  const [experiments, setExperiments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchExperiments() {
    try {
      setLoading(true);
      setError("");

      const data = await getExperiments();

      setExperiments(data);
    } catch (err) {
      setError(
        "Unable to fetch experiments. Check your backend server."
      );

      console.error(err);
    } finally {
      setLoading(false);
    }
  }

useEffect(() => {

  let active = true;

  async function initializeExperiments() {

    try {

      const data = await getExperiments();

      if (active) {
        setExperiments(data);
      }

    } catch (err) {

      if (active) {

        setError(
          "Unable to fetch experiments. Check your backend server."
        );

        console.error(err);

      }

    } finally {

      if (active) {
        setLoading(false);
      }

    }

  }

  initializeExperiments();

  return () => {
    active = false;
  };

}, []);

  const completedExperiments = experiments.filter(
    (experiment) => experiment.status === "completed"
  ).length;

  const recentExperiments = [...experiments]
    .sort((a, b) => b.id - a.id)
    .slice(0, 5);

  const cards = [
    {
      title: "Total Experiments",
      value: loading ? "..." : error ? "—" : experiments.length,
      description: "All benchmarking experiments",
      icon: FlaskConical,
    },
    {
      title: "Completed Experiments",
      value: loading ? "..." : error ? "—" : completedExperiments,
      description: "Successfully completed runs",
      icon: CheckCircle2,
    },
    {
      title: "Retrieval Strategies",
      value: 4,
      description: "Dense, BM25, Hybrid, Reranking",
      icon: Layers,
    },
    {
      title: "Evaluation Metrics",
      value: 8,
      description: "Answer and retrieval evaluation",
      icon: Target,
    },
  ];

  return (
    <div className="space-y-8">

      {/* Page Header */}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">
            Dashboard Overview
          </h1>

          <p className="mt-2 text-slate-400">
            Monitor and evaluate your RAG pipelines.
          </p>
        </div>

        <button
          onClick={fetchExperiments}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg
          bg-indigo-600 px-4 py-2 text-white
          hover:bg-indigo-500 disabled:opacity-50"
        >
          <RefreshCw
            size={18}
            className={loading ? "animate-spin" : ""}
          />

          Refresh
        </button>
      </div>

      {/* Error Message */}

      {error && (
        <div className="rounded-xl border border-red-800
        bg-red-950/40 p-4 text-red-400">
          {error}
        </div>
      )}

      {/* Statistics Cards */}

      <div className="grid grid-cols-1 gap-6
      md:grid-cols-2 xl:grid-cols-4">

        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="rounded-xl border border-slate-800
              bg-slate-900 p-6"
            >
              <div className="flex items-center justify-between">

                <p className="text-sm text-slate-400">
                  {card.title}
                </p>

                <Icon
                  size={24}
                  className="text-indigo-400"
                />
              </div>

              <h2 className="mt-5 text-3xl font-bold text-white">
                {card.value}
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                {card.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Recent Experiments */}

      <div className="rounded-xl border border-slate-800
      bg-slate-900 p-6">

        <h2 className="text-xl font-semibold text-white">
          Recent Experiments
        </h2>

        <p className="mt-2 text-sm text-slate-400">
          Latest benchmarking experiments from your database.
        </p>

        {loading ? (
          <p className="py-8 text-center text-slate-400">
            Loading experiments...
          </p>
        ) : error ? (
          <p className="py-8 text-center text-slate-400">
            Experiment data is unavailable.
          </p>
        ) : recentExperiments.length === 0 ? (
          <p className="py-8 text-center text-slate-400">
            No experiments found.
          </p>
        ) : (
          <div className="mt-6 overflow-x-auto">

            <table className="w-full text-left text-sm">

              <thead className="border-b border-slate-800
              text-slate-400">

                <tr>
                  <th className="p-3">Experiment ID</th>
                  <th className="p-3">Dataset</th>
                  <th className="p-3">Retrieval Strategy</th>
                  <th className="p-3">Chunk Size</th>
                  <th className="p-3">Top K</th>
                  <th className="p-3">Status</th>
                </tr>

              </thead>

              <tbody>
                {recentExperiments.map((experiment) => (
                  <tr
                    key={experiment.id}
                    className="border-b border-slate-800
                    text-slate-300 hover:bg-slate-800/50"
                  >
                    <td className="p-3">
                      #{experiment.id}
                    </td>

                    <td className="p-3">
                      Dataset {experiment.dataset_id}
                    </td>

                    <td className="p-3">
                      {experiment.retrieval_strategy}
                    </td>

                    <td className="p-3">
                      {experiment.chunk_size}
                    </td>

                    <td className="p-3">
                      {experiment.top_k}
                    </td>

                    <td className="p-3">
                      <span
                        className={`rounded-full px-3 py-1 text-xs ${
                          experiment.status === "completed"
                            ? "bg-green-500/10 text-green-400"
                            : experiment.status === "failed"
                            ? "bg-red-500/10 text-red-400"
                            : "bg-yellow-500/10 text-yellow-400"
                        }`}
                      >
                        {experiment.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}
      </div>

      {/* System Configuration */}

      <div className="rounded-xl border border-slate-800
      bg-slate-900 p-6">

        <h2 className="text-xl font-semibold text-white">
          System Configuration
        </h2>

        <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-3">

          <div>
            <p className="text-sm text-slate-400">
              LLM Model
            </p>

            <p className="mt-2 font-semibold text-white">
              Llama 3.2 — 3B
            </p>
          </div>

          <div>
            <p className="text-sm text-slate-400">
              Vector Database
            </p>

            <p className="mt-2 font-semibold text-white">
              ChromaDB
            </p>
          </div>

          <div>
            <p className="text-sm text-slate-400">
              Evaluation Version
            </p>

            <p className="mt-2 font-semibold text-white">
              V2
            </p>
          </div>

        </div>
      </div>

    </div>
  );
}

export default Overview;