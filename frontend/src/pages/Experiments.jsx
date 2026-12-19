import { useEffect, useState } from "react";

import {
  FlaskConical,
  Play,
  RefreshCw,
  Clock,
  Target,
  Eye
} from "lucide-react";

import api from "../services/api";

import {
  getExperiments,
  runExperiment,
  getExperimentDetails
} from "../services/experimentService";


const strategies = [
  { value: "cosine_similarity", label: "Dense Retrieval" },
  { value: "bm25", label: "BM25 Sparse Retrieval" },
  { value: "hybrid", label: "Hybrid Retrieval" },
  { value: "hybrid_rerank", label: "Hybrid + Reranking" }
];


const metricLabels = {
  exact_match: "Exact Match",
  f1_score: "F1 Score",
  semantic_similarity: "Semantic Similarity",
  answer_containment: "Answer Containment",
  numeric_match: "Numeric Match",
  precision_at_k: "Precision@K",
  recall_at_k: "Recall@K",
  mrr: "MRR"
};


function Experiments() {

  const [datasets, setDatasets] = useState([]);
  const [experiments, setExperiments] = useState([]);

  const [result, setResult] = useState(null);

  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    dataset_id: "",
    retrieval_strategy: "cosine_similarity",
    chunk_size: 500,
    chunk_overlap: 100,
    top_k: 3
  });


  // Load datasets and experiment history

  const loadData = async () => {

    setLoading(true);
    setError("");

    try {

      const [datasetResponse, experimentResponse] =
        await Promise.all([
          api.get("/api/datasets"),
          getExperiments()
        ]);

      setDatasets(datasetResponse.data);
      setExperiments(experimentResponse);

    } catch {

      setError("Failed to load datasets or experiments.");

    } finally {

      setLoading(false);

    }
  };


useEffect(() => {

  let active = true;

  async function initializeData() {

    try {

      const [datasetResponse, experimentResponse] =
        await Promise.all([
          api.get("/api/datasets"),
          getExperiments()
        ]);

      if (active) {

        setDatasets(datasetResponse.data);
        setExperiments(experimentResponse);

      }

    } catch {

      if (active) {
        setError("Failed to load datasets or experiments.");
      }

    } finally {

      if (active) {
        setLoading(false);
      }

    }

  }

  initializeData();

  return () => {
    active = false;
  };

}, []);


  // Update form values

  const handleChange = (event) => {

    const { name, value } = event.target;

    setForm(previous => ({
      ...previous,
      [name]: value
    }));

  };


  // Execute experiment

  const handleRunExperiment = async (event) => {

    event.preventDefault();

    setError("");
    setSuccess("");
    setResult(null);

    if (!form.dataset_id) {

      setError("Please select a dataset.");
      return;

    }

    if (
      Number(form.chunk_overlap) >=
      Number(form.chunk_size)
    ) {

      setError(
        "Chunk overlap must be smaller than chunk size."
      );

      return;

    }

    setRunning(true);

    try {

      const payload = {
        dataset_id: Number(form.dataset_id),
        retrieval_strategy: form.retrieval_strategy,
        chunk_size: Number(form.chunk_size),
        chunk_overlap: Number(form.chunk_overlap),
        top_k: Number(form.top_k)
      };

      const response = await runExperiment(payload);

      setResult(response);

      setSuccess(
        `Experiment #${response.experiment_id} completed successfully.`
      );

      await loadData();

    } catch (err) {

      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Experiment failed or timed out. Check the backend and experiment history."
      );

    } finally {

      setRunning(false);

    }
  };


  // View previous experiment

  const handleViewExperiment = async (id) => {

    setError("");
    setSuccess("");

    try {

      const response = await getExperimentDetails(id);

      setResult(response);

    } catch {

      setError("Failed to load experiment details.");

    }
  };


  const inputStyle =
    "w-full rounded-lg border border-slate-700 " +
    "bg-slate-950 px-4 py-3 text-white " +
    "outline-none focus:border-indigo-500";


  return (

    <div className="space-y-8">

      {/* Page Header */}

      <div className="flex items-center justify-between">

        <div>

          <h1 className="text-3xl font-bold text-white">
            Experiments
          </h1>

          <p className="mt-2 text-slate-400">
            Configure and execute RAG evaluation experiments.
          </p>

        </div>

        <button
          onClick={loadData}
          disabled={loading || running}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-white hover:bg-indigo-500 disabled:opacity-50"
        >

          <RefreshCw size={18} />

          Refresh

        </button>

      </div>


      {/* Messages */}

      {error && (

        <div className="rounded-lg border border-red-800 bg-red-950/40 p-4 text-red-400">

          {error}

        </div>

      )}


      {success && (

        <div className="rounded-lg border border-green-800 bg-green-950/40 p-4 text-green-400">

          {success}

        </div>

      )}


      {/* Experiment Configuration */}

      <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">

        <h2 className="mb-6 flex items-center gap-3 text-xl font-semibold text-white">

          <FlaskConical className="text-indigo-400" />

          Run New Experiment

        </h2>


        <form
          onSubmit={handleRunExperiment}
          className="space-y-6"
        >

          <fieldset
            disabled={running}
            className="space-y-6"
          >

            {/* Dataset */}

            <div>

              <label className="mb-2 block text-slate-300">
                Evaluation Dataset
              </label>

              <select
                name="dataset_id"
                value={form.dataset_id}
                onChange={handleChange}
                className={inputStyle}
                required
              >

                <option value="">
                  Select a dataset
                </option>

                {datasets.map(dataset => (

                  <option
                    key={dataset.id}
                    value={dataset.id}
                  >

                    #{dataset.id} - {dataset.name}

                  </option>

                ))}

              </select>

            </div>


            {/* Retrieval Strategy */}

            <div>

              <label className="mb-2 block text-slate-300">
                Retrieval Strategy
              </label>

              <select
                name="retrieval_strategy"
                value={form.retrieval_strategy}
                onChange={handleChange}
                className={inputStyle}
              >

                {strategies.map(strategy => (

                  <option
                    key={strategy.value}
                    value={strategy.value}
                  >

                    {strategy.label}

                  </option>

                ))}

              </select>

            </div>


            {/* Chunking Configuration */}

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">

              <div>

                <label className="mb-2 block text-slate-300">
                  Chunk Size
                </label>

                <input
                  type="number"
                  name="chunk_size"
                  min="100"
                  max="2000"
                  value={form.chunk_size}
                  onChange={handleChange}
                  className={inputStyle}
                  required
                />

              </div>


              <div>

                <label className="mb-2 block text-slate-300">
                  Chunk Overlap
                </label>

                <input
                  type="number"
                  name="chunk_overlap"
                  min="0"
                  value={form.chunk_overlap}
                  onChange={handleChange}
                  className={inputStyle}
                  required
                />

              </div>


              <div>

                <label className="mb-2 block text-slate-300">
                  Top K
                </label>

                <input
                  type="number"
                  name="top_k"
                  min="1"
                  max="20"
                  value={form.top_k}
                  onChange={handleChange}
                  className={inputStyle}
                  required
                />

              </div>

            </div>

          </fieldset>


          <div className="flex justify-end">

            <button
              type="submit"
              disabled={running || !form.dataset_id}
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 text-white hover:bg-indigo-500 disabled:opacity-50"
            >

              {running ? (

                <RefreshCw
                  size={18}
                  className="animate-spin"
                />

              ) : (

                <Play size={18} />

              )}

              {running
                ? "Running Experiment..."
                : "Run Experiment"}

            </button>

          </div>

        </form>

      </div>


      {/* Running Indicator */}

      {running && (

        <div className="rounded-xl border border-indigo-800 bg-indigo-950/30 p-6 text-center">

          <RefreshCw className="mx-auto mb-4 animate-spin text-indigo-400" />

          <h3 className="text-lg font-semibold text-white">
            Experiment in Progress
          </h3>

          <p className="mt-2 text-slate-400">
            Retrieving chunks, generating answers and calculating evaluation metrics.
          </p>

        </div>

      )}


      {/* Experiment Results */}

      {result && (

        <div className="space-y-6">

          <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">

            <h2 className="mb-4 text-xl font-semibold text-white">

              Experiment #{result.experiment_id} Results

            </h2>

            <div className="flex flex-wrap gap-3 text-sm">

              <span className="rounded-full bg-indigo-500/10 px-3 py-1 text-indigo-400">

                {result.retrieval_strategy}

              </span>

              <span className="rounded-full bg-slate-800 px-3 py-1 text-slate-300">

                Questions: {result.total_questions}

              </span>

              <span className="rounded-full bg-slate-800 px-3 py-1 text-slate-300">

                Evaluation: {result.evaluation_version ?? "v1"}

              </span>

            </div>

          </div>


          {/* Evaluation Metrics */}

          <div>

            <h2 className="mb-4 flex items-center gap-2 text-xl font-semibold text-white">

              <Target className="text-indigo-400" />

              Evaluation Metrics

            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

              {Object.entries(metricLabels).map(
                ([key, label]) => {

                  const value =
                    result.average_metrics?.[key];

                  return (

                    <div
                      key={key}
                      className="rounded-xl border border-slate-800 bg-slate-900 p-5"
                    >

                      <p className="text-sm text-slate-400">
                        {label}
                      </p>

                      <h3 className="mt-3 text-2xl font-bold text-white">

                        {value == null
                          ? "N/A"
                          : Number(value).toFixed(4)}

                      </h3>

                    </div>

                  );

                }
              )}

            </div>

          </div>


          {/* Latency Metrics */}

          <div>

            <h2 className="mb-4 flex items-center gap-2 text-xl font-semibold text-white">

              <Clock className="text-indigo-400" />

              Average Latency

            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

              {[
                [
                  "Retrieval",
                  result.average_retrieval_latency_ms
                ],
                [
                  "Generation",
                  result.average_generation_latency_ms
                ],
                [
                  "Evaluation",
                  result.average_evaluation_latency_ms
                ],
                [
                  "Total Pipeline",
                  result.average_pipeline_latency_ms
                ]
              ].map(([label, value]) => (

                <div
                  key={label}
                  className="rounded-xl border border-slate-800 bg-slate-900 p-5"
                >

                  <p className="text-slate-400">
                    {label}
                  </p>

                  <h3 className="mt-3 text-xl font-bold text-white">

                    {value == null
                      ? "N/A"
                      : `${(value / 1000).toFixed(3)}s`}

                  </h3>

                </div>

              ))}

            </div>

          </div>

        </div>

      )}


      {/* Experiment History */}

      <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">

        <h2 className="mb-6 text-xl font-semibold text-white">

          Experiment History

        </h2>


        {loading ? (

          <p className="text-slate-400">
            Loading experiments...
          </p>

        ) : experiments.length === 0 ? (

          <p className="text-slate-400">
            No experiments found.
          </p>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full text-left text-sm">

              <thead className="border-b border-slate-700 text-slate-400">

                <tr>

                  <th className="p-4">ID</th>
                  <th className="p-4">Dataset</th>
                  <th className="p-4">Strategy</th>
                  <th className="p-4">Chunk Size</th>
                  <th className="p-4">Overlap</th>
                  <th className="p-4">Top K</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Action</th>

                </tr>

              </thead>


              <tbody>

                {experiments.map(experiment => (

                  <tr
                    key={experiment.id}
                    className="border-b border-slate-800 text-slate-300 hover:bg-slate-800/40"
                  >

                    <td className="p-4">
                      #{experiment.id}
                    </td>

                    <td className="p-4">
                      Dataset {experiment.dataset_id}
                    </td>

                    <td className="p-4">
                      {experiment.retrieval_strategy}
                    </td>

                    <td className="p-4">
                      {experiment.chunk_size}
                    </td>

                    <td className="p-4">
                      {experiment.chunk_overlap}
                    </td>

                    <td className="p-4">
                      {experiment.top_k}
                    </td>

                    <td className="p-4">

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

                    <td className="p-4">

                      <button
                        onClick={() =>
                          handleViewExperiment(experiment.id)
                        }
                        disabled={
                          running ||
                          experiment.status !== "completed"
                        }
                        className="flex items-center gap-2 rounded-lg bg-indigo-600/20 px-3 py-2 text-indigo-400 hover:bg-indigo-600/30 disabled:opacity-40"
                      >

                        <Eye size={16} />

                        View

                      </button>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </div>

    </div>

  );

}

export default Experiments;