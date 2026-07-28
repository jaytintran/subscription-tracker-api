import { Router } from "express";
import authorize from "../middlewares/auth.middleware.js";
import { adminOnly } from "../middlewares/admin.middleware.js";
import {
  cancelSubscription,
  createSubscription,
  deleteSubscription,
  getAllSubscriptions,
  getSubscription,
  getUserSubscriptions,
  updateSubscription,
} from "../controllers/subscription.controller.js";

const subscriptionRouter = Router();

/* 

Mounted at:
app.use("/subscriptions", subscriptionRouter);

Routes:
subscriptionRouter.get("/", getAllSubscriptions);     // GET /subscriptions
subscriptionRouter.get("/:id", getSubscription);       // GET /subscriptions/123
subscriptionRouter.post("/", createSubscription);      // POST /subscriptions
subscriptionRouter.put("/:id", updateSubscription);    // PUT /subscriptions/123
subscriptionRouter.delete("/:id", deleteSubscription); // DELETE /subscriptions/123

*/

/*

The authorize middleware protects routes that require a logged-in user.

Execution flow:

Client Request
      │
      ▼
authorize
      │
      ├── Verify JWT token
      ├── Decode token payload
      ├── Find user in database
      ├── Attach user document to req.user
      │
      ├── Authentication failed?
      │      │
      │      ├── Yes → Return 401 Unauthorized
      │      └── No
      ▼
Controller

The controller can safely access req.user because it was attached
by the authorize middleware before next() was called.

*/

subscriptionRouter.get("/", authorize, adminOnly, getAllSubscriptions);
subscriptionRouter.get("/:id", authorize, adminOnly, getSubscription);

// Express executes route handlers from left to right.
// authorize runs before the controller.
// It verifies the JWT, finds the authenticated user,
// attaches the user document to req.user, then calls next().
// If authentication fails, it returns 401 Unauthorized and
// the controller is never executed.
subscriptionRouter.post("/", authorize, createSubscription);

subscriptionRouter.put("/:id", authorize, updateSubscription);

subscriptionRouter.delete("/:id", authorize, deleteSubscription);

subscriptionRouter.get("/user/:id", authorize, getUserSubscriptions);

subscriptionRouter.put("/:id/cancel", authorize, cancelSubscription);

subscriptionRouter.get("/upcoming-renewals", authorize, (req, res) => {
  res.send({ title: "GET all subscriptions with upcoming renewals" });
});

export default subscriptionRouter;
