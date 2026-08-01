import Subscription from "../models/subscription.model.js";
import workflowClient from "../config/upstash.js";
import { SERVER_URL } from "../config/env.js";

export const getAllSubscriptions = async (req, res, next) => {
  try {
    const subscriptions = await Subscription.find();
    res.status(200).json({ success: true, data: subscriptions });
  } catch (error) {
    next(error);
  }
};

export const getSubscription = async (req, res, next) => {
  try {
    const subscription = await Subscription.findById(req.params.id);

    if (!subscription) {
      const error = new Error("Subscription not found");
      error.statusCode = 404;
      throw error;
    }

    if (
      subscription.user.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      const error = new Error("Forbidden");
      error.status = 403;
      throw error;
    }

    res.status(200).json({ success: true, data: subscription });
  } catch (error) {
    next(error);
  }
};

export const createSubscription = async (req, res, next) => {
  try {
    // Create a new subscription document.
    // Spread (...) copies all subscription fields sent by the client (e.g. name, price, billingCycle).
    // Then explicitly attach the authenticated user's ID from req.user (set by the authorize middleware).
    // This ensures the subscription belongs to the logged-in user instead of trusting the client
    // to provide a user ID.
    // Equivalent to:
    //
    // Subscription.create({
    //   name: req.body.name,
    //   price: req.body.price,
    //   billingCycle: req.body.billingCycle,
    //   ...
    //   user: req.user._id,
    // });
    //
    const subscription = await Subscription.create({
      ...req.body,
      user: req.user._id,
    });

    await workflowClient.trigger({ url: `${SERVER_URL}` });

    // Send a response to the client
    res.status(201).json({ success: true, data: subscription });
  } catch (error) {
    next(error);
  }
};

export const getUserSubscriptions = async (req, res, next) => {
  try {
    // ===== 1. Authorization Check =====

    // req.user is attached by the authorize middleware after
    // verifying the user's JWT.
    //
    // req.params.id comes from the URL.
    // Example:
    // GET /subscriptions/user/686ab6d9f32...
    //
    // Compare the authenticated user's ID with the ID in the URL.
    // If they don't match, the user is trying to access someone else's
    // subscriptions, so deny the request.
    if (req.user.id !== req.params.id) {
      const error = new Error("You are not the owner of this subscription");
      error.status = 401;
      throw error;
    }

    // ===== 2. Query the Database =====

    // Find every subscription whose "user" field matches
    // the requested user's ID.
    //
    // Equivalent MongoDB query:
    // db.subscriptions.find({ user: req.params.id })
    const subscription = await Subscription.find({ user: req.params.id });

    // ===== 3. Send the Response =====

    // Return all subscriptions that belong to the authenticated user.
    res.status(200).json({ success: true, data: subscription });
  } catch (error) {
    // ===== 4. Handle Errors =====

    // Forward any errors to Express's global error-handling middleware.
    next(error);
  }
};

export const deleteSubscription = async (req, res, next) => {
  try {
    // ===== 1. Find the subscription by its ID =====
    // req.params.id comes from the URL:
    // DELETE /subscriptions/6870a5b8c9...
    const subscription = await Subscription.findById(req.params.id);

    // ===== 2. Check if the subscription exists =====
    if (!subscription) {
      const error = new Error("Subscription not found");
      error.status = 404;
      throw error;
    }

    // ===== 3. Check if the authenticated user is the owner of the subscription =====
    if (subscription.user.toString() !== req.user.id) {
      const error = new Error("You are not the owner of this subscription");

      error.status = 401;
      throw error;
    }

    // ===== 4. Delete the subscription =====
    // Since we already have the document, call deleteOne()
    // directly on it.
    await subscription.deleteOne();

    // ===== 5. Send a success response =====
    res.status(200).json({
      success: true,
      message: "Subscription deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const cancelSubscription = async (req, res, next) => {
  try {
    // ===== 1. Find the subscription by its ID =====
    const subscription = await Subscription.findById(req.params.id);

    // ===== 2. Check if the subscription exists =====
    if (!subscription) {
      const error = new Error("Subscription not found");
      error.status = 404;
      throw error;
    }

    // ===== 3. Check ownership =====
    if (subscription.user.toString() !== req.user.id) {
      const error = new Error(
        "You are not authorized to cancel this subscription",
      );
      error.status = 403;
      throw error;
    }

    // ===== 4. Update the subscription =====
    subscription.status = "canceled";

    // Save the updated document to the database.
    await subscription.save();

    // ===== 5. Send a success response =====
    res.status(200).json({
      success: true,
      message: "Subscription canceled successfully",
      data: subscription,
    });
  } catch (error) {
    next(error);
  }
};

/* 

PUT /subscriptions/:id
        │
        ▼
authorize
        │
        ▼
Find Subscription
        │
        ▼
Exists?
        │
   No ─────► 404 Not Found
        │
       Yes
        │
        ▼
Owner/Admin?
        │
   No ─────► 403 Forbidden
        │
       Yes
        │
        ▼
Update Allowed Fields
        │
        ▼
save()
        │
        ▼
200 OK

*/

export const updateSubscription = async (req, res, next) => {
  try {
    // ===== 1. Find the subscription by its ID =====
    const subscription = await Subscription.findById(req.params.id);

    // ===== 2. Check if the subscription exists =====
    if (!subscription) {
      const error = new Error("Subscription not found");
      error.status = 404;
      throw error;
    }

    // ===== 3. Check ownership =====
    if (subscription.user.toString() !== req.user.id) {
      const error = new Error("You are not the owner of this subscription");
      error.status = 403;
      throw error;
    }

    // ===== 4. Update editable fields =====
    // Copy all fields sent by the client into the subscription document.
    // Existing fields not included in req.body remain unchanged.
    Object.assign(subscription, req.body);

    // ===== 5. Save the updated document =====
    // Runs schema validation and any pre/post save middleware.
    await subscription.save();

    // ===== 6. Send a success response =====
    res.status(200).json({
      success: true,
      message: "Subscription updated successfully",
      data: subscription,
    });
  } catch (error) {
    // ===== 7. Forward errors to the global error handler =====
    next(error);
  }
};
