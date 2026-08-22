import api from "./api";

export const getAptitudeMeta = async () => {
  const { data } = await api.get("/aptitude/meta");
  return data;
};

export const startTest = async ({ category, difficulty, numQuestions, durationMinutes }) => {
  const { data } = await api.post("/aptitude/tests", { category, difficulty, numQuestions, durationMinutes });
  return data;
};

export const getTest = async (id) => {
  const { data } = await api.get(`/aptitude/tests/${id}`);
  return data;
};

export const saveAnswer = async (id, payload) => {
  const { data } = await api.patch(`/aptitude/tests/${id}/answer`, payload);
  return data;
};

export const submitTest = async (id, answers = []) => {
  const { data } = await api.post(`/aptitude/tests/${id}/submit`, { answers });
  return data;
};

export const getResult = async (id) => {
  const { data } = await api.get(`/aptitude/tests/${id}/result`);
  return data;
};

export const getTestHistory = async (params = {}) => {
  const { data } = await api.get("/aptitude/tests", { params });
  return data;
};
