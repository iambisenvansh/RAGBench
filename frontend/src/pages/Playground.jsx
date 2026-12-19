import { useEffect, useState } from "react";

import {
  Send,
  Brain,
  Settings2,
  FileText,
  Clock,
  Loader2,
  Layers
} from "lucide-react";

import { getDocuments } from "../services/documentService";
import { askQuestion } from "../services/ragService";

function Playground() {

  // Document state
  const [documents, setDocuments] = useState([]);
  const [documentId, setDocumentId] = useState("");

  // Retrieval configuration
  const [strategy, setStrategy] = useState(
    "cosine_similarity"
  );

  const [chunkSize, setChunkSize] = useState(500);
  const [chunkOverlap, setChunkOverlap] = useState(100);
  const [topK, setTopK] = useState(3);

  // Question and response
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState(null);

  // Loading and error states
  const [loading, setLoading] = useState(false);
  const [documentsLoading, setDocumentsLoading] =
    useState(true);

  const [error, setError] = useState("");

  const inputStyle =
    "w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white outline-none focus:border-indigo-500";

  const cardStyle =
    "bg-slate-900 border border-slate-800 rounded-xl p-6";


  // ==========================================
  // 1. LOAD DOCUMENTS
  // ==========================================

  useEffect(() => {

    const loadDocuments = async () => {

      try {

        const data = await getDocuments();

        setDocuments(data);

      } catch {

        setError("Failed to load documents.");

      } finally {

        setDocumentsLoading(false);

      }

    };

    loadDocuments();

  }, []);


  // ==========================================
  // 2. ASK QUESTION
  // ==========================================

  const handleAskQuestion = async (event) => {

    event.preventDefault();

    setError("");
    setResult(null);

    if (!documentId) {

      setError("Please select a document.");
      return;

    }

    if (!question.trim()) {

      setError("Please enter a question.");
      return;

    }

    if (
      !Number.isInteger(chunkSize) ||
      chunkSize < 100 ||
      chunkSize > 2000
    ) {

      setError("Chunk size must be between 100 and 2000.");
      return;

    }

    if (
      !Number.isInteger(chunkOverlap) ||
      chunkOverlap < 0 ||
      chunkOverlap >= chunkSize
    ) {

      setError(
        "Chunk overlap must be non-negative and smaller than chunk size."
      );

      return;

    }

    if (
      !Number.isInteger(topK) ||
      topK < 1 ||
      topK > 20
    ) {

      setError("Top K must be between 1 and 20.");
      return;

    }

    setLoading(true);

    try {

      const response = await askQuestion({

        document_id: Number(documentId),

        question: question.trim(),

        retrieval_strategy: strategy,

        chunk_size: chunkSize,

        chunk_overlap: chunkOverlap,

        top_k: topK

      });

      setResult(response);

    } catch (err) {

      const detail = err.response?.data?.detail;

      setError(

        typeof detail === "string"

          ? detail

          : "Failed to generate answer. Check the backend and Ollama server."

      );

    } finally {

      setLoading(false);

    }

  };


  // ==========================================
  // 3. FRONTEND INTERFACE
  // ==========================================

  return (

    <div className="space-y-6">

      {/* Page Header */}

      <div>

        <h1 className="text-3xl font-bold text-white">
          RAG Playground
        </h1>

        <p className="text-slate-400 mt-2">
          Test retrieval strategies and explore your RAG pipeline.
        </p>

      </div>


      {/* Error Message */}

      {error && (

        <div className="bg-red-950/40 border border-red-800 text-red-400 p-4 rounded-lg">

          {error}

        </div>

      )}


      <form
        onSubmit={handleAskQuestion}
        className="space-y-6"
      >

        {/* Retrieval Configuration */}

        <div className={cardStyle}>

          <h2 className="flex items-center gap-3 text-xl font-semibold text-white mb-6">

            <Settings2
              size={22}
              className="text-indigo-400"
            />

            Retrieval Configuration

          </h2>


          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            {/* Document Selection */}

            <div>

              <label className="block text-slate-400 mb-2">
                Select Document
              </label>

              <select

                value={documentId}

                onChange={(e) =>
                  setDocumentId(e.target.value)
                }

                className={inputStyle}

                disabled={loading || documentsLoading}

                required

              >

                <option value="">

                  {documentsLoading
                    ? "Loading documents..."
                    : "Choose a document"}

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

            </div>


            {/* Retrieval Strategy */}

            <div>

              <label className="block text-slate-400 mb-2">
                Retrieval Strategy
              </label>

              <select

                value={strategy}

                onChange={(e) =>
                  setStrategy(e.target.value)
                }

                className={inputStyle}

                disabled={loading}

              >

                <option value="cosine_similarity">
                  Dense Retrieval (Cosine Similarity)
                </option>

                <option value="bm25">
                  Sparse Retrieval (BM25)
                </option>

                <option value="hybrid">
                  Hybrid Retrieval (RRF)
                </option>

                <option value="hybrid_rerank">
                  Hybrid + Cross-Encoder Reranking
                </option>

              </select>

            </div>

          </div>


          {/* Chunk Configuration */}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-6">

            <div>

              <label className="block text-slate-400 mb-2">
                Chunk Size
              </label>

              <input

                type="number"

                value={chunkSize}

                onChange={(e) =>
                  setChunkSize(Number(e.target.value))
                }

                min={100}
                max={2000}

                className={inputStyle}

                disabled={loading}

                required

              />

            </div>


            <div>

              <label className="block text-slate-400 mb-2">
                Chunk Overlap
              </label>

              <input

                type="number"

                value={chunkOverlap}

                onChange={(e) =>
                  setChunkOverlap(Number(e.target.value))
                }

                min={0}

                max={chunkSize - 1}

                className={inputStyle}

                disabled={loading}

                required

              />

            </div>


            <div>

              <label className="block text-slate-400 mb-2">
                Top K
              </label>

              <input

                type="number"

                value={topK}

                onChange={(e) =>
                  setTopK(Number(e.target.value))
                }

                min={1}
                max={20}

                className={inputStyle}

                disabled={loading}

                required

              />

            </div>

          </div>

          <p className="text-sm text-slate-500 mt-4">
            Make sure the document is indexed for the selected
            chunk size and overlap.
          </p>

        </div>


        {/* Question Input */}

        <div className={cardStyle}>

          <h2 className="text-xl font-semibold text-white mb-4">
            Ask a Question
          </h2>

          <textarea

            value={question}

            onChange={(e) =>
              setQuestion(e.target.value)
            }

            placeholder="Enter your question about the selected document..."

            rows={4}

            className={inputStyle}

            disabled={loading}

            required

          />

          <div className="flex justify-end mt-4">

            <button

              type="submit"

              disabled={
                loading ||
                !documentId ||
                !question.trim()
              }

              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-6 py-3 rounded-lg"

            >

              {loading ? (

                <>

                  <Loader2
                    size={18}
                    className="animate-spin"
                  />

                  Generating Answer...

                </>

              ) : (

                <>

                  <Send size={18} />

                  Ask Question

                </>

              )}

            </button>

          </div>

        </div>

      </form>


      {/* Loading State */}

      {loading && (

        <div className={`${cardStyle} text-center`}>

          <Loader2
            size={36}
            className="animate-spin text-indigo-400 mx-auto mb-4"
          />

          <h3 className="text-lg text-white font-semibold">
            Processing your question
          </h3>

          <p className="text-slate-400 mt-2">
            Retrieving relevant chunks and generating an answer.
          </p>

        </div>

      )}


      {/* Generated Result */}

      {result && (

        <>

          {/* Generated Answer */}

          <div className={cardStyle}>

            <h2 className="flex items-center gap-3 text-xl font-semibold text-white mb-5">

              <Brain
                size={24}
                className="text-indigo-400"
              />

              Generated Answer

            </h2>

            <div className="bg-slate-950 border border-slate-800 rounded-lg p-5">

              <p className="text-slate-200 leading-relaxed whitespace-pre-wrap">

                {result.answer}

              </p>

            </div>

            <div className="flex flex-wrap gap-3 mt-4">

              <span className="bg-indigo-500/10 text-indigo-400 px-3 py-1 rounded-full text-sm">

                Model: {result.model}

              </span>

              <span className="bg-purple-500/10 text-purple-400 px-3 py-1 rounded-full text-sm">

                Strategy: {result.retrieval_strategy}

              </span>

              <span className="bg-green-500/10 text-green-400 px-3 py-1 rounded-full text-sm">

                Chunks: {result.retrieved_chunks}

              </span>

            </div>

          </div>


          {/* Performance Metrics */}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

            <div className={cardStyle}>

              <Clock
                size={22}
                className="text-indigo-400 mb-3"
              />

              <p className="text-slate-400">
                Retrieval Time
              </p>

              <h3 className="text-2xl font-bold text-white mt-2">

                {result.retrieval_time?.toFixed(3)}s

              </h3>

            </div>


            <div className={cardStyle}>

              <Brain
                size={22}
                className="text-purple-400 mb-3"
              />

              <p className="text-slate-400">
                Generation Time
              </p>

              <h3 className="text-2xl font-bold text-white mt-2">

                {result.generation_time?.toFixed(3)}s

              </h3>

            </div>


            <div className={cardStyle}>

              <Clock
                size={22}
                className="text-green-400 mb-3"
              />

              <p className="text-slate-400">
                Total Response Time
              </p>

              <h3 className="text-2xl font-bold text-white mt-2">

                {result.total_response_time?.toFixed(3)}s

              </h3>

            </div>

          </div>


          {/* Retrieved Sources */}

          <div className={cardStyle}>

            <h2 className="flex items-center gap-3 text-xl font-semibold text-white mb-5">

              <Layers
                size={22}
                className="text-indigo-400"
              />

              Retrieved Sources ({result.sources?.length || 0})

            </h2>

            <div className="space-y-4">

              {result.sources?.map((source, index) => (

                <details

                  key={index}

                  className="bg-slate-950 border border-slate-800 rounded-lg p-4"

                >

                  <summary className="cursor-pointer text-slate-200 font-medium">

                    <FileText
                      size={18}
                      className="inline mr-2 text-indigo-400"
                    />

                    Rank {index + 1} — Chunk{" "}
                    {source.metadata?.chunk_index}

                  </summary>


                  {/* Retrieval Scores */}

                  <div className="flex flex-wrap gap-3 mt-4">

                    {[
                      ["Similarity", source.similarity],
                      ["Dense Score", source.dense_score],
                      ["BM25 Score", source.bm25_score],
                      ["RRF Score", source.rrf_score],
                      ["Rerank Score", source.rerank_score]

                    ].map(([label, value]) => (

                      value != null && (

                        <span

                          key={label}

                          className="bg-slate-800 text-indigo-300 px-3 py-1 rounded-md text-sm"

                        >

                          {label}: {Number(value).toFixed(4)}

                        </span>

                      )

                    ))}

                  </div>


                  {/* Chunk Text */}

                  <div className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap break-words mt-4">

                    {source.text}

                  </div>

                </details>

              ))}

            </div>

          </div>

        </>

      )}

    </div>

  );

}

export default Playground;