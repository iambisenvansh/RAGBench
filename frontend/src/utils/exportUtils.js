// Convert a value into a safe CSV cell

function escapeCSV(value) {

  if (value === null || value === undefined) {
    return '""';
  }

  let text = typeof value === "object"
    ? JSON.stringify(value)
    : String(value);

  // Prevent spreadsheet formula injection

  if (
    typeof value === "string" &&
    /^[\s]*[=+\-@]/.test(text)
  ) {
    text = "'" + text;
  }

  return `"${text.replace(/"/g, '""')}"`;

}


// Convert array of objects into CSV

export function convertToCSV(rows) {

  if (!Array.isArray(rows) || rows.length === 0) {
    return "";
  }

  const headers = [
    ...new Set(rows.flatMap(row => Object.keys(row)))
  ];

  const headerRow = headers.map(escapeCSV).join(",");

  const dataRows = rows.map(row =>

    headers.map(header =>

      escapeCSV(row[header])

    ).join(",")

  );

  return [headerRow, ...dataRows].join("\r\n");

}


// Download a file using browser APIs

function downloadFile(content, filename, mimeType) {

  const blob = new Blob(
    [content],
    { type: mimeType }
  );

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;

  link.download = filename;

  document.body.appendChild(link);

  link.click();

  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);

}


// Generate timestamp for report filenames

function getTimestamp() {

  return new Date()
    .toISOString()
    .replace(/[:.]/g, "-");

}


// Export CSV file

export function exportCSV(rows, filename) {

  if (!rows.length) {
    throw new Error("No data available to export.");
  }

  const csv = convertToCSV(rows);

  downloadFile(
    "\uFEFF" + csv,
    `${filename}_${getTimestamp()}.csv`,
    "text/csv;charset=utf-8;"
  );

}


// Export JSON file

export function exportJSON(data, filename) {

  const json = JSON.stringify(data, null, 2);

  downloadFile(
    json,
    `${filename}_${getTimestamp()}.json`,
    "application/json;charset=utf-8;"
  );

}


// Prepare experiment summary report

export function prepareExperimentReport(
  experiments,
  details
) {

  const detailMap = new Map(

    details.map(item => [
      String(item.experiment_id),
      item
    ])

  );

  return experiments.map(experiment => {

    const detail = detailMap.get(
      String(experiment.id)
    ) || {};

    const metrics = detail.average_metrics || {};

    return {

      experiment_id: experiment.id,

      dataset_id: experiment.dataset_id,

      status: experiment.status,

      evaluation_version: detail.evaluation_version,

      retrieval_strategy: experiment.retrieval_strategy,

      chunking_strategy: experiment.chunking_strategy,

      chunk_size: experiment.chunk_size,

      chunk_overlap: experiment.chunk_overlap,

      top_k: experiment.top_k,

      total_questions: detail.total_questions,

      exact_match: metrics.exact_match,

      f1_score: metrics.f1_score,

      semantic_similarity: metrics.semantic_similarity,

      answer_containment: metrics.answer_containment,

      numeric_match: metrics.numeric_match,

      precision_at_k: metrics.precision_at_k,

      recall_at_k: metrics.recall_at_k,

      mrr: metrics.mrr,

      retrieval_latency_ms:
        detail.average_retrieval_latency_ms,

      generation_latency_ms:
        detail.average_generation_latency_ms,

      evaluation_latency_ms:
        detail.average_evaluation_latency_ms,

      pipeline_latency_ms:
        detail.average_pipeline_latency_ms,

      created_at: experiment.created_at

    };

  });

}


// Prepare question-level report

export function prepareQuestionReport(details) {

  return details.flatMap(experiment =>

    (experiment.results || []).map(result => {

      const context = result.retrieved_context || {};

      const metrics = result.metrics || {};

      return {

        experiment_id: experiment.experiment_id,

        dataset_id: experiment.dataset_id,

        question_id: result.question_id,

        document_id: context.document_id,

        question: context.question,

        expected_answer: context.expected_answer,

        generated_answer: result.generated_answer,

        model: context.model,

        evaluation_version: context.evaluation_version,

        retrieval_strategy: context.retrieval_strategy,

        chunk_size: context.chunk_size,

        chunk_overlap: context.chunk_overlap,

        retrieved_indices: context.retrieved_indices,

        relevant_indices: context.relevant_indices,

        exact_match: metrics.exact_match,

        f1_score: metrics.f1_score,

        semantic_similarity: metrics.semantic_similarity,

        answer_containment: metrics.answer_containment,

        numeric_match: metrics.numeric_match,

        precision_at_k: metrics.precision_at_k,

        recall_at_k: metrics.recall_at_k,

        reciprocal_rank: metrics.reciprocal_rank,

        retrieval_time_seconds: context.retrieval_time,

        generation_time_seconds: context.generation_time,

        evaluation_time_seconds: context.evaluation_time,

        response_latency_ms: result.latency_ms,

        estimated_cost: result.estimated_cost

      };

    })

  );

}