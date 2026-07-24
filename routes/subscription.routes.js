import { Router } from "express";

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

subscriptionRouter.get("/", (req, res) => {
  res.send({ title: "GET all subscriptions" });
});
subscriptionRouter.get("/:id", (req, res) => {
  res.send({ title: "GET a specific subscription's details" });
});
subscriptionRouter.post("/", (req, res) => {
  res.send({ title: "CREATE a subscription" });
});
subscriptionRouter.put("/:id", (req, res) => {
  res.send({ title: "UPDATE a specific subscription" });
});
subscriptionRouter.delete("/:id", (req, res) => {
  res.send({ title: "DELETE a specific subscription" });
});

subscriptionRouter.get("/user/:id", (req, res) => {
  res.send({ title: "GET all subscriptions of a specific user" });
});

subscriptionRouter.put("/:id/cancel", (req, res) => {
  res.send({ title: "CANCEL a specific subscription" });
});

subscriptionRouter.get("/upcoming-renewals", (req, res) => {
  res.send({ title: "GET all subscriptions with upcoming renewals" });
});

export default subscriptionRouter;
