import api from "./api";


// 1. Get all experiments

export const getExperiments = async () => {

  const response = await api.get("/experiments");

  return response.data;

};


// 2. Run a new experiment

export const runExperiment = async (data) => {

  const response = await api.post(
    "/experiments/run",
    data,
    {
      timeout: 300000
    }
  );

  return response.data;

};


// 3. Get experiment details

export const getExperimentDetails = async (experimentId) => {

  const response = await api.get(
    `/experiments/${experimentId}`
  );

  return response.data;

};


// 4. Compare experiments

export const compareExperiments = async (experimentIds) => {

  const response = await api.post(
    "/experiments/compare",
    {
      experiment_ids: experimentIds
    }
  );

  return response.data;

};
