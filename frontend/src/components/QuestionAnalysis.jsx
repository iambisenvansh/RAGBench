import { useState } from "react";

import {
  Search,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  ChevronDown,
  ChevronUp
} from "lucide-react";


// Retrieval strategy labels

const strategyLabels = {
  cosine_similarity: "Dense",
  bm25: "BM25",
  hybrid: "Hybrid",
  hybrid_rerank: "Hybrid + Rerank"
};


// Metric labels

const metricLabels = {
  exact_match: "Exact Match",
  f1_score: "F1 Score",
  semantic_similarity: "Semantic Similarity",
  answer_containment: "Answer Containment",
  numeric_match: "Numeric Match",
  precision_at_k: "Precision@K",
  recall_at_k: "Recall@K",
  reciprocal_rank: "Reciprocal Rank"
};


// Format metric values

function formatMetric(value) {

  if (!Number.isFinite(value)) {
    return "N/A";
  }

  return value.toFixed(4);

}


// Format latency in seconds

function formatLatency(value) {

  if (!Number.isFinite(value)) {
    return "N/A";
  }

  return `${(value / 1000).toFixed(3)}s`;

}


// Analyze individual question results

function analyzeResult(result) {

  const metrics = result.metrics || {};

  const context = result.retrieved_context || {};

  const diagnostics = [];


  // Retrieval analysis

  if (metrics.recall_at_k === 0) {

    diagnostics.push({
      type: "error",
      message: "Retrieval failure: no labeled relevant chunks retrieved."
    });

  } else if (
    Number.isFinite(metrics.recall_at_k) &&
    metrics.recall_at_k > 0 &&
    metrics.recall_at_k < 1
  ) {

    diagnostics.push({
      type: "warning",
      message: "Partial retrieval: some relevant chunks were missing."
    });

  } else if (metrics.recall_at_k === 1) {

    diagnostics.push({
      type: "success",
      message: "All labeled relevant chunks were retrieved."
    });

  }


  // Numeric answer analysis

  if (metrics.numeric_match === 0) {

    diagnostics.push({
      type: "error",
      message: "Numeric mismatch: expected numeric value was not matched."
    });

  } else if (metrics.numeric_match === 1) {

    diagnostics.push({
      type: "success",
      message: "Expected numeric value matched."
    });

  }


  // Answer matching

  const answerMatched =
    metrics.numeric_match === 1 ||
    (
      metrics.numeric_match !== 0 &&
      (
        metrics.answer_containment === 1 ||
        metrics.exact_match === 1
      )
    );


  const answerMismatch =
    metrics.numeric_match === 0 ||
    (
      metrics.numeric_match !== 1 &&
      metrics.answer_containment === 0 &&
      metrics.exact_match === 0
    );


  // Possible generation failure

  if (
    metrics.recall_at_k === 1 &&
    answerMismatch
  ) {

    diagnostics.push({
      type: "warning",
      message: "Possible generation failure: relevant evidence was retrieved, but the expected answer was not matched."
    });

  }


  // Exact match difference

  if (
    metrics.exact_match === 0 &&
    answerMatched
  ) {

    diagnostics.push({
      type: "warning",
      message: "Exact-match difference: expected value found, but the full answer differs from the reference."
    });

  }


  // Check for irrelevant retrieved chunks

  if (
    Number.isFinite(metrics.precision_at_k) &&
    metrics.precision_at_k < 1
  ) {

    diagnostics.push({
      type: "warning",
      message: "Retrieval precision is below 100%."
    });

  }


  // Successful answer matching

  if (answerMatched) {

    diagnostics.push({
      type: "success",
      message: "Expected answer matched by evaluation metrics."
    });

  }


  // Determine overall diagnostic status

  let status = "review";


  if (answerMismatch) {

    status = "mismatch";

  } else if (answerMatched) {

    status = "matched";

  }


  return {
    status,
    diagnostics,
    context
  };

}


// Diagnostic message component

function DiagnosticMessage({ diagnostic }) {

  const styles = {

    success: {
      icon: CheckCircle2,
      color: "text-green-400"
    },

    warning: {
      icon: AlertTriangle,
      color: "text-yellow-400"
    },

    error: {
      icon: XCircle,
      color: "text-red-400"
    }

  };


  const style = styles[diagnostic.type];

  const Icon = style.icon;


  return (

    <div className={`flex items-start gap-2 text-sm ${style.color}`}>

      <Icon
        size={17}
        className="mt-0.5 shrink-0"
      />

      <span>
        {diagnostic.message}
      </span>

    </div>

  );

}


// Individual question card

function QuestionCard({ result }) {

  const [expanded, setExpanded] = useState(false);

  const analysis = analyzeResult(result);

  const context = analysis.context;

  const metrics = result.metrics || {};


  const statusStyles = {

    matched: "bg-green-500/10 text-green-400",

    mismatch: "bg-red-500/10 text-red-400",

    review: "bg-yellow-500/10 text-yellow-400"

  };


  const statusLabels = {

    matched: "Answer Matched",

    mismatch: "Answer Mismatch",

    review: "Needs Review"

  };


  return (

    <div className="min-w-0 rounded-xl border
    border-slate-800 bg-slate-950 p-5">

      {/* Question Header */}

      <div className="flex flex-wrap items-start
      justify-between gap-4">

        <div className="min-w-0 flex-1">

          <p className="text-xs text-indigo-400">

            Question #{result.question_id}

          </p>

          <h3 className="mt-2 font-semibold
          text-white break-words">

            {context.question || "Question unavailable"}

          </h3>

        </div>


        <span className={`rounded-full px-3 py-1
        text-xs ${statusStyles[analysis.status]}`}>

          {statusLabels[analysis.status]}

        </span>

      </div>


      {/* Expected and Generated Answers */}

      <div className="mt-5 grid grid-cols-1
      gap-4 lg:grid-cols-2">

        <div className="rounded-lg border
        border-slate-800 bg-slate-900 p-4">

          <p className="mb-2 text-sm text-slate-400">

            Expected Answer

          </p>

          <p className="break-words text-green-400">

            {context.expected_answer ?? "N/A"}

          </p>

        </div>


        <div className="rounded-lg border
        border-slate-800 bg-slate-900 p-4">

          <p className="mb-2 text-sm text-slate-400">

            Generated Answer

          </p>

          <p className="break-words text-white">

            {result.generated_answer ?? "N/A"}

          </p>

        </div>

      </div>


      {/* Important Metrics */}

      <div className="mt-5 grid grid-cols-2
      gap-3 xl:grid-cols-4">

        {[
          "exact_match",
          "f1_score",
          "numeric_match",
          "recall_at_k"
        ].map(key => (

          <div
            key={key}
            className="rounded-lg bg-slate-900 p-4"
          >

            <p className="text-xs text-slate-400">

              {metricLabels[key]}

            </p>

            <p className="mt-2 text-xl
            font-semibold text-white">

              {formatMetric(metrics[key])}

            </p>

          </div>

        ))}

      </div>


      {/* Latency */}

      <div className="mt-5 flex items-center
      gap-2 text-sm text-slate-400">

        <Clock size={16} />

        Response latency:{" "}

        <span className="text-white">

          {formatLatency(result.latency_ms)}

        </span>

      </div>


      {/* Expand Button */}

      <button
        onClick={() => setExpanded(previous => !previous)}
        className="mt-5 flex items-center gap-2
        rounded-lg bg-slate-800 px-4 py-2
        text-sm text-slate-300 hover:bg-slate-700"
      >

        {expanded ? (
          <ChevronUp size={17} />
        ) : (
          <ChevronDown size={17} />
        )}

        {expanded ? "Hide Analysis" : "View Full Analysis"}

      </button>


      {/* Expanded Analysis */}

      {expanded && (

        <div className="mt-6 space-y-6
        border-t border-slate-800 pt-6">

          {/* All Evaluation Metrics */}

          <div>

            <h4 className="mb-4 font-semibold text-white">

              Evaluation Metrics

            </h4>


            <div className="grid grid-cols-2
            gap-3 lg:grid-cols-4">

              {Object.entries(metricLabels).map(
                ([key, label]) => (

                  <div
                    key={key}
                    className="rounded-lg bg-slate-900 p-4"
                  >

                    <p className="text-xs text-slate-400">

                      {label}

                    </p>

                    <p className="mt-2 font-semibold
                    text-white">

                      {formatMetric(metrics[key])}

                    </p>

                  </div>

                )
              )}

            </div>

          </div>


          {/* Retrieved and Relevant Chunks */}

          <div className="grid grid-cols-1
          gap-4 lg:grid-cols-2">

            <div className="rounded-lg bg-slate-900 p-4">

              <p className="mb-3 text-sm text-slate-400">

                Retrieved Chunks

              </p>

              <div className="flex flex-wrap gap-2">

                {(context.retrieved_indices || []).map(
                  (index, rank) => {

                    const relevant =
                      (context.relevant_indices || [])
                        .includes(index);

                    return (

                      <span
                        key={`${index}-${rank}`}
                        className={`rounded-lg px-3 py-2
                        text-xs ${
                          relevant
                            ? "bg-green-500/10 text-green-400"
                            : "bg-slate-800 text-slate-400"
                        }`}
                      >

                        Chunk {index}

                      </span>

                    );

                  }
                )}

              </div>

            </div>


            <div className="rounded-lg bg-slate-900 p-4">

              <p className="mb-3 text-sm text-slate-400">

                Expected Relevant Chunks

              </p>

              <div className="flex flex-wrap gap-2">

                {(context.relevant_indices || []).map(
                  index => (

                    <span
                      key={index}
                      className="rounded-lg bg-indigo-500/10
                      px-3 py-2 text-xs text-indigo-400"
                    >

                      Chunk {index}

                    </span>

                  )
                )}

              </div>

            </div>

          </div>


          {/* Timing Breakdown */}

          <div>

            <h4 className="mb-4 font-semibold text-white">

              Timing Breakdown

            </h4>


            <div className="grid grid-cols-1
            gap-3 sm:grid-cols-3">

              {[
                ["Retrieval", context.retrieval_time],
                ["Generation", context.generation_time],
                ["Evaluation", context.evaluation_time]
              ].map(([label, value]) => (

                <div
                  key={label}
                  className="rounded-lg bg-slate-900 p-4"
                >

                  <p className="text-sm text-slate-400">

                    {label}

                  </p>

                  <p className="mt-2 font-semibold text-white">

                    {Number.isFinite(value)
                      ? `${value.toFixed(3)}s`
                      : "N/A"}

                  </p>

                </div>

              ))}

            </div>

          </div>


          {/* Diagnostic Results */}

          <div className="rounded-lg bg-slate-900 p-5">

            <h4 className="mb-4 font-semibold text-white">

              Diagnostic Results

            </h4>


            <div className="space-y-3">

              {analysis.diagnostics.length === 0 ? (

                <p className="text-sm text-slate-400">

                  Insufficient metrics for diagnosis.

                </p>

              ) : (

                analysis.diagnostics.map(
                  (diagnostic, index) => (

                    <DiagnosticMessage
                      key={index}
                      diagnostic={diagnostic}
                    />

                  )
                )

              )}

            </div>

          </div>

        </div>

      )}

    </div>

  );

}


