import api from "./api";

// Strips empty/undefined values so query strings stay clean
const cleanParams = (params = {}) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ""));

// ---------- Admin overview ----------
export const getAdminStats = async () => {
  const { data } = await api.get("/admin/stats");
  return data;
};

// ---------- Companies (admin management) ----------
// Read endpoint is the same public listing the Companies page uses —
// reused as-is, just called from the admin panel with its own params.
export const adminGetCompanies = async (params = {}) => {
  const { data } = await api.get("/companies", { params: cleanParams(params) });
  return data;
};
export const adminCreateCompany = async (payload) => {
  const { data } = await api.post("/companies", payload);
  return data;
};
export const adminUpdateCompany = async (id, payload) => {
  const { data } = await api.put(`/companies/${id}`, payload);
  return data;
};
export const adminDeleteCompany = async (id) => {
  const { data } = await api.delete(`/companies/${id}`);
  return data;
};

// ---------- Aptitude questions (admin management) ----------
export const adminGetAptitudeQuestions = async (params = {}) => {
  const { data } = await api.get("/aptitude/questions", { params: cleanParams(params) });
  return data;
};
export const adminCreateAptitudeQuestion = async (payload) => {
  const { data } = await api.post("/aptitude/questions", payload);
  return data;
};
export const adminUpdateAptitudeQuestion = async (id, payload) => {
  const { data } = await api.put(`/aptitude/questions/${id}`, payload);
  return data;
};
export const adminDeleteAptitudeQuestion = async (id) => {
  const { data } = await api.delete(`/aptitude/questions/${id}`);
  return data;
};

// ---------- Coding problems (admin management) ----------
// Reuses the same public listing endpoint the Coding page uses.
export const adminGetCodingProblems = async (params = {}) => {
  const { data } = await api.get("/coding", { params: cleanParams(params) });
  return data;
};
export const adminCreateCodingProblem = async (payload) => {
  const { data } = await api.post("/coding", payload);
  return data;
};
export const adminUpdateCodingProblem = async (id, payload) => {
  const { data } = await api.put(`/coding/${id}`, payload);
  return data;
};
export const adminDeleteCodingProblem = async (id) => {
  const { data } = await api.delete(`/coding/${id}`);
  return data;
};

// ---------- Interview questions (admin management) ----------
export const adminGetInterviewQuestions = async (params = {}) => {
  const { data } = await api.get("/interview/questions", { params: cleanParams(params) });
  return data;
};
export const adminCreateInterviewQuestion = async (payload) => {
  const { data } = await api.post("/interview/questions", payload);
  return data;
};
export const adminUpdateInterviewQuestion = async (id, payload) => {
  const { data } = await api.put(`/interview/questions/${id}`, payload);
  return data;
};
export const adminDeleteInterviewQuestion = async (id) => {
  const { data } = await api.delete(`/interview/questions/${id}`);
  return data;
};
