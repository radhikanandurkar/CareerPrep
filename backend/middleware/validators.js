import { body, validationResult } from "express-validator";

// Collects express-validator errors and responds with a 400 + message list.
// Kept in the same shape as the rest of the API's error responses
// ({ message }) so the frontend's existing error handling just works.
export const validate = (req, res, next) => {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const messages = result.array({ onlyFirstError: true }).map((e) => e.msg);
    return res.status(400).json({ message: messages[0], errors: messages });
  }
  next();
};

export const registerValidationRules = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Full name is required")
    .isLength({ min: 2, max: 80 })
    .withMessage("Full name must be between 2 and 80 characters"),

  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Enter a valid email address")
    .normalizeEmail(),

  body("password")
    .notEmpty()
    .withMessage("Password is required")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters")
    .matches(/[A-Za-z]/)
    .withMessage("Password must contain at least one letter")
    .matches(/[0-9]/)
    .withMessage("Password must contain at least one number"),

  body("collegeName")
    .trim()
    .notEmpty()
    .withMessage("College name is required")
    .isLength({ min: 2, max: 120 })
    .withMessage("College name must be between 2 and 120 characters"),

  body("branch")
    .trim()
    .notEmpty()
    .withMessage("Branch is required"),

  body("graduationYear")
    .notEmpty()
    .withMessage("Graduation year is required")
    .isInt({ min: 2000, max: 2100 })
    .withMessage("Enter a valid graduation year")
    .toInt(),
];

export const loginValidationRules = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Enter a valid email address")
    .normalizeEmail(),

  body("password").notEmpty().withMessage("Password is required"),
];
