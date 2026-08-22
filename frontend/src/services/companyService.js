import api from "./api";

// Strips empty/undefined values so the query string stays clean
const cleanParams = (params = {}) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ""));

export const getCompanies = async (params = {}) => {
  const { data } = await api.get("/companies", { params: cleanParams(params) });
  return data;
};

export const getCompanyById = async (id) => {
  const { data } = await api.get(`/companies/${id}`);
  return data;
};

export const getFilterOptions = async () => {
  const { data } = await api.get("/companies/meta/filters");
  return data;
};
