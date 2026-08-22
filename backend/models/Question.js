import mongoose from "mongoose";

export const APTITUDE_CATEGORIES = ["Quantitative", "Logical Reasoning", "Verbal", "Data Interpretation"];
export const APTITUDE_DIFFICULTIES = ["Easy", "Medium", "Hard"];

const optionSchema = new mongoose.Schema(
  {
    label: { type: String, enum: ["A", "B", "C", "D"], required: true },
    text: { type: String, required: true, trim: true },
  },
  { _id: false }
);

// One MCQ. `passage` carries the shared data/table context for Data
// Interpretation questions (plain text — no image support needed) and is
// left blank for the other categories.
const questionSchema = new mongoose.Schema(
  {
    category: { type: String, enum: APTITUDE_CATEGORIES, required: true, index: true },
    difficulty: { type: String, enum: APTITUDE_DIFFICULTIES, required: true, index: true },
    passage: { type: String, trim: true, default: "" },
    questionText: { type: String, required: true, trim: true },
    options: {
      type: [optionSchema],
      validate: {
        validator: (v) => v.length === 4 && new Set(v.map((o) => o.label)).size === 4,
        message: "A question needs exactly 4 options labelled A–D",
      },
    },
    correctOption: { type: String, enum: ["A", "B", "C", "D"], required: true },
    explanation: { type: String, trim: true, default: "" },
    marks: { type: Number, default: 1, min: 1 },
    tags: [{ type: String, trim: true }],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

questionSchema.index({ category: 1, difficulty: 1, isActive: 1 });

const Question = mongoose.model("Question", questionSchema);

export default Question;
