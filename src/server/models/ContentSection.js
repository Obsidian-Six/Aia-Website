import mongoose from "mongoose";

// A text section of a page (heading, paragraphs, bullet list, button)
// identified by pageKey + sectionKey, e.g. aims-objectives / blended-learning.
const contentSectionSchema = new mongoose.Schema(
  {
    pageKey: { type: String, required: true, trim: true, lowercase: true },
    sectionKey: { type: String, required: true, trim: true, lowercase: true },
    heading: { type: String, default: "", trim: true, maxlength: 200 },
    // Paragraphs shown before the bullet list
    paragraphs: { type: [String], default: [] },
    bullets: { type: [String], default: [] },
    // Paragraphs shown after the bullet list
    closingParagraphs: { type: [String], default: [] },
    buttonLabel: { type: String, default: "", trim: true, maxlength: 60 },
    buttonUrl: { type: String, default: "", trim: true, maxlength: 500 },
    showButton: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

contentSectionSchema.index({ pageKey: 1, sectionKey: 1 }, { unique: true });

const ContentSection =
  mongoose.models.ContentSection ||
  mongoose.model("ContentSection", contentSectionSchema);

export default ContentSection;
