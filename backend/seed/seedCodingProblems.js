// Seeds the database with sample coding problems.
//
// Usage:
//   node seed/seedCodingProblems.js          (adds/updates sample problems)
//   node seed/seedCodingProblems.js --clear  (removes ALL coding problems, then reseeds)

import mongoose from "mongoose";
import dotenv from "dotenv";
import CodingProblem from "../models/CodingProblem.js";
import codingProblems from "./codingProblems.data.js";

dotenv.config();

const run = async () => {
  const shouldClear = process.argv.includes("--clear");

  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connected: ${mongoose.connection.host}`);

    if (shouldClear) {
      const { deletedCount } = await CodingProblem.deleteMany({});
      console.log(`Cleared ${deletedCount} existing coding problems.`);
    }

    let created = 0;
    let updated = 0;

    for (const problem of codingProblems) {
  const slug = problem.title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  const problemData = {
    ...problem,
    slug,
  };

  const result = await CodingProblem.findOneAndUpdate(
    { title: problem.title },
    { $set: problemData },
    {
      upsert: true,
      new: true,
      rawResult: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    }
  );

      if (result.lastErrorObject?.updatedExisting) {
        updated += 1;
      } else {
        created += 1;
      }
    }

    console.log(`Seed complete — ${created} created, ${updated} updated (${codingProblems.length} total).`);
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

run();
