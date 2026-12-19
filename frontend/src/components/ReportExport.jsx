import { useState } from "react";

import {
  Download,
  FileSpreadsheet,
  FileJson
} from "lucide-react";

import {
  exportCSV,
  exportJSON,
  prepareExperimentReport,
  prepareQuestionReport
} from "../utils/exportUtils";


function ReportExport({
  experiments = [],
  details = [],
  filters = {}
}) {

  const [error, setError] = useState("");


  const experimentRows = prepareExperimentReport(
    experiments,
    details
  );


  const questionRows = prepareQuestionReport(details);


  function handleExperimentCSV() {

    setError("");

    try {

      exportCSV(
        experimentRows,
        "RAGBench_Experiment_Report"
      );

    } catch (err) {

      setError(err.message);

    }

  }


  function handleQuestionCSV() {

    setError("");

    try {

      exportCSV(
        questionRows,
        "RAGBench_Question_Report"
      );

    } catch (err) {

      setError(err.message);

    }

  }


  function handleJSON() {

    setError("");

    try {

      exportJSON(

        {
          application: "RAGBench",

          report_version: "1.0",

          exported_at: new Date().toISOString(),

          filters,

          total_experiments: experiments.length,

          total_question_results: questionRows.length,

          experiment_summary: experimentRows,

          experiment_details: details
        },

        "RAGBench_Complete_Report"

      );

    } catch (err) {

      setError(err.message);

    }

  }


  const reports = [

    {
      title: "Experiment Summary",

      description:
        `${experimentRows.length} experiment records`,

      icon: FileSpreadsheet,

      color: "text-green-400",

      format: "CSV",

      disabled: experimentRows.length === 0,

      action: handleExperimentCSV
    },

    {
      title: "Question-Level Report",

      description:
        `${questionRows.length} question results`,

      icon: FileSpreadsheet,

      color: "text-green-400",

      format: "CSV",

      disabled: questionRows.length === 0,

      action: handleQuestionCSV
    },

    {
      title: "Complete Benchmark Report",

      description:
        "Full experiment details and selected filters",

      icon: FileJson,

      color: "text-yellow-400",

      format: "JSON",

      disabled: experiments.length === 0,

      action: handleJSON
    }

  ];


  return (

    <section className="min-w-0 rounded-xl border
    border-slate-800 bg-slate-900 p-6">

      <div className="flex items-center gap-3">

        <Download
          size={24}
          className="text-indigo-400"
        />

        <h2 className="text-xl font-semibold text-white">

          Export Benchmark Reports

        </h2>

      </div>


      <p className="mt-2 text-sm text-slate-400">

        Download experiment results matching
        your selected analytics filters.

      </p>


      {error && (

        <div className="mt-4 rounded-lg
        border border-red-800 bg-red-950/40
        p-4 text-red-400">

          {error}

        </div>

      )}


      <div className="mt-6 grid grid-cols-1
      gap-4 xl:grid-cols-3">

        {reports.map(report => {

          const Icon = report.icon;

          return (

            <div
              key={report.title}
              className="min-w-0 rounded-xl border
              border-slate-800 bg-slate-950 p-5"
            >

              <Icon
                size={32}
                className={report.color}
              />


              <h3 className="mt-4 font-semibold
              text-white">

                {report.title}

              </h3>


              <p className="mt-2 text-sm
              text-slate-400">

                {report.description}

              </p>


              <button
                onClick={report.action}
                disabled={report.disabled}
                className="mt-5 flex w-full
                items-center justify-center gap-2
                rounded-lg bg-indigo-600 px-4 py-3
                text-white hover:bg-indigo-500
                disabled:opacity-50"
              >

                <Download size={18} />

                Download {report.format}

              </button>

            </div>

          );

        })}

      </div>


      <p className="mt-5 text-xs text-slate-500">

        Reports may contain document information,
        questions and generated answers.
        Share exported files carefully.

      </p>

    </section>

  );

}

export default ReportExport;