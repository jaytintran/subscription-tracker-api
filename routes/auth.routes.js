import { Router } from "express";
import { signIn, signOut, signUp } from "../controllers/auth.controller.js";

const authRouter = Router();

// POST /sign-up -> sign up a new user
// POST /sign-in -> sign in an existing user
// POST /sign-out -> sign out an existing user

// Path: /api/v1/auth/... (POST)
authRouter.post("/sign-up", signUp);
authRouter.post("/sign-in", signIn);
authRouter.post("/sign-out", signOut);

export default authRouter;
