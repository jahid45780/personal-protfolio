import mongoose, { Schema } from "mongoose";

const messageSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 160 },
    subject: { type: String, default: "Portfolio Inquiry", trim: true, maxlength: 200 },
    message: { type: String, required: true, trim: true, maxlength: 4000 },
    status: {
      type: String,
      enum: ["unread", "read", "replied", "archived"],
      default: "unread",
      index: true,
    },
    emailJsDelivered: { type: Boolean, default: false },
  },
  { timestamps: true }
);

messageSchema.index({ name: "text", email: "text", subject: "text", message: "text" });

export const MessageModel =
  mongoose.models.Message || mongoose.model("Message", messageSchema);
