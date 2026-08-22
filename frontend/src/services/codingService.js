import api from "./api";

// Strips empty/undefined values so the query string stays clean
const cleanParams = (params = {}) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ""));

export const getCodingProblems = async (params = {}) => {
  const { data } = await api.get("/coding", { params: cleanParams(params) });
  return data;
};

export const getCodingProblemById = async (id) => {
  const { data } = await api.get(`/coding/${id}`);
  return data;
};

export const getCodingFilterOptions = async () => {
  const { data } = await api.get("/coding/meta/filters");
  return data;
};

// ---------- Coding progress (logged-in student) ----------

export const markProblemSolved = async (id) => {
  const { data } = await api.post(`/coding/${id}/solve`);
  return data;
};

export const unmarkProblemSolved = async (id) => {
  const { data } = await api.delete(`/coding/${id}/solve`);
  return data;
};

export const checkProblemSolved = async (id) => {
  const { data } = await api.get(`/coding/${id}/solved`);
  return data;
};

export const getSolvedProblems = async () => {
  const { data } = await api.get("/coding/progress");
  return data;
};
