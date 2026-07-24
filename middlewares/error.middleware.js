/* 

  Every middleware is a function that sits between the request and response objects.
  A middleware is a function that sits in the middle of a request and a response, allowing you to inspect, modify, validate, or stop the request before it reaches its final destination.

*/

const errorMiddleware = (err, req, res, next) => {
  try {
    let error = { ...err };

    error.message = err.message;

    console.error(err);

    // Error Type: Mongoose bad ObjectId
    if (err.name === "CastError") {
      const message = "Resource not found";

      error = new Error(message);
      error.statusCode = 404; // 404: Not Found
    }

    // Error Type: Mongoose duplicate key
    if (err.code === 11000) {
      const message = "Duplicate field value entered";

      error = new Error(message);
      error.statusCode = 400; // 400: Bad Request
    }

    // Error Type: Mongoose validation error
    if (err.name === "ValidationError") {
      const message = Object.values(err.errors).map((error) => error.message);
      error = new Error(message.join(", "));
      error.statusCode = 400; // 400: Bad Request
    }

    return res
      .status(error.statusCode || 500)
      .json({ success: false, error: error.message || "Server Error" });
  } catch (error) {
    next(error);
  }
};

// Create a subscription -> middleware: check for renewal date -> middleware: check for errors -> next -> controllers which handles the actual logic of creating the subscription
export default errorMiddleware;
