import api from "./api";

export const askQuestion = async (data) => {

  const response = await api.post(
    "/rag/ask",
    data
  );

  return response.data;
};

export const searchChunks = async (data) => {

  const response = await api.post(
    "/rag/search",
    data
  );

  return response.data;
};