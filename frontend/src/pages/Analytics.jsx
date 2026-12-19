import { useEffect, useState } from "react";
import ReportExport from "../components/ReportExport";
import {
  FlaskConical,
  CheckCircle2,
  XCircle,
  Target,
  RefreshCw,
  Filter
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";

import {
  getExperiments,
  getExperimentDetails
} from "../services/experimentService";
import QuestionAnalysis from "../components/QuestionAnalysis";


// Retrieval strategy labels

const strategyLabels = {
  cosine_similarity: "Dense",
  bm25: "BM25",
  hybrid: "Hybrid",
  hybrid_rerank: "Hybrid + Rerank"
};


// Chart colors

const colors = [
  "#6366f1",
  "#22c55e",
  "#38bdf8",
  "#a855f7"
];


const tooltipStyle = {
  backgroundColor: "#0f172a",
  border: "1px solid #334155",
  borderRadius: "8px",
  color: "#ffffff"
};


const tooltipCursor = {
  fill: "rgba(148,163,184,0.08)"
};


// Default filter values

const defaultFilters = {
  dataset_id: "all",
  retrieval_strategy: "all",
  chunk_size: "all",
  chunk_overlap: "all",
  top_k: "all"
};


// Fetch analytics data from backend

async function fetchAnalyticsData() {

  const experiments = await getExperiments();

  const completed = experiments.filter(
    experiment => experiment.status === "completed"
  );

  const details = await Promise.all(
    completed.map(
      experiment => getExperimentDetails(experiment.id)
    )
  );

  return {
    experiments,
    details
  };

}


// Calculate average metric

function calculateAverage(values) {

  const validValues = values.filter(
    value => Number.isFinite(value)
  );

  if (validValues.length === 0) {
    return null;
  }

  return Number(
    (
      validValues.reduce(
        (sum, value) => sum + value,
        0
      ) / validValues.length
    ).toFixed(4)
  );

}


// Generate dynamic numeric filter options

function numericOptions(experiments, field) {

  return [
    ...new Set(
      experiments
        .map(item => item[field])
        .filter(value => Number.isFinite(value))
    )
  ].sort((a, b) => a - b);

}


// Reusable filter component

function FilterSelect({
  label,
  value,
  onChange,
  options
}) {

  return (

    <label className="block min-w-0">

      <span className="mb-2 block text-sm text-slate-400">
        {label}
      </span>

      <select
        value={value}
        onChange={event => onChange(event.target.value)}
        className="w-full rounded-lg border
        border-slate-700 bg-slate-950
        p-3 text-sm text-white
        focus:border-indigo-500 focus:outline-none"
      >

        <option value="all">
          All
        </option>

        {options.map(option => (

          <option
            key={option.value}
            value={option.value}
          >

            {option.label}

          </option>

        ))}

      </select>

    </label>

  );

}


// Main Analytics component

function Analytics() {

  const [experiments, setExperiments] = useState([]);

  const [details, setDetails] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [filters, setFilters] = useState(defaultFilters);


  // Initial page loading

  useEffect(() => {

    let active = true;

    async function initializeAnalytics() {

      try {

        const data = await fetchAnalyticsData();

        if (active) {

          setExperiments(data.experiments);

          setDetails(data.details);

        }

      } catch {

        if (active) {

          setError("Failed to load analytics.");

        }

      } finally {

        if (active) {

          setLoading(false);

        }

      }

    }

    initializeAnalytics();

    return () => {

      active = false;

    };

  }, []);


  // Manual refresh

  async function loadAnalytics() {

    setLoading(true);

    setError("");

    try {

      const data = await fetchAnalyticsData();

      setExperiments(data.experiments);

      setDetails(data.details);

    } catch {

      setError("Failed to load analytics.");

    } finally {

      setLoading(false);

    }

  }


  // Update individual filter

  function updateFilter(field, value) {

    setFilters(previous => ({

      ...previous,

      [field]: value

    }));

  }


  // Reset all filters

  function resetFilters() {

    setFilters(defaultFilters);

  }


  // Generate available filter options

  const datasetOptions = numericOptions(
    experiments,
    "dataset_id"
  ).map(id => ({

    value: String(id),

    label: `Dataset #${id}`

  }));


  const strategyOptions = Object.entries(
    strategyLabels
  ).map(([key, label]) => ({

    value: key,

    label: label

  }));


  const chunkSizeOptions = numericOptions(
    experiments,
    "chunk_size"
  ).map(size => ({

    value: String(size),

    label: String(size)

  }));


  const overlapOptions = numericOptions(
    experiments,
    "chunk_overlap"
  ).map(overlap => ({

    value: String(overlap),

    label: String(overlap)

  }));


  const topKOptions = numericOptions(
    experiments,
    "top_k"
  ).map(k => ({

    value: String(k),

    label: String(k)

  }));


  // Filter experiments

  const filteredExperiments = experiments.filter(
    experiment => {

      return Object.entries(filters).every(
        ([field, value]) => {

          return (
            value === "all" ||
            String(experiment[field]) === value
          );

        }
      );

    }
  );


  // Get matching experiment IDs

  const filteredExperimentIds = new Set(

    filteredExperiments.map(
      experiment => String(experiment.id)
    )

  );


  // Filter detailed evaluation results

  const filteredDetails = details.filter(

    experiment => filteredExperimentIds.has(
      String(experiment.experiment_id)
    )

  );


  // Experiment statistics

  const totalExperiments = filteredExperiments.length;


  const completedExperiments = filteredExperiments.filter(
    experiment => experiment.status === "completed"
  ).length;


  const failedExperiments = filteredExperiments.filter(
    experiment => experiment.status === "failed"
  ).length;


  const runningExperiments = filteredExperiments.filter(
    experiment => experiment.status === "running"
  ).length;


  const successRate = totalExperiments === 0
    ? "0.0"
    : (
        completedExperiments / totalExperiments * 100
      ).toFixed(1);


  // Statistics cards

  const cards = [

    {
      title: "Total Experiments",
      value: totalExperiments,
      icon: FlaskConical,
      color: "text-indigo-400"
    },

    {
      title: "Completed Experiments",
      value: completedExperiments,
      icon: CheckCircle2,
      color: "text-green-400"
    },

    {
      title: "Failed Experiments",
      value: failedExperiments,
      icon: XCircle,
      color: "text-red-400"
    },

    {
      title: "Completion Rate",
      value: `${successRate}%`,
      icon: Target,
      color: "text-cyan-400"
    }

  ];


  // Experiment status distribution

  const statusData = [

    {
      name: "Completed",
      value: completedExperiments,
      color: "#22c55e"
    },

    {
      name: "Failed",
      value: failedExperiments,
      color: "#ef4444"
    },

    {
      name: "Running",
      value: runningExperiments,
      color: "#eab308"
    },

    {
      name: "Other",

      value:
        totalExperiments -
        completedExperiments -
        failedExperiments -
        runningExperiments,

      color: "#64748b"
    }

  ].filter(item => item.value > 0);


  // Retrieval strategy usage

  const strategyUsage = Object.entries(
    strategyLabels
  ).map(([key, label]) => ({

    strategy: label,

    experiments: filteredExperiments.filter(
      experiment => experiment.retrieval_strategy === key
    ).length

  }));


  // Only use Evaluation V2 results

  const comparableDetails = filteredDetails.filter(

    experiment => experiment.evaluation_version === "v2"

  );


  // Calculate average performance by strategy

  const strategyPerformance = Object.entries(
    strategyLabels
  ).map(([key, label]) => {

    const matchingExperiments = comparableDetails.filter(
      experiment => experiment.retrieval_strategy === key
    );

    return {

      strategy: label,

      count: matchingExperiments.length,

      f1: calculateAverage(

        matchingExperiments.map(
          experiment =>
            experiment.average_metrics?.f1_score
        )

      ),

      semantic: calculateAverage(

        matchingExperiments.map(
          experiment =>
            experiment.average_metrics?.semantic_similarity
        )

      ),

      recall: calculateAverage(

        matchingExperiments.map(
          experiment =>
            experiment.average_metrics?.recall_at_k
        )

      ),

      latency: calculateAverage(

        matchingExperiments.map(
          experiment =>
            experiment.average_pipeline_latency_ms
        )

      )

    };

  }).filter(item => item.count > 0);


  const latencyData = strategyPerformance.filter(
    item => Number.isFinite(item.latency)
  );


  return (

    <div className="min-w-0 space-y-8">

      {/* Page Header */}

      <div className="flex flex-wrap items-center
      justify-between gap-4">

        <div>

          <h1 className="text-3xl font-bold text-white">

            Analytics

          </h1>

          <p className="mt-2 text-slate-400">

            Analyze your RAG benchmarking performance.

          </p>

        </div>


        <button
          onClick={loadAnalytics}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg
          bg-indigo-600 px-5 py-3 text-white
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


      {/* Loading State */}

      {loading ? (

        <div className="rounded-xl border border-slate-800
        bg-slate-900 p-10 text-center text-slate-400">

          Loading analytics...

        </div>

      ) : !error && (

        <>

          {/* Analytics Filters */}

          <div className="min-w-0 rounded-xl border
          border-slate-800 bg-slate-900 p-6">

            <div className="mb-6 flex flex-wrap
            items-center justify-between gap-4">

              <div className="flex items-center gap-3">

                <Filter
                  size={22}
                  className="text-indigo-400"
                />

                <h2 className="text-xl font-semibold
                text-white">

                  Analytics Filters

                </h2>

              </div>


              <button
                onClick={resetFilters}
                className="rounded-lg bg-slate-800
                px-4 py-2 text-sm text-slate-300
                hover:bg-slate-700"
              >

                Reset Filters

              </button>

            </div>


            <div className="grid grid-cols-1 gap-4
            sm:grid-cols-2 lg:grid-cols-3
            2xl:grid-cols-5">

              <FilterSelect
                label="Dataset"
                value={filters.dataset_id}
                options={datasetOptions}
                onChange={value =>
                  updateFilter("dataset_id", value)
                }
              />


              <FilterSelect
                label="Retrieval Strategy"
                value={filters.retrieval_strategy}
                options={strategyOptions}
                onChange={value =>
                  updateFilter("retrieval_strategy", value)
                }
              />


              <FilterSelect
                label="Chunk Size"
                value={filters.chunk_size}
                options={chunkSizeOptions}
                onChange={value =>
                  updateFilter("chunk_size", value)
                }
              />


              <FilterSelect
                label="Chunk Overlap"
                value={filters.chunk_overlap}
                options={overlapOptions}
                onChange={value =>
                  updateFilter("chunk_overlap", value)
                }
              />


              <FilterSelect
                label="Top K"
                value={filters.top_k}
                options={topKOptions}
                onChange={value =>
                  updateFilter("top_k", value)
                }
              />

            </div>


            <p className="mt-5 text-sm text-slate-400">

              Showing{" "}

              <span className="font-semibold
              text-indigo-400">

                {filteredExperiments.length}

              </span>

              {" "}of {experiments.length} experiments.

            </p>

          </div>


          {/* Statistics Cards */}

          <div className="grid grid-cols-1 gap-5
          sm:grid-cols-2 2xl:grid-cols-4">

            {cards.map(card => {

              const Icon = card.icon;

              return (

                <div
                  key={card.title}
                  className="min-w-0 rounded-xl border
                  border-slate-800 bg-slate-900 p-6"
                >

                  <div className="flex items-center
                  justify-between gap-3">

                    <p className="text-sm text-slate-400">

                      {card.title}

                    </p>

                    <Icon
                      size={24}
                      className={`${card.color} shrink-0`}
                    />

                  </div>


                  <h2 className="mt-5 text-3xl
                  font-bold text-white">

                    {card.value}

                  </h2>

                </div>

              );

            })}

          </div>


          {/* No Matching Experiments */}

          {filteredExperiments.length === 0 && (

            <div className="rounded-xl border
            border-yellow-800 bg-yellow-950/20
            p-5 text-yellow-400">

              No experiments match the selected filters.
              Try changing or resetting the filters.

            </div>

          )}


          {/* Status and Strategy Usage */}

          <div className="grid min-w-0 grid-cols-1
          gap-6 2xl:grid-cols-2">

            {/* Experiment Status Chart */}

            <div className="min-w-0 rounded-xl border
            border-slate-800 bg-slate-900 p-6">

              <h2 className="mb-6 text-xl
              font-semibold text-white">

                Experiment Status

              </h2>


              {statusData.length === 0 ? (

                <p className="py-10 text-center
                text-slate-400">

                  No experiment data available.

                </p>

              ) : (

                <ResponsiveContainer
                  width="100%"
                  height={300}
                  minWidth={0}
                >

                  <PieChart>

                    <Pie
                      data={statusData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={65}
                      outerRadius={100}
                      paddingAngle={4}
                    >

                      {statusData.map(item => (

                        <Cell
                          key={item.name}
                          fill={item.color}
                        />

                      ))}

                    </Pie>


                    <Tooltip
                      contentStyle={tooltipStyle}
                    />

                    <Legend />

                  </PieChart>

                </ResponsiveContainer>

              )}

            </div>


            {/* Retrieval Strategy Usage */}

            <div className="min-w-0 rounded-xl border
            border-slate-800 bg-slate-900 p-6">

              <h2 className="mb-6 text-xl
              font-semibold text-white">

                Retrieval Strategy Usage

              </h2>


              <ResponsiveContainer
                width="100%"
                height={300}
                minWidth={0}
              >

                <BarChart data={strategyUsage}>

                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#334155"
                  />


                  <XAxis
                    dataKey="strategy"
                    stroke="#94a3b8"
                    tick={{ fontSize: 11 }}
                  />


                  <YAxis
                    stroke="#94a3b8"
                    allowDecimals={false}
                  />


                  <Tooltip
                    contentStyle={tooltipStyle}
                    cursor={tooltipCursor}
                  />


                  <Bar
                    dataKey="experiments"
                    name="Experiments"
                    radius={[5, 5, 0, 0]}
                  >

                    {strategyUsage.map((item, index) => (

                      <Cell
                        key={item.strategy}
                        fill={colors[index % colors.length]}
                      />

                    ))}

                  </Bar>

                </BarChart>

              </ResponsiveContainer>

            </div>

          </div>


          {/* Retrieval Strategy Performance */}

          <div className="min-w-0 rounded-xl border
          border-slate-800 bg-slate-900 p-6">

            <h2 className="text-xl font-semibold
            text-white">

              Retrieval Strategy Performance

            </h2>


            <p className="mt-2 mb-6 text-sm
            text-slate-400">

              Average metrics across matching completed
              Evaluation V2 experiments.

            </p>


            <p className="mb-6 text-sm text-indigo-400">

              Evaluation V2 experiments:{" "}
              {comparableDetails.length}

            </p>


            {strategyPerformance.length === 0 ? (

              <p className="py-10 text-center
              text-slate-400">

                No matching Evaluation V2 results available.

              </p>

            ) : (

              <ResponsiveContainer
                width="100%"
                height={350}
                minWidth={0}
              >

                <BarChart data={strategyPerformance}>

                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#334155"
                  />


                  <XAxis
                    dataKey="strategy"
                    stroke="#94a3b8"
                    tick={{ fontSize: 12 }}
                  />


                  <YAxis
                    domain={[-1, 1]}
                    stroke="#94a3b8"
                  />


                  <Tooltip
                    contentStyle={tooltipStyle}
                    cursor={tooltipCursor}
                  />


                  <Legend />


                  <Bar
                    dataKey="f1"
                    name="F1 Score"
                    fill="#6366f1"
                    radius={[4, 4, 0, 0]}
                  />


                  <Bar
                    dataKey="semantic"
                    name="Semantic Similarity"
                    fill="#22c55e"
                    radius={[4, 4, 0, 0]}
                  />


                  <Bar
                    dataKey="recall"
                    name="Recall@K"
                    fill="#38bdf8"
                    radius={[4, 4, 0, 0]}
                  />

                </BarChart>

              </ResponsiveContainer>

            )}

          </div>


          {/* Latency Analysis */}

          <div className="min-w-0 rounded-xl border
          border-slate-800 bg-slate-900 p-6">

            <h2 className="text-xl font-semibold
            text-white">

              Average Pipeline Latency

            </h2>


            <p className="mt-2 mb-6 text-sm
            text-slate-400">

              Average pipeline execution time
              in milliseconds.

            </p>


            {latencyData.length === 0 ? (

              <p className="py-10 text-center
              text-slate-400">

                No matching latency data available.

              </p>

            ) : (

              <ResponsiveContainer
                width="100%"
                height={300}
                minWidth={0}
              >

                <BarChart data={latencyData}>

                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#334155"
                  />


                  <XAxis
                    dataKey="strategy"
                    stroke="#94a3b8"
                    tick={{ fontSize: 12 }}
                  />


                  <YAxis
                    stroke="#94a3b8"
                    unit=" ms"
                    width={85}
                  />


                  <Tooltip
                    contentStyle={tooltipStyle}
                    cursor={tooltipCursor}
                  />


                  <Bar
                    dataKey="latency"
                    name="Pipeline Latency (ms)"
                    fill="#a855f7"
                    radius={[5, 5, 0, 0]}
                  />

                </BarChart>

              </ResponsiveContainer>

            )}

          </div>

          {/* Question-Level Analysis */}

<QuestionAnalysis details={filteredDetails} />
<ReportExport
  experiments={filteredExperiments}
  details={filteredDetails}
  filters={filters}
/>
          {/* Analytics Information */}

          <div className="rounded-xl border
          border-indigo-900 bg-indigo-950/20 p-5">

            <h3 className="font-semibold text-indigo-400">

              Benchmarking Note

            </h3>

            <p className="mt-2 text-sm text-slate-400">

              For meaningful comparisons, select the same
              dataset, chunk size, chunk overlap and Top K.
              Performance charts include Evaluation V2
              experiments only. Model and question versions
              should also match.

            </p>

          </div>

        </>

      )}

    </div>

  );

}

export default Analytics;