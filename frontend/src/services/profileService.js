import api from "./api";

// Fetch the logged-in student's full profile.
export const getMyProfile = async () => {
  const { data } = await api.get("/profile/me");
  return data;
};

// Save profile changes (partial payload — only changed fields need to be sent).
export const updateMyProfile = async (payload) => {
  const { data } = await api.put("/profile/me", payload);
  return data;
};
