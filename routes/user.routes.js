import { Router } from "express";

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

userRouter.get("/", (req, res) => {
  res.send({ title: "GET all users" });
});

userRouter.get("/:id", (req, res) => {
  res.send({ title: "GET a specific user's details" });
});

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
