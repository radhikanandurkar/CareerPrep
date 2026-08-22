import api from "./api";

// Fetch the logged-in student's saved resume. Rejects with a 404 response
// when the account has no resume yet — callers should treat that as "no
// resume saved", not as a hard failure.
export const getMyResume = async () => {
  const { data } = await api.get("/resume/me");
  return data;
};

// Creates the resume for the first time.
export const createResume = async (payload) => {
  const { data } = await api.post("/resume/me", payload);
  return data;
};

// Updates the existing resume.
export const updateResume = async (payload) => {
  const { data } = await api.put("/resume/me", payload);
  return data;
};
