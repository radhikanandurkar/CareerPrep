export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const isValidEmail = (value) => EMAIL_REGEX.test(String(value).trim());

// 0-4 strength score based on length and character variety.
export const getPasswordStrength = (password) => {
  if (!password) return 0;
  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 10) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/[0-9]/.test(password) && /[^A-Za-z0-9]/.test(password)) score += 1;
  return Math.min(score, 4);
};

export const passwordStrengthLabel = (score) => {
  if (score <= 1) return { label: "Weak", className: "filled-weak" };
  if (score <= 2) return { label: "Fair", className: "filled-fair" };
  return { label: "Strong", className: "filled-strong" };
};
