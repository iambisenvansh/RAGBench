import { useEffect, useState } from "react";

import {
  Database,
  Plus,
  RefreshCw,
  ListChecks
} from "lucide-react";

import {
  getDatasets,
  createDataset,
  getQuestions,
  addQuestion
} from "../services/datasetService";

import { getDocuments } from "../services/documentService";

function Datasets() {

  const [datasets, setDatasets] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [questions, setQuestions] = useState([]);

  const [selectedDataset, setSelectedDataset] = useState("");

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const [question, setQuestion] = useState("");
  const [groundTruth, setGroundTruth] = useState("");
  const [documentId, setDocumentId] = useState("");
  const [relevantChunks, setRelevantChunks] = useState("");

  const [loading, setLoading] = useState(true);
  const [questionLoading, setQuestionLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const inputStyle =
    "w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white outline-none focus:border-indigo-500";

  const buttonStyle =
    "flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 px-5 py-3 rounded-lg text-white disabled:opacity-50";

  const cardStyle =
    "bg-slate-900 border border-slate-800 rounded-xl p-6";


  // Load datasets and documents
  const loadData = async () => {

    setLoading(true);
    setError("");

    try {

      const [datasetData, documentData] =
        await Promise.all([
          getDatasets(),
          getDocuments()
        ]);

      setDatasets(datasetData);
      setDocuments(documentData);

    } catch {

      setError("Failed to load datasets or documents.");

    } finally {

      setLoading(false);
    }
  };


useEffect(() => {
  let active = true;

  async function initializeData() {
    try {
      const [datasetData, documentData] =
        await Promise.all([
          getDatasets(),
          getDocuments()
        ]);

      if (active) {
        setDatasets(datasetData);
        setDocuments(documentData);
      }

    } catch {
      if (active) {
        setError("Failed to load datasets or documents.");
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


  // Load questions when dataset changes
  // Load questions when dataset changes
useEffect(() => {

  if (!selectedDataset) {
    return;
  }

  let active = true;

  getQuestions(selectedDataset)
    .then((data) => {

      if (active) {
        setQuestions(data);
      }

    })
    .catch(() => {

      if (active) {
        setError("Failed to load questions.");
      }

    })
    .finally(() => {

      if (active) {
        setQuestionLoading(false);
      }

    });

  return () => {
    active = false;
  };

}, [selectedDataset]);

const handleDatasetChange = (datasetId) => {

  if (datasetId === selectedDataset) {
    return;
  }

  setSelectedDataset(datasetId);
  setQuestions([]);
  setQuestionLoading(Boolean(datasetId));
  setError("");

};


  // Create a new dataset
  const handleCreateDataset = async (event) => {

    event.preventDefault();

    setError("");
    setSuccess("");
    setSaving(true);

    try {

      const dataset = await createDataset({
        name: name.trim(),
        description: description.trim() || null
      });

      setName("");
      setDescription("");

      await loadData();

      handleDatasetChange(String(dataset.id));

      setSuccess("Dataset created successfully.");

    } catch (err) {

      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Failed to create dataset."
      );

    } finally {

      setSaving(false);
    }
  };


  // Add a new evaluation question
  const handleAddQuestion = async (event) => {

    event.preventDefault();

    setError("");
    setSuccess("");

    if (!selectedDataset || !documentId) {

      setError("Select a dataset and document.");
      return;
    }

    const chunkValues = relevantChunks
      .split(",")
      .map((value) => value.trim());

    if (
      chunkValues.some(
        (value) => !/^\d+$/.test(value)
      )
    ) {

      setError("Enter valid chunk indices, such as 0,1.");
      return;
    }

    const indices = [
      ...new Set(chunkValues.map(Number))
    ];

    setSaving(true);

    try {

      await addQuestion(selectedDataset, {

        question: question.trim(),

        ground_truth: groundTruth.trim(),

        document_id: Number(documentId),

        expected_evidence: JSON.stringify({

          relevant_chunk_indices: indices,

          relevance_by_config: {
            "500_100": indices
          }

        })

      });

      setQuestion("");
      setGroundTruth("");
      setRelevantChunks("");

      const updatedQuestions =
        await getQuestions(selectedDataset);

      setQuestions(updatedQuestions);

      setSuccess("Question added successfully.");

    } catch (err) {

      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Failed to add question."
      );

    } finally {

      setSaving(false);
    }
  };


  return (

    <div className="space-y-6">

      {/* Page Header */}

      <div className="flex items-center justify-between">

        <div>

          <h1 className="text-3xl font-bold text-white">
            Datasets
          </h1>

          <p className="text-slate-400 mt-2">
            Create and manage your evaluation datasets.
          </p>

        </div>

        <button
          onClick={loadData}
          disabled={loading || saving}
          className={buttonStyle}
        >
          <RefreshCw size={18} />
          Refresh
        </button>

      </div>


      {/* Messages */}

      {error && (

        <div className="bg-red-950/40 border border-red-800 text-red-400 p-4 rounded-lg">
          {error}
        </div>

      )}

      {success && (

        <div className="bg-green-950/40 border border-green-800 text-green-400 p-4 rounded-lg">
          {success}
        </div>

      )}


      {/* Create Dataset */}

      <div className={cardStyle}>

        <h2 className="flex items-center gap-2 text-xl font-semibold text-white mb-5">

          <Database size={22} />

          Create Dataset

        </h2>

        <form
          onSubmit={handleCreateDataset}
          className="space-y-4"
        >

          <input
            type="text"
            placeholder="Dataset name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputStyle}
            maxLength={255}
            required
          />

          <textarea
            placeholder="Dataset description"
            value={description}
            onChange={(e) =>
              setDescription(e.target.value)
            }
            className={inputStyle}
            rows={3}
          />

          <button
            type="submit"
            disabled={saving || !name.trim()}
            className={buttonStyle}
          >

            <Plus size={18} />

            Create Dataset

          </button>

        </form>

      </div>


      {/* Select Dataset */}

      <div className={cardStyle}>

        <h2 className="text-xl font-semibold text-white mb-4">
          Select Dataset
        </h2>

        <select
  value={selectedDataset}
  onChange={(e) =>
    handleDatasetChange(e.target.value)
  }
  disabled={saving || loading}
  className={inputStyle}
>

          <option value="">
            Choose a dataset
          </option>

          {datasets.map((dataset) => (

            <option
              key={dataset.id}
              value={dataset.id}
            >
              #{dataset.id} - {dataset.name}
            </option>

          ))}

        </select>

      </div>


      {/* Add Question */}

      {selectedDataset && (

        <div className={cardStyle}>

          <h2 className="text-xl font-semibold text-white mb-5">
            Add Evaluation Question
          </h2>

          <form
            onSubmit={handleAddQuestion}
            className="space-y-4"
          >

            <label className="block text-slate-400">
              Document
            </label>

            <select
              value={documentId}
              onChange={(e) =>
                setDocumentId(e.target.value)
              }
              className={inputStyle}
              required
            >

              <option value="">
                Select document
              </option>

              {documents.map((document) => (

                <option
                  key={document.id}
                  value={document.id}
                >
                  #{document.id} - {document.filename}
                </option>

              ))}

            </select>

            <label className="block text-slate-400">
              Question
            </label>

            <textarea
              placeholder="Enter evaluation question"
              value={question}
              onChange={(e) =>
                setQuestion(e.target.value)
              }
              className={inputStyle}
              rows={2}
              required
            />

            <label className="block text-slate-400">
              Ground Truth
            </label>

            <input
              type="text"
              placeholder="Enter expected correct answer"
              value={groundTruth}
              onChange={(e) =>
                setGroundTruth(e.target.value)
              }
              className={inputStyle}
              required
            />

            <label className="block text-slate-400">
              Relevant Chunk Indices
            </label>

            <input
              type="text"
              placeholder="Example: 0,1"
              value={relevantChunks}
              onChange={(e) =>
                setRelevantChunks(e.target.value)
              }
              className={inputStyle}
              required
            />

            <p className="text-sm text-slate-500">
              Enter verified chunk indices for chunk size
              500 and overlap 100.
            </p>

            <button
              type="submit"
              disabled={
                saving ||
                !question.trim() ||
                !groundTruth.trim()
              }
              className={buttonStyle}
            >

              <Plus size={18} />

              Add Question

            </button>

          </form>

        </div>

      )}


      {/* Questions Table */}

      {selectedDataset && (

        <div className={cardStyle}>

          <h2 className="flex items-center gap-2 text-xl font-semibold text-white mb-5">

            <ListChecks size={22} />

            Dataset Questions ({questions.length})

          </h2>

          {questionLoading ? (

            <p className="text-slate-400">
              Loading questions...
            </p>

          ) : questions.length === 0 ? (

            <p className="text-slate-400">
              No questions added yet.
            </p>

          ) : (

            <div className="overflow-x-auto">

              <table className="w-full text-left">

                <thead className="text-slate-400 border-b border-slate-800">

                  <tr>

                    <th className="p-3">ID</th>

                    <th className="p-3">Question</th>

                    <th className="p-3">Ground Truth</th>

                    <th className="p-3">Document</th>

                  </tr>

                </thead>

                <tbody>

                  {questions.map((item) => (

                    <tr
                      key={item.id}
                      className="border-b border-slate-800 text-slate-200"
                    >

                      <td className="p-3">
                        #{item.id}
                      </td>

                      <td className="p-3">
                        {item.question}
                      </td>

                      <td className="p-3">
                        {item.ground_truth}
                      </td>

                      <td className="p-3">
                        {item.document_id ?? "—"}
                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          )}

        </div>

      )}

    </div>

  );

}

export default Datasets;