import api from "./api";

// Fetch questions for a given interview category + difficulty.
export const getInterviewQuestions = async (category, difficulty) => {
  const { data } = await api.get(`/interview/questions/${category}/${difficulty}`);
  return data;
};

// Submit a completed mock interview session for the logged-in student.
export const submitInterviewResult = async (payload) => {
  const { data } = await api.post("/interview/results", payload);
  return data;
};

// Get the logged-in student's past mock interview results.
export const getMyInterviewResults = async () => {
  const { data } = await api.get("/interview/results");
  return data;
};
