// Seeds the database with the aptitude question bank.
//
// Usage:
//   node seed/seedQuestions.js          (adds/updates sample questions)
//   node seed/seedQuestions.js --clear  (removes ALL questions, then reseeds)

import mongoose from "mongoose";
import dotenv from "dotenv";
import Question from "../models/Question.js";
import questions from "./questions.data.js";

dotenv.config();

const run = async () => {
  const shouldClear = process.argv.includes("--clear");

  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connected: ${mongoose.connection.host}`);

    if (shouldClear) {
      const { deletedCount } = await Question.deleteMany({});
      console.log(`Cleared ${deletedCount} existing questions.`);
    }

    let created = 0;
    let updated = 0;

    for (const question of questions) {
      const result = await Question.findOneAndUpdate(
        { category: question.category, difficulty: question.difficulty, questionText: question.questionText },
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
