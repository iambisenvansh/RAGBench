import api from "./api";

export const getDatasets = async () => {
  const response = await api.get("/api/datasets");
  return response.data;
};

export const createDataset = async (data) => {
  const response = await api.post("/api/datasets", data);
  return response.data;
};

export const getQuestions = async (datasetId) => {
  const response = await api.get(
    `/api/datasets/${datasetId}/questions`
  );
  return response.data;
};

export const addQuestion = async (datasetId, data) => {
  const response = await api.post(
    `/api/datasets/${datasetId}/questions`,
    data
  );
  return response.data;
};