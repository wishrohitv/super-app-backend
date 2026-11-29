import mongoose, { Schema } from "mongoose";

const notificationSchema = new Schema(
  {
    body: {
      type: String,
      get: function (value) {
        try {
          return JSON.parse(value);
        } catch (error) {
          return value;
        }
      },
      set: function (value) {
        // Only stringify if the input is an object, to prevent double-stringifying
        if (typeof value === "object" && value !== null) {
          return JSON.stringify(value);
        }
        return value;
      },
    },
    type: {
      type: String,
      required: true,
      // Allowed notification categories here
      enum: ["alert", "reminder", "mention"],
    },
    clickedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
    toJSON: { getters: true }, // Combined into the single options object
    toObject: { getters: true }, // Ensures getters work when converting to plain JS objects too
  }
);

export const Notification = mongoose.model("Notification", notificationSchema);
