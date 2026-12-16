import mongoose from "mongoose";

const pillarFootprintSectionSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: "default",
      unique: true,
    },
    eyebrow: {
      type: String,
      default: "OUR FOUNDATION",
      trim: true,
    },
    heading: {
      type: String,
      default: "Three Pillars of AIA",
      trim: true,
    },
    description: {
      type: String,
      default:
        "The future of manufacturing depends on skilled professionals, advanced infrastructure and effective industry-academia collaboration.\nAIA's three pillars focus on strengthening knowledge, developing practical capabilities and establishing robust management systems to advance industrial automation education and skill development across India.",
      trim: true,
    },
  },
  { timestamps: true }
);

export const PillarFootprintSection =
  mongoose.models.PillarFootprintSection ||
  mongoose.model("PillarFootprintSection", pillarFootprintSectionSchema);
