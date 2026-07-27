import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "User name is required"],
      trim: true,
      minLength: 3,
      maxLength: 50,
    },
    email: {
      type: String,
      required: [true, "User email is required"],
      trim: true,
      unique: true,
      lowercase: true,
      match: [
        /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
        "Please provide a valid email",
      ],
      minLength: 5,
      maxLength: 150,
    },
    password: {
      type: String,
      required: [true, "User password is required"],
      minLength: 6,
      maxLength: 100,
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
  },
  { timestamps: true },
);

// Schema = blueprint (defines document structure and validation rules).
// Model = interface built from the schema to perform CRUD operations on the "users" collection.
// Create a User model from the schema to interact with the "users" collection.
const User = mongoose.model("User", userSchema);

export default User;
