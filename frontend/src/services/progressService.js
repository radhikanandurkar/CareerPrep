import api from "./api";

export const getMyProgress = async () => {
  const { data } = await api.get("/progress/me");
  return data;
};
