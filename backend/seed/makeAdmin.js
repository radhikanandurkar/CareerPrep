// Promotes an existing registered user to the "admin" role, for testing the
// admin-only endpoints. Register the account normally through the app first
// (POST /api/auth/register) — this script only flips its role field on the
// existing User document; it never creates a separate admin account or
// authentication system.
//
// Usage:
//   node seed/makeAdmin.js student@example.com

import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "../models/User.js";

dotenv.config();

const run = async () => {
  const email = process.argv[2];

  if (!email) {
    console.log("Usage: node seed/makeAdmin.js <email>");
    process.exitCode = 1;
    return;
  }

  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connected: ${mongoose.connection.host}`);

    const user = await User.findOneAndUpdate(
      { email: email.trim().toLowerCase() },
      { $set: { role: "admin" } },
      { new: true }
    );

    if (!user) {
      console.log(`No user found with email "${email}". Register the account first, then run this script.`);
      process.exitCode = 1;
      return;
    }

    console.log(`${user.email} is now an admin.`);
  } catch (error) {
    console.error("Failed to promote user:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

run();
