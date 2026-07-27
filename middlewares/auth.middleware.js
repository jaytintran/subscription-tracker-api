import { JWT_SECRET } from "../config/env.js";
import User from "../models/user.model.js";
import jwt from "jsonwebtoken";

const authorize = async (req, res, next) => {
  try {
    let authHeader = req.headers.authorization;

    /* 
    
    HTTP requests contain a collection of metadata called headers.
    One of those headers is Authorization, which typically contains: Authorization: Bearer <JWT>
    This property contains the authentication token, it starts with a text called "Bearer ...."

    req.headers = {
      GET /profile HTTP/1.1
      Host: localhost:3000
      Content-Type: application/json
      Authorization: Bearer eyJhbGciOiJIUzI1Ni...
    }

    */
    if (!authHeader || !authHeader.startsWith("Bearer "))
      return res.status(401).json({ message: "Unauthorized" });

    /* 
      
      Why split(" ")[1]?
      Suppose authHeader = "Bearer eyJhbGciOiJIUzI1Ni..."
      Then authHeader.split(" ") = ["Bearer", "eyJhbGciOiJIUzI1Ni..."]
      Then authHeader.split(" ")[1] = "eyJhbGciOiJIUzI1Ni..."
      
      */

    const token = authHeader.split(" ")[1];

    if (!token) return res.status(401).json({ message: "Unauthorized" });

    // jwt.verify verifies the token and check exiration -> decode the token -> return the payload object
    /* 
      
        jwt.verify() returns the payload that was originally stored
        inside the JWT when jwt.sign() was called.
        The payload of decodedToken looks like this:

        {
          userId: "63c6d9b4b4b4b4b4b4b4b4b4",
          iat: 1670000000, // issued at
          exp: 1670000000, // expiration date
        }
      
      */
    const decodedToken = jwt.verify(token, JWT_SECRET);

    // Check if the user exists in the database based on the decoded token's payload received
    const user = await User.findById(decodedToken.userId);

    // If the decoded token's payload doesn't match any user in the database, return an error
    if (!user) return res.status(401).json({ message: "Unauthorized" });

    // If the decoded token's payload matches a user in the database, attach the user to the request
    // Then store the authenticated user on the request so later middleware
    // and controllers don't need to query the database again.
    req.user = user;

    next();
  } catch (error) {
    next(error);
  }
};

export default authorize;
