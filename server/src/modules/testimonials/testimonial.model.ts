import mongoose, { Schema } from "mongoose";

const testimonialSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    role: { type: String, required: true, trim: true, maxlength: 100 },
    company: { type: String, default: "", trim: true, maxlength: 120 },
    quote: { type: String, required: true, trim: true, maxlength: 1200 },
    rating: { type: Number, default: 5, min: 1, max: 5 },
    avatarUrl: { type: String, default: "" },
    status: {
      type: String,
      enum: ["approved", "hidden", "pending"],
      default: "approved",
      index: true,
    },
    order: { type: Number, default: 0, index: true },
  },
  { timestamps: true }
);

export const TestimonialModel =
  mongoose.models.Testimonial || mongoose.model("Testimonial", testimonialSchema);
