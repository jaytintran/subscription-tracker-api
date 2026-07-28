import { Router } from "express";
import { getUser, getUsers } from "../controllers/user.controller.js";

import authorize from "../middlewares/auth.middleware.js";
import { adminOnly } from "../middlewares/admin.middleware.js";

const userRouter = Router();

/* 

Mounted at:
app.use("/users", userRouter);

userRouter.get("/", getAllUsers);          // GET /users -> get all users
userRouter.get("/:id", getUserById);       // GET /users/123 -> get a specific user
userRouter.post("/", createUser);          // POST /users -> create a new user
userRouter.put("/:id", updateUserById);    // PUT /users/123 -> update a specific user
userRouter.delete("/:id", deleteUserById); // DELETE /users/123 -> delete a specific user

*/

// This is one of the core ideas of Express. The reason authorize "has to be in the middle" is because Express executes functions from left to right.

/*

  Express processes route handlers from left to right.

  Flow:

  Client Request
        ↓
  authorize(req, res, next)   // Check if the user is authenticated
        ↓
  next() called?
        │
     Yes│                No
        ▼                 ▼
  getUser()         Return 401 Unauthorized
        ↓ 
  Send Response

  The controller (getUser) only runs if the authorize middleware
  We can keep chaining how many function/middleware as we want as long as they all have the next() function
  Which allows the request to continue by calling next().

*/

// ================ PROTECTED ROUTES:

userRouter.get("/", authorize, adminOnly, getUsers);

userRouter.get("/:id", authorize, adminOnly, getUser);

// ================ PUBLIC ROUTES:

userRouter.post("/", (req, res) => {
  res.send({ title: "CREATE a new user" });
});

userRouter.put("/:id", (req, res) => {
  res.send({ title: "UPDATE a specific user by id" });
});

userRouter.delete("/:id", (req, res) => {
  res.send({ title: "DELETE a specific user by id" });
});

export default userRouter;
