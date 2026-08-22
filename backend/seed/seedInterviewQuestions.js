// Seeds the database with the Mock Interview question bank.
//
// Usage:
//   node seed/seedInterviewQuestions.js          (adds/updates sample questions)
//   node seed/seedInterviewQuestions.js --clear  (removes ALL interview questions, then reseeds)

import mongoose from "mongoose";
import dotenv from "dotenv";
import InterviewQuestion from "../models/InterviewQuestion.js";
import questions from "./interviewQuestions.data.js";

dotenv.config();

const run = async () => {
  const shouldClear = process.argv.includes("--clear");

  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connected: ${mongoose.connection.host}`);

    if (shouldClear) {
      const { deletedCount } = await InterviewQuestion.deleteMany({});
      console.log(`Cleared ${deletedCount} existing interview questions.`);
    }

    let created = 0;
    let updated = 0;

    for (const question of questions) {
      const result = await InterviewQuestion.findOneAndUpdate(
        { category: question.category, difficulty: question.difficulty, question: question.question },
        { $set: question },
        { upsert: true, new: true, rawResult: true, runValidators: true, setDefaultsOnInsert: true }
      );

      if (result.lastErrorObject?.updatedExisting) {
        updated += 1;
      } else {
        created += 1;
      }
    }

    console.log(`Seed complete — ${created} created, ${updated} updated (${questions.length} total).`);
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

run();
