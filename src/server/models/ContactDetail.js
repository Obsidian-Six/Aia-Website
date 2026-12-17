import mongoose from "mongoose";

export const CONTACT_DETAIL_TYPES = ["email", "phone", "address"];

const contactDetailSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      required: true,
      enum: CONTACT_DETAIL_TYPES,
    },

    // Card heading, e.g. "Email", "Mobile", "Office Delhi"
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },

    // Small helper line, e.g. "Mon–Fri from 10am to 5pm."
    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: 200,
    },

    // Email address, phone number or address (multi-line allowed for address)
    value: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },

    order: {
      type: Number,
      default: 0,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

contactDetailSchema.index({ isActive: 1, order: 1 });

const ContactDetail =
  mongoose.models.ContactDetail ||
  mongoose.model("ContactDetail", contactDetailSchema);

export default ContactDetail;
