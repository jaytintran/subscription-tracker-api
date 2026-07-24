import mongoose from "mongoose";

const subscriptionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Subscription name is required"],
      trim: true,
      minLength: 3,
      maxLength: 100,
    },
    price: {
      type: Number,
      required: [true, "Subscription price is required"],
      min: [0, "Price must be greater than 0"],
    },
    currency: {
      type: String,
      required: [true, "Subscription currency is required"],
      enum: ["USD", "EUR", "GBP"],
    },
    required: true,
    frequency: {
      type: String,
      required: [true, "Subscription interval is required"],
      enum: ["daily", "weekly", "monthly", "yearly"],
    },
    category: {
      type: String,
      enum: [
        "personal",
        "family",
        "business",
        "fitness",
        "news",
        "entertainment",
        "lifestyle",
        "travel",
        "food",
        "technology",
        "other",
      ],
      paymentMethod: {
        type: String,
        required: true,
        trim: true,
      },
      status: {
        type: String,
        enum: ["active", "expired", "cancelled"],
        default: "active",
      },
      startDate: {
        type: Date,
        required: true,
        validate: {
          validator: (value) => value <= new Date(),
          message: "Start date must be in the past",
        },
      },
      renewalDate: {
        type: Date,
        validate: {
          validator: function (value) {
            return value > this.startDate;
          },
          message: "Renewal date must be after the start date",
        },
      },
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        // index - create an index on the "user" field
        index: true,
      },
    },
  },
  { timestamps: true },
);

// Auto-calculate the renewal date if it is not provided
subscriptionSchema.pre("save", function (next) {
  if (!this.renewalDate) {
    const renewalPeriods = {
      daily: 1,
      weekly: 7,
      monthly: 30,
      yearly: 365,
    };

    this.renewalDate = new Date(this.startDate);
    this.renewalDate.setDate(
      this.startDate.getDate() + renewalPeriods[this.frequency],
    );
  }

  // Auto update the status if a renewal date has been passed compared to today's date
  if (this.renewalDate < new Date()) {
    this.status = "expired";
  }
  next();
});

// Schema = blueprint (defines document structure and validation rules).
// Model = interface built from the schema to perform CRUD operations on the "subscriptions" collection.
// Create a Subscription model from the schema to interact with the "subscriptions" collection.
const Subscription = mongoose.model("Subscription", subscriptionSchema);
export default Subscription;
