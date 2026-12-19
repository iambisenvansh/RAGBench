import api from "./api";

export async function getDocuments() {
  const response = await api.get("/api/documents");

  return response.data;
}

export async function uploadDocument(file) {
  const formData = new FormData();

  formData.append("file", file);

  const response = await api.post(
    "/api/documents/upload",
    formData
  );

  return response.data;
}

export async function processDocument(documentId) {
  const response = await api.post(
    `/rag/process/${documentId}`
  );

  return response.data;
}