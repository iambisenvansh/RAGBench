import { useEffect, useState } from "react";

import {
  BarChart3,
  RefreshCw,
  Clock,
  Trophy
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts";

import {
  getExperiments,
  compareExperiments,
  getExperimentDetails
} from "../services/experimentService";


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


const colors = [
  "#6366f1",
  "#22c55e",
  "#f59e0b",
  "#ec4899",
  "#06b6d4",
  "#a855f7"
];


function Compare() {

  const [experiments, setExperiments] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);

  const [comparison, setComparison] = useState(null);
  const [details, setDetails] = useState([]);

  const [loading, setLoading] = useState(true);
  const [comparing, setComparing] = useState(false);

  const [error, setError] = useState("");


  // Load completed experiments

  const loadExperiments = async () => {

    setLoading(true);
    setError("");

    try {

      const response = await getExperiments();

      setExperiments(
        response.filter(
          experiment => experiment.status === "completed"
        )
      );

    } catch {

      setError("Failed to load experiments.");

    } finally {

      setLoading(false);

    }
  };


  useEffect(() => {

  let active = true;

  async function initializeExperiments() {

    try {

      const response = await getExperiments();

      if (active) {

        setExperiments(
          response.filter(
            experiment => experiment.status === "completed"
          )
        );

      }

    } catch {

      if (active) {
        setError("Failed to load experiments.");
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


  // Select or remove an experiment

  const toggleExperiment = (id) => {

    setSelectedIds(previous =>

      previous.includes(id)

        ? previous.filter(item => item !== id)

        : [...previous, id]

    );

    setComparison(null);
    setDetails([]);

  };


  // Compare selected experiments

  const handleCompare = async () => {

    setError("");

    if (selectedIds.length < 2) {

      setError("Select at least two experiments.");
      return;

    }


    const selected = experiments.filter(
      experiment => selectedIds.includes(experiment.id)
    );

    const datasetIds = new Set(
      selected.map(experiment => experiment.dataset_id)
    );


    if (datasetIds.size !== 1) {

      setError(
        "Please select experiments from the same dataset."
      );

      return;

    }


    setComparing(true);
    setComparison(null);
    setDetails([]);

    try {

      const response = await compareExperiments(
        selectedIds
      );


      const experimentDetails = await Promise.all(

        selectedIds.map(id => getExperimentDetails(id))

      );


      setComparison(response);
      setDetails(experimentDetails);

    } catch (err) {

      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Failed to compare experiments."
      );

    } finally {

      setComparing(false);

    }
  };


  // Prepare evaluation chart data

  const metricChartData = Object.entries(
    metricLabels
  ).map(([key, label]) => {

    const row = {
      metric: label
    };

    details.forEach(experiment => {

      row[`Experiment ${experiment.experiment_id}`] =
        experiment.average_metrics?.[key] ?? null;

    });

    return row;

  });


  // Prepare latency chart data

  const latencyChartData = details.map(experiment => ({

    name: `#${experiment.experiment_id}`,

    Retrieval:
      experiment.average_retrieval_latency_ms ?? null,

    Generation:
      experiment.average_generation_latency_ms ?? null,

    Evaluation:
      experiment.average_evaluation_latency_ms ?? null

  }));


  // Find highest metric value

  const getBestMetric = (key) => {

    const values = details

      .map(experiment => experiment.average_metrics?.[key])

      .filter(value =>
        typeof value === "number" &&
        Number.isFinite(value)
      );

    return values.length
      ? Math.max(...values)
      : null;

  };


  const formatMetric = (value) => {

    return value == null
      ? "N/A"
      : Number(value).toFixed(4);

  };


  const formatLatency = (value) => {

    return value == null
      ? "N/A"
      : `${(value / 1000).toFixed(3)}s`;

  };


  return (

    <div className="space-y-8">

      {/* Page Header */}

      <div className="flex items-center justify-between">

        <div>

          <h1 className="text-3xl font-bold text-white">

            Compare Experiments

          </h1>

          <p className="mt-2 text-slate-400">

            Compare retrieval strategies, evaluation metrics
            and pipeline performance.

          </p>

        </div>


        <button
          onClick={loadExperiments}
          disabled={loading || comparing}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-white hover:bg-indigo-500 disabled:opacity-50"
        >

          <RefreshCw size={18} />

          Refresh

        </button>

      </div>


      {/* Error Message */}

      {error && (

        <div className="rounded-lg border border-red-800 bg-red-950/40 p-4 text-red-400">

          {error}

        </div>

      )}


      {/* Experiment Selection */}

      <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">

        <h2 className="mb-2 text-xl font-semibold text-white">

          Select Experiments

        </h2>

        <p className="mb-6 text-slate-400">

          Choose at least two completed experiments
          from the same dataset.

        </p>


        {loading ? (

          <p className="text-slate-400">

            Loading experiments...

          </p>

        ) : (

          <div className="max-h-96 overflow-auto">

            <table className="w-full text-left text-sm">

              <thead className="border-b border-slate-700 text-slate-400">

                <tr>

                  <th className="p-4">Select</th>
                  <th className="p-4">Experiment</th>
                  <th className="p-4">Dataset</th>
                  <th className="p-4">Strategy</th>
                  <th className="p-4">Chunk Size</th>
                  <th className="p-4">Overlap</th>
                  <th className="p-4">Top K</th>

                </tr>

              </thead>


              <tbody>

                {experiments.map(experiment => (

                  <tr
                    key={experiment.id}
                    className="border-b border-slate-800 text-slate-300 hover:bg-slate-800/40"
                  >

                    <td className="p-4">

                      <input
                        type="checkbox"
                        checked={selectedIds.includes(experiment.id)}
                        onChange={() => toggleExperiment(experiment.id)}
                        disabled={comparing}
                        className="h-4 w-4 accent-indigo-600"
                      />

                    </td>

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

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}


        <div className="mt-6 flex items-center justify-between">

          <p className="text-slate-400">

            {selectedIds.length} experiments selected

          </p>


          <button
            onClick={handleCompare}
            disabled={comparing || selectedIds.length < 2}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 text-white hover:bg-indigo-500 disabled:opacity-50"
          >

            {comparing ? (

              <RefreshCw
                size={18}
                className="animate-spin"
              />

            ) : (

              <BarChart3 size={18} />

            )}

            {comparing
              ? "Comparing..."
              : "Compare Experiments"}

          </button>

        </div>

      </div>


      {/* Comparison Results */}

      {comparison && details.length > 0 && (

        <div className="space-y-8">

          {/* Summary */}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

            <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">

              <BarChart3 className="mb-4 text-indigo-400" />

              <p className="text-slate-400">

                Compared Experiments

              </p>

              <h3 className="mt-2 text-2xl font-bold text-white">

                {details.length}

              </h3>

            </div>


            <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">

              <Trophy className="mb-4 text-yellow-400" />

              <p className="text-slate-400">

                Best F1 Score

              </p>

              <h3 className="mt-2 text-2xl font-bold text-white">

                {formatMetric(getBestMetric("f1_score"))}

              </h3>

            </div>


            <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">

              <Clock className="mb-4 text-green-400" />

              <p className="text-slate-400">

                Fastest Experiment

              </p>

              <h3 className="mt-2 text-2xl font-bold text-white">

                {comparison.fastest_experiment?.experiment_id != null

                  ? `#${comparison.fastest_experiment.experiment_id}`

                  : "N/A"}

              </h3>

            </div>

          </div>


          {/* Evaluation Metrics Table */}

          <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">

            <h2 className="mb-6 text-xl font-semibold text-white">

              Evaluation Metrics Comparison

            </h2>

            <div className="overflow-x-auto">

              <table className="w-full text-left text-sm">

                <thead className="border-b border-slate-700 text-slate-400">

                  <tr>

                    <th className="p-4">Metric</th>

                    {details.map(experiment => (

                      <th
                        key={experiment.experiment_id}
                        className="p-4"
                      >

                        <div>

                          #{experiment.experiment_id}

                        </div>

                        <div className="mt-1 text-xs text-indigo-400">

                          {experiment.retrieval_strategy}

                        </div>

                      </th>

                    ))}

                  </tr>

                </thead>


                <tbody>

                  {Object.entries(metricLabels).map(
                    ([key, label]) => (

                      <tr
                        key={key}
                        className="border-b border-slate-800"
                      >

                        <td className="p-4 text-slate-300">

                          {label}

                        </td>

                        {details.map(experiment => {

                          const value =
                            experiment.average_metrics?.[key];

                          const best = getBestMetric(key);

                          const isBest =
                            value != null &&
                            best != null &&
                            value === best;

                          return (

                            <td
                              key={experiment.experiment_id}
                              className={`p-4 font-medium ${
                                isBest
                                  ? "text-green-400"
                                  : "text-slate-300"
                              }`}
                            >

                              {formatMetric(value)}

                            </td>

                          );

                        })}

                      </tr>

                    )
                  )}

                </tbody>

              </table>

            </div>

            <p className="mt-4 text-sm text-slate-400">

              Green values indicate the highest score,
              including ties.

            </p>

          </div>


          {/* Evaluation Chart */}

          <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">

            <h2 className="mb-6 text-xl font-semibold text-white">

              Evaluation Metrics Chart

            </h2>

            <div className="h-96 w-full">

              <ResponsiveContainer
                width="100%"
                height="100%"
              >

                <BarChart data={metricChartData}>

                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#334155"
                  />

                  <XAxis
                    dataKey="metric"
                    stroke="#94a3b8"
                    interval={0}
                    angle={-20}
                    textAnchor="end"
                    height={100}
                    tick={{ fontSize: 11 }}
                  />

                  <YAxis
                    stroke="#94a3b8"
                    domain={[-1, 1]}
                  />

                 <Tooltip
  cursor={{
    fill: "rgba(148, 163, 184, 0.08)"
  }}
  contentStyle={{
    backgroundColor: "#0f172a",
    border: "1px solid #334155",
    borderRadius: "8px"
  }}
  labelStyle={{
    color: "#ffffff"
  }}
/>

                  <Legend />

                  {details.map((experiment, index) => (

                    <Bar
                      key={experiment.experiment_id}
                      dataKey={`Experiment ${experiment.experiment_id}`}
                      fill={colors[index % colors.length]}
                      radius={[4, 4, 0, 0]}
                    />

                  ))}

                </BarChart>

              </ResponsiveContainer>

            </div>

          </div>


          {/* Latency Comparison */}

          <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">

            <h2 className="mb-6 flex items-center gap-2 text-xl font-semibold text-white">

              <Clock className="text-indigo-400" />

              Latency Comparison

            </h2>

            <div className="overflow-x-auto">

              <table className="w-full text-left text-sm">

                <thead className="border-b border-slate-700 text-slate-400">

                  <tr>

                    <th className="p-4">Experiment</th>
                    <th className="p-4">Retrieval</th>
                    <th className="p-4">Generation</th>
                    <th className="p-4">Evaluation</th>
                    <th className="p-4">Total Pipeline</th>

                  </tr>

                </thead>


                <tbody>

                  {details.map(experiment => (

                    <tr
                      key={experiment.experiment_id}
                      className="border-b border-slate-800 text-slate-300"
                    >

                      <td className="p-4">

                        #{experiment.experiment_id}

                      </td>

                      <td className="p-4">

                        {formatLatency(
                          experiment.average_retrieval_latency_ms
                        )}

                      </td>

                      <td className="p-4">

                        {formatLatency(
                          experiment.average_generation_latency_ms
                        )}

                      </td>

                      <td className="p-4">

                        {formatLatency(
                          experiment.average_evaluation_latency_ms
                        )}

                      </td>

                      <td className="p-4">

                        {formatLatency(
                          experiment.average_pipeline_latency_ms
                        )}

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>


            <div className="mt-8 h-80 w-full">

              <ResponsiveContainer
                width="100%"
                height="100%"
              >

                <BarChart data={latencyChartData}>

                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#334155"
                  />

                  <XAxis
                    dataKey="name"
                    stroke="#94a3b8"
                  />

                  <YAxis
                    stroke="#94a3b8"
                    unit="ms"
                  />

                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      border: "1px solid #334155",
                      borderRadius: "8px"
                    }}
                  />

                  <Legend />

                  <Bar
                    dataKey="Retrieval"
                    fill="#6366f1"
                  />

                  <Bar
                    dataKey="Generation"
                    fill="#22c55e"
                  />

                  <Bar
                    dataKey="Evaluation"
                    fill="#f59e0b"
                  />

                </BarChart>

              </ResponsiveContainer>

            </div>

          </div>

        </div>

      )}

    </div>

  );

}

export default Compare;