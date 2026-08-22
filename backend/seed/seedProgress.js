// Seeds realistic demo progress data for every existing student so the
// dashboard has something to show right after signup/login. Real usage
// (aptitude tests, solved problems, mock interviews, resume edits) should
// update these documents through the app instead of this script.
//
// Usage:
//   node seed/seedProgress.js          (fills in progress for students who don't have any)
//   node seed/seedProgress.js --reset  (overwrites progress for ALL students with fresh demo data)

import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "../models/User.js";
import Progress from "../models/Progress.js";

dotenv.config();

const daysAgo = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
};

const buildDemoProgress = (userId) => {
  const activity = [
    { type: "coding", title: "Solved 'Binary Tree Zigzag Traversal'", detail: "Medium · Trees", date: daysAgo(0) },
    { type: "aptitude", title: "Completed Quant mock test #6", detail: "Score: 78%", date: daysAgo(1) },
    { type: "interview", title: "Mock interview with Priya (SDE-1 track)", detail: "Score: 74%", date: daysAgo(2) },
    { type: "resume", title: "Updated resume summary & projects section", detail: "", date: daysAgo(3) },
    { type: "coding", title: "Solved 'Merge Intervals'", detail: "Medium · Arrays", date: daysAgo(3) },
    { type: "streak", title: "5-day practice streak reached", detail: "", date: daysAgo(4) },
    { type: "coding", title: "Solved 'Valid Parentheses'", detail: "Easy · Stacks", date: daysAgo(6) },
  ];

  return {
    user: userId,
    aptitude: {
      quant: 78,
      logical: 65,
      verbal: 71,
      testsTaken: 9,
      lastTestDate: daysAgo(1),
    },
    coding: {
      totalProblems: 300,
      easySolved: 58,
      mediumSolved: 34,
      hardSolved: 6,
      lastSolvedDate: daysAgo(0),
    },
    mockInterviews: {
      averageScore: 74,
      history: [
        { date: daysAgo(21), score: 62, type: "HR" },
        { date: daysAgo(14), score: 68, type: "Technical" },
        { date: daysAgo(7), score: 71, type: "Technical" },
        { date: daysAgo(2), score: 74, type: "Technical" },
      ],
    },
    resume: {
      score: 82,
      atsScore: 76,
      lastUpdated: daysAgo(3),
    },
    streak: {
      current: 5,
      longest: 12,
      lastActivityDate: daysAgo(0),
    },
    activity,
    readinessHistory: [
      { date: daysAgo(21), value: 48 },
      { date: daysAgo(14), value: 55 },
      { date: daysAgo(7), value: 63 },
      { date: daysAgo(2), value: 69 },
    ],
  };
};

const run = async () => {
  const shouldReset = process.argv.includes("--reset");

  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connected: ${mongoose.connection.host}`);

    const users = await User.find({}, "_id name");
    if (!users.length) {
      console.log("No users found — register a student account first.");
      return;
    }

    let created = 0;
    let updated = 0;
    let skipped = 0;

    for (const user of users) {
      const existing = await Progress.findOne({ user: user._id });

      if (existing && !shouldReset) {
        skipped += 1;
        continue;
      }

      const demo = buildDemoProgress(user._id);

      if (existing) {
        await Progress.findOneAndUpdate({ user: user._id }, { $set: demo }, { runValidators: true });
        updated += 1;
      } else {
        await Progress.create(demo);
        created += 1;
      }
    }

    console.log(`Seed complete — ${created} created, ${updated} updated, ${skipped} skipped (${users.length} students total).`);
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

run();
