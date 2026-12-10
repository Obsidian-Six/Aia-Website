import mongoose from "mongoose";

const visitorCounterSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    seq: { type: Number, default: 0 },
  },
  { versionKey: false }
);

const VisitorCounter =
  mongoose.models.VisitorCounter ||
  mongoose.model("VisitorCounter", visitorCounterSchema);

const visitorActivitySchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["form_submission", "download", "ad_click", "article_read"],
      required: true,
    },
    label: { type: String, trim: true, default: "" },
    details: { type: String, trim: true, default: "" },
    module: { type: String, trim: true, default: "" },
    resourceId: { type: String, trim: true, default: "" },
    sourcePage: { type: String, trim: true, default: "" },
    status: {
      type: String,
      enum: ["completed", "in_progress", "pending", "not_applicable"],
      default: "completed",
    },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const visitorProfileSchema = new mongoose.Schema(
  {
    visitorId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    name: { type: String, trim: true, default: "" },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      index: true,
      default: "",
    },
    phone: { type: String, trim: true, default: "" },
    company: { type: String, trim: true, default: "" },
    hasContentAccess: { type: Boolean, default: false },
    hasUnreadActivity: { type: Boolean, default: false },
    unreadActivityCount: { type: Number, default: 0 },
    lastAdminViewedAt: { type: Date, default: null },
    activities: { type: [visitorActivitySchema], default: [] },
    lastActiveAt: { type: Date, default: Date.now },
  },
  { timestamps: true, minimize: false }
);

export async function generateNextVisitorId() {
  const counter = await VisitorCounter.findOneAndUpdate(
    { _id: "visitor" },
    { $inc: { seq: 1 } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  return `VST-${String(counter.seq).padStart(5, "0")}`;
}

if (process.env.NODE_ENV !== "production" && mongoose.models.VisitorProfile) {
  mongoose.deleteModel("VisitorProfile");
}

const VisitorProfile =
  mongoose.models.VisitorProfile ||
  mongoose.model("VisitorProfile", visitorProfileSchema);

export default VisitorProfile;
