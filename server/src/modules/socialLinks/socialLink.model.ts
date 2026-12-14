import mongoose, { Schema } from "mongoose";

const socialLinkSchema = new Schema(
  {
    platform: { type: String, required: true, trim: true, maxlength: 60 },
    label: { type: String, required: true, trim: true, maxlength: 80 },
    url: { type: String, required: true, trim: true, maxlength: 500 },
    icon: { type: String, default: "Globe" },
    visible: { type: Boolean, default: true, index: true },
    order: { type: Number, default: 0, index: true },
  },
  { timestamps: true }
);

export const SocialLinkModel =
  mongoose.models.SocialLink || mongoose.model("SocialLink", socialLinkSchema);
