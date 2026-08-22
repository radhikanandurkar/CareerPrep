// Seeds the database with sample companies.
//
// Usage:
//   node seed/seedCompanies.js          (adds/updates sample companies)
//   node seed/seedCompanies.js --clear  (removes ALL companies, then reseeds)

import mongoose from "mongoose";
import dotenv from "dotenv";
import Company from "../models/Company.js";
import companies from "./companies.data.js";

dotenv.config();

const run = async () => {
  const shouldClear = process.argv.includes("--clear");

  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connected: ${mongoose.connection.host}`);

    if (shouldClear) {
      const { deletedCount } = await Company.deleteMany({});
      console.log(`Cleared ${deletedCount} existing companies.`);
    }

    let created = 0;
    let updated = 0;

    for (const company of companies) {
      const result = await Company.findOneAndUpdate(
        { name: company.name },
        { $set: company },
        { upsert: true, new: true, rawResult: true, runValidators: true, setDefaultsOnInsert: true }
      );

      if (result.lastErrorObject?.updatedExisting) {
        updated += 1;
      } else {
        created += 1;
      }
    }

    console.log(`Seed complete — ${created} created, ${updated} updated (${companies.length} total).`);
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

run();
