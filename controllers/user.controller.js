import User from "../models/user.model.js";
// Import the Mongoose User Model (NOT a single user/document).
// A Model is a JavaScript class that represents the entire "users" collection
// and provides built-in database methods like find(), findById(), create(), etc.

export const getUsers = async (req, res, next) => {
  try {
    /* 
      
      A Mongoose Model is a JavaScript class that represents an entire MongoDB collection 
      It provides methods to query and modify that collection
      While a Document is one individual record returned from that collection.

    */

    // User.find() asks MongoDB to find ALL documents that match the given filter.
    // Since no filter is provided (equivalent to User.find({})),
    // every document in the "users" collection matches.
    // Therefore, this returns an array containing all users.
    const users = await User.find();

    // Send a response to the client
    res.status(200).json({ success: true, data: users });
  } catch (error) {
    next(error);
  }
};

export const getUser = async (req, res, next) => {
  try {
    // User.findById() asks MongoDB to find a single document that matches the given ID
    // Then .select asks MongoDB to return only the "name" and "email" fields, minus the password
    const user = await User.findById(req.params.id).select("-password");

    // If user doesn't exist, throw an error
    if (!user) {
      const error = new Error("User not found");
      error.statusCode = 404;
      throw error;
    }

    // Send a response to the client
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};
