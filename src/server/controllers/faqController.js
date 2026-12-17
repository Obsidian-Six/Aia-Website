import mongoose from "mongoose";
import Faq from "../models/Faq.js";
import Counter from "../models/Counter.js";
import { DEFAULT_FAQS } from "../data/faqDefaults.js";

const SEED_MARKER_ID = "faqs-seeded";

// Insert the old hardcoded FAQs exactly once. The marker keeps an admin who
// deletes every FAQ from getting the defaults back on the next request.
export const ensureFaqsSeeded = async () => {
  const marker = await Counter.findOneAndUpdate(
    { _id: SEED_MARKER_ID },
    { $setOnInsert: { seq: 1 } },
    { upsert: true, new: false }
  );

  if (marker) return;

  if ((await Faq.countDocuments()) === 0) {
    await Faq.insertMany(
      DEFAULT_FAQS.map(({ question, answer }, index) => ({
        question,
        answer,
        order: index + 1,
        isActive: true,
      }))
    );
  }
};

const parseBoolean = (value, fallback) => {
  if (value === undefined) return fallback;
  return value === true || value === "true";
};

const buildPayload = (body, existing = null) => {
  const question = (body.question ?? existing?.question ?? "").toString().trim();
  const answer = (body.answer ?? existing?.answer ?? "").toString().trim();
  const order = Number(body.order ?? existing?.order ?? 0);

  if (!question) return { error: "Question is required." };
  if (!answer) return { error: "Answer is required." };
  if (question.length > 500) {
    return { error: "Question must be 500 characters or fewer." };
  }
  if (answer.length > 5000) {
    return { error: "Answer must be 5000 characters or fewer." };
  }
  if (!Number.isFinite(order)) return { error: "Order must be a number." };

  return {
    data: {
      question,
      answer,
      order,
      isActive: parseBoolean(body.isActive, existing?.isActive ?? true),
    },
  };
};

const sendError = (res, label, error) => {
  console.error(`${label}:`, error);
  return res.status(500).json({
    success: false,
    message: `Unable to ${label.toLowerCase()}.`,
    error: error.message,
  });
};

const SORT = { order: 1, createdAt: 1 };

// PUBLIC: active FAQs for the website
export const getPublicFaqs = async (req, res) => {
  try {
    await ensureFaqsSeeded();
    const items = await Faq.find({ isActive: true })
      .sort(SORT)
      .select("question answer order")
      .lean();

    return res.status(200).json({ success: true, data: items });
  } catch (error) {
    return sendError(res, "Fetch FAQs", error);
  }
};

// ADMIN: every FAQ, active or not
export const getAdminFaqs = async (req, res) => {
  try {
    await ensureFaqsSeeded();
    const items = await Faq.find().sort(SORT).lean();

    return res.status(200).json({ success: true, data: items });
  } catch (error) {
    return sendError(res, "Fetch FAQs", error);
  }
};

export const createFaq = async (req, res) => {
  try {
    const { data, error } = buildPayload(req.body);
    if (error) {
      return res.status(400).json({ success: false, message: error });
    }

    const item = await Faq.create(data);

    return res.status(201).json({
      success: true,
      message: "FAQ added successfully.",
      data: item,
    });
  } catch (error) {
    return sendError(res, "Create FAQ", error);
  }
};

export const updateFaq = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid ID." });
    }

    const existing = await Faq.findById(id);
    if (!existing) {
      return res.status(404).json({ success: false, message: "FAQ not found." });
    }

    const { data, error } = buildPayload(req.body, existing);
    if (error) {
      return res.status(400).json({ success: false, message: error });
    }

    existing.set(data);
    await existing.save();

    return res.status(200).json({
      success: true,
      message: "FAQ updated successfully.",
      data: existing,
    });
  } catch (error) {
    return sendError(res, "Update FAQ", error);
  }
};

export const deleteFaq = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid ID." });
    }

    const deleted = await Faq.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: "FAQ not found." });
    }

    return res.status(200).json({
      success: true,
      message: "FAQ deleted successfully.",
    });
  } catch (error) {
    return sendError(res, "Delete FAQ", error);
  }
};
