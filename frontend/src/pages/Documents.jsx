import { useEffect, useState } from "react";

import {
  FileText,
  Upload,
  RefreshCw,
  Play,
  Loader2,
} from "lucide-react";

import {
  getDocuments,
  uploadDocument,
  processDocument,
} from "../services/documentService";

function Documents() {
  const [documents, setDocuments] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [processingId, setProcessingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function fetchDocuments() {
    try {
      setLoading(true);
      setError("");

      const data = await getDocuments();

      setDocuments(data);
    } catch (err) {
      setError("Unable to fetch documents.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

 useEffect(() => {

  let active = true;

  async function initializeDocuments() {

    try {

      const data = await getDocuments();

      if (active) {
        setDocuments(data);
      }

    } catch (err) {

      if (active) {
        setError("Unable to fetch documents.");
        console.error(err);
      }

    } finally {

      if (active) {
        setLoading(false);
      }

    }

  }

  initializeDocuments();

  return () => {
    active = false;
  };

}, []);

  async function handleUpload() {
    setError("");
    setSuccess("");

    if (!selectedFile) {
      setError("Please select a PDF file.");
      return;
    }

    if (!selectedFile.name.toLowerCase().endsWith(".pdf")) {
      setError("Only PDF files are supported here.");
      return;
    }

    try {
      setUploading(true);

      await uploadDocument(selectedFile);

      setSuccess("Document uploaded successfully.");

      setSelectedFile(null);

      await fetchDocuments();
    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Document upload failed."
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleProcess(documentId) {
    try {
      setProcessingId(documentId);
      setError("");
      setSuccess("");

      const result = await processDocument(documentId);

      setSuccess(
        `Document processed successfully. ${
          result.total_chunks
        } chunks generated.`
      );

      await fetchDocuments();
    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Document processing failed."
      );
    } finally {
      setProcessingId(null);
    }
  }

  return (
    <div className="space-y-8">

      {/* Page Header */}

      <div className="flex items-center justify-between">

        <div>
          <h1 className="text-3xl font-bold text-white">
            Documents
          </h1>

          <p className="mt-2 text-slate-400">
            Upload and process documents for your RAG pipeline.
          </p>
        </div>

        <button
          onClick={fetchDocuments}
          disabled={loading || uploading || processingId !== null}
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

      {/* Messages */}

      {error && (
        <div className="rounded-xl border border-red-800
        bg-red-950/40 p-4 text-red-400">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-xl border border-green-800
        bg-green-950/40 p-4 text-green-400">
          {success}
        </div>
      )}

      {/* Upload Section */}

      <div className="rounded-xl border border-slate-800
      bg-slate-900 p-6">

        <h2 className="text-xl font-semibold text-white">
          Upload Document
        </h2>

        <p className="mt-2 text-sm text-slate-400">
          Select a PDF document to add to your workspace.
        </p>

        <div className="mt-6 flex flex-col items-center
        rounded-xl border-2 border-dashed
        border-slate-700 p-10">

          <Upload
            size={42}
            className="mb-4 text-indigo-400"
          />

          <input
            type="file"
            accept=".pdf,application/pdf"
            disabled={uploading || processingId !== null}
            onChange={(event) =>
              setSelectedFile(event.target.files[0] || null)
            }
            className="text-sm text-slate-300
            file:mr-4 file:rounded-lg file:border-0
            file:bg-indigo-600 file:px-4 file:py-2
            file:text-white"
          />

          {selectedFile && (
            <p className="mt-4 text-sm text-slate-400">
              Selected: {selectedFile.name}
            </p>
          )}

          <button
            onClick={handleUpload}
            disabled={
              uploading ||
              !selectedFile ||
              processingId !== null
            }
            className="mt-6 flex items-center gap-2
            rounded-lg bg-indigo-600 px-6 py-3
            text-white hover:bg-indigo-500
            disabled:opacity-50"
          >

            {uploading ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Upload size={18} />
            )}

            {uploading ? "Uploading..." : "Upload PDF"}

          </button>

        </div>

      </div>

      {/* Document List */}

      <div className="rounded-xl border border-slate-800
      bg-slate-900 p-6">

        <h2 className="text-xl font-semibold text-white">
          Uploaded Documents
        </h2>

        <p className="mt-2 text-sm text-slate-400">
          Total documents: {documents.length}
        </p>

        {loading ? (
          <p className="py-10 text-center text-slate-400">
            Loading documents...
          </p>
        ) : documents.length === 0 ? (
          <p className="py-10 text-center text-slate-400">
            No documents uploaded yet.
          </p>
        ) : (
          <div className="mt-6 overflow-x-auto">

            <table className="w-full text-left text-sm">

              <thead className="border-b border-slate-800
              text-slate-400">

                <tr>
                  <th className="p-3">ID</th>
                  <th className="p-3">Filename</th>
                  <th className="p-3">Type</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Action</th>
                </tr>

              </thead>

              <tbody>

                {documents.map((document) => (
                  <tr
                    key={document.id}
                    className="border-b border-slate-800
                    text-slate-300 hover:bg-slate-800/50"
                  >

                    <td className="p-3">
                      #{document.id}
                    </td>

                    <td className="p-3">
                      <div className="flex items-center gap-3">

                        <FileText
                          size={20}
                          className="text-indigo-400"
                        />

                        {document.filename}

                      </div>
                    </td>

                    <td className="p-3">
                      {document.file_type}
                    </td>

                    <td className="p-3">
                      <span className="rounded-full
                      bg-slate-800 px-3 py-1
                      text-xs text-slate-300">
                        {document.status}
                      </span>
                    </td>

                    <td className="p-3">

                      <button
                        onClick={() =>
                          handleProcess(document.id)
                        }
                        disabled={
                          processingId !== null || uploading
                        }
                        className="flex items-center gap-2
                        rounded-lg bg-indigo-600/20
                        px-4 py-2 text-indigo-400
                        hover:bg-indigo-600/30
                        disabled:opacity-50"
                      >

                        {processingId === document.id ? (
                          <Loader2
                            size={16}
                            className="animate-spin"
                          />
                        ) : (
                          <Play size={16} />
                        )}

                        {processingId === document.id
                          ? "Processing..."
                          : "Process"}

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

export default Documents;