import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter a valid email address"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: 6,
      select: false,
    },
    role: {
      type: String,
      enum: ["student", "admin"],
      default: "student",
    },
    collegeName: {
      type: String,
      required: [true, "College name is required"],
      trim: true,
    },
    branch: {
      type: String,
      required: [true, "Branch is required"],
      trim: true,
    },
    graduationYear: {
      type: Number,
      required: [true, "Graduation year is required"],
      min: [2000, "Enter a valid graduation year"],
      max: [2100, "Enter a valid graduation year"],
    },

    // ---- Profile page fields ----
    // All optional so existing accounts (created before the Profile page
    // existed) keep working unchanged and simply start with these empty.
    phone: { type: String, trim: true, default: "" },
    avatar: { type: String, trim: true, default: "" }, // image URL, or "" for the initials avatar already used in the navbar
    academicYear: { type: String, trim: true, default: "" }, // e.g. "3rd Year"
    skills: { type: [String], default: [] },
    github: { type: String, trim: true, default: "" },
    linkedin: { type: String, trim: true, default: "" },
  },
  { timestamps: true }
);

// Hash password before saving
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare entered password with hashed password
userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model("User", userSchema);

export default User;