// Main Question Analysis Component

function QuestionAnalysis({ details = [] }) {

  const [selectedId, setSelectedId] = useState("");

  const [statusFilter, setStatusFilter] = useState("all");


  // Only include Evaluation V2 experiments

  const availableExperiments = details.filter(

    experiment =>
      experiment.evaluation_version === "v2" &&
      experiment.status === "completed" &&
      Array.isArray(experiment.results)

  );


  // Select experiment without updating state in useEffect

  const selectedExperiment =

    availableExperiments.find(
      experiment =>
        String(experiment.experiment_id) === selectedId
    ) ||

    availableExperiments[0] ||

    null;


  const results = selectedExperiment?.results || [];


  // Calculate summary

  const matchedCount = results.filter(

    result => analyzeResult(result).status === "matched"

  ).length;


  const mismatchCount = results.filter(

    result => analyzeResult(result).status === "mismatch"

  ).length;


  const reviewCount =
    results.length - matchedCount - mismatchCount;


  // Filter question results

  const filteredResults = results.filter(result => {

    return (
      statusFilter === "all" ||
      analyzeResult(result).status === statusFilter
    );

  });


  return (

    <section className="min-w-0 rounded-xl border
    border-slate-800 bg-slate-900 p-6">

      {/* Header */}

      <div className="flex items-center gap-3">

        <Search
          size={24}
          className="text-indigo-400"
        />

        <h2 className="text-xl font-semibold text-white">

          Question-Level Analysis

        </h2>

      </div>


      <p className="mt-2 text-sm text-slate-400">

        Analyze individual answers, retrieved chunks,
        evaluation metrics and possible failure reasons.

      </p>


      {availableExperiments.length === 0 ? (

        <p className="py-10 text-center text-slate-400">

          No matching completed Evaluation V2 experiments.

        </p>

      ) : (

        <>

          {/* Experiment Selection */}

          <div className="mt-6 grid grid-cols-1
          gap-4 lg:grid-cols-2">

            <label>

              <span className="mb-2 block
              text-sm text-slate-400">

                Select Experiment

              </span>

              <select
                value={String(
                  selectedExperiment.experiment_id
                )}
                onChange={event =>
                  setSelectedId(event.target.value)
                }
                className="w-full rounded-lg border
                border-slate-700 bg-slate-950
                p-3 text-white"
              >

                {availableExperiments.map(experiment => (

                  <option
                    key={experiment.experiment_id}
                    value={experiment.experiment_id}
                  >

                    #{experiment.experiment_id} —{" "}

                    {strategyLabels[
                      experiment.retrieval_strategy
                    ] || experiment.retrieval_strategy}

                  </option>

                ))}

              </select>

            </label>


            <label>

              <span className="mb-2 block
              text-sm text-slate-400">

                Answer Status

              </span>

              <select
                value={statusFilter}
                onChange={event =>
                  setStatusFilter(event.target.value)
                }
                className="w-full rounded-lg border
                border-slate-700 bg-slate-950
                p-3 text-white"
              >

                <option value="all">
                  All Questions
                </option>

                <option value="matched">
                  Answer Matched
                </option>

                <option value="mismatch">
                  Answer Mismatch
                </option>

                <option value="review">
                  Needs Review
                </option>

              </select>

            </label>

          </div>


          {/* Summary Cards */}

          <div className="mt-6 grid grid-cols-2
          gap-4 xl:grid-cols-4">

            {[
              ["Total Questions", results.length, "text-white"],
              ["Matched", matchedCount, "text-green-400"],
              ["Mismatch", mismatchCount, "text-red-400"],
              ["Needs Review", reviewCount, "text-yellow-400"]
            ].map(([label, value, color]) => (

              <div
                key={label}
                className="rounded-lg border
                border-slate-800 bg-slate-950 p-4"
              >

                <p className="text-sm text-slate-400">

                  {label}

                </p>

                <p className={`mt-3 text-2xl
                font-bold ${color}`}>

                  {value}

                </p>

              </div>

            ))}

          </div>


          {/* Individual Questions */}

          <div className="mt-6 space-y-4">

            {filteredResults.length === 0 ? (

              <p className="py-8 text-center text-slate-400">

                No questions match the selected status.

              </p>

            ) : (

              filteredResults.map(result => (

                <QuestionCard
                  key={`${selectedExperiment.experiment_id}-${result.id}`}
                  result={result}
                />

              ))

            )}

          </div>


          {/* Diagnostic Disclaimer */}

          <p className="mt-6 text-xs text-slate-500">

            Diagnostic results are based on evaluation
            metrics and relevance labels. They do not
            independently prove factual correctness
            or hallucination.

          </p>

        </>

      )}

    </section>

  );

}

export default QuestionAnalysis;