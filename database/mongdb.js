import mongoose from "mongoose";
import { DB_URI, NODE_ENV } from "../config/env.js";

if (!DB_URI) {
  throw new Error("DB_URI is not defined");
}

export async function connectDB() {
  try {
    await mongoose.connect(DB_URI);
    console.log(`Connected to MongoDB at: ${NODE_ENV}`);
  } catch (error) {
    console.error("Failed to connect to MongoDB:", error);
    process.exit(1);
  }
}
