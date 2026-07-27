import mongoose from "mongoose";
import User from "../models/user.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { JWT_SECRET, JWT_EXPIRES_IN } from "../config/env.js";

/* 

What is a Mongoose Transaction?
- A Mongoose transaction is a way to group multiple database operations into a single all-or-nothing unit of work.

What is a Session Created by Mongoose?
- It is a database session, not a user session in this context. Think of it as a temporary conversation with MongoDB. 
- Every operation that belongs to the same transaction must use the same session.

In short:
- A transaction guarantees that a group of database operations either all succeed or all fail together.
- mongoose.startSession() creates a database session, which is the context MongoDB uses to associate operations with the same transaction.
- You pass { session } to every query that should participate in the transaction.
- After the operations finish, you either commitTransaction() to save them or abortTransaction() to roll them back, and then endSession() to clean up the session.

*/

export const signUp = async (req, res, next) => {
  // Start a new MongoDB session (used for database transactions - grouping multiple operations into a single all-or-nothing unit of work)
  const session = await mongoose.startSession();

  // Begin the transaction so all database operations are grouped together and either all succeed or all fail
  session.startTransaction();

  try {
    // ===== 1. Get user input from the request body =====
    // req.body is an object that contains the data from the client (POST request)
    const { name, email, password } = req.body;

    // ===== 2. Check if a user with the same email already exists =====
    const isUserExisting = await User.findOne({ email });

    // If the email is already registered, throw an error
    if (isUserExisting) {
      const error = new Error("User already exists");
      error.statusCode = 409;
      throw error;
    } else {
      // ===== 3. Hash the user's password =====

      // Generate a random salt to make password hashes more secure
      const salt = await bcrypt.genSalt(10);

      // Hash the password together with the generated salt
      const hashedPassword = await bcrypt.hash(password, salt);

      // ===== 4. Create and save the new user =====

      // Create the user inside the current transaction
      // User.create() returns an array because we're passing an array of documents
      const newUsers = await User.create(
        [
          {
            name,
            email,
            password: hashedPassword, // Store the hashed password, never the plain password
          },
        ],
        { session }, // Associate this operation with the transaction
      );

      // ===== 5. Generate a JWT for authentication =====

      // Create a signed token containing the user's ID
      // The token can later be used to verify the user's identity
      const token = jwt.sign({ userId: newUsers[0]._id }, JWT_SECRET, {
        expiresIn: JWT_EXPIRES_IN, // Token expiration time
      });

      // ===== 6. Commit the transaction =====

      // Permanently save all changes made during the transaction
      await session.commitTransaction();

      // Close the session since it's no longer needed
      session.endSession();

      // ===== 7. Send a success response =====
      res.status(201).json({
        success: true,
        message: "User created successfully",
        data: {
          token, // JWT for immediate authentication
          user: newUsers[0], // Newly created user document
        },
      });
    }
  } catch (error) {
    // ===== 8. Handle any errors =====

    // Undo all database changes made during the transaction
    await session.abortTransaction();

    // Close the session to free resources
    session.endSession();

    // Pass the error to Express's global error-handling middleware
    next(error);
  }
};

export const signIn = async (req, res, next) => {
  try {
    // ===== 1. Get user input from the request body =====
    const { email, password } = req.body;

    // ===== 2. Check if a user with the provided email exists =====
    const user = await User.findOne({ email });

    // If user does not exist, throw an error
    if (!user) {
      const error = new Error("User is not found");
      error.statusCode = 404;
      throw error;
    }

    // ===== 3. Compare the entered password with the hashed password in the database =====
    const isPasswordCorrect = await bcrypt.compare(password, user.password);

    // If the password is incorrect, throw an error
    if (!isPasswordCorrect) {
      const error = new Error("Email or password is incorrect");
      error.statusCode = 401; // 401: Unauthorized
      throw error;
    }

    // ===== 4. Generate a JWT for authentication =====
    const token = jwt.sign({ userId: user._id }, JWT_SECRET, {
      expiresIn: JWT_EXPIRES_IN,
    });

    // ===== 5. Send a success response =====
    res.status(200).json({
      success: true,
      message: "User signed in successfully",
      data: {
        token,
        user,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const signOut = async (req, res, next) => {};
