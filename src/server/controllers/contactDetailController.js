import mongoose from "mongoose";
import ContactDetail, { CONTACT_DETAIL_TYPES } from "../models/ContactDetail.js";
import Counter from "../models/Counter.js";

const SEED_MARKER_ID = "contact-details-seeded";

// Details that were hardcoded on the Contact Us page before it moved to the CMS.
const DEFAULT_CONTACT_DETAILS = [
  {
    type: "email",
    title: "Email",
    description: "Our friendly team is here to help.",
    value: "director@aia-india.org",
    order: 1,
    isActive: true,
  },
  {
    type: "phone",
    title: "Mobile",
    description: "Mon–Fri from 10am to 5pm.",
    value: "+91 011-41659981",
    order: 2,
    isActive: true,
  },
];

// Insert the defaults exactly once. The marker keeps an admin who deletes every
// entry from getting the defaults back on the next request.
const ensureSeeded = async () => {
  const marker = await Counter.findOneAndUpdate(
    { _id: SEED_MARKER_ID },
    { $setOnInsert: { seq: 1 } },
    { upsert: true, new: false }
  );

  if (marker) return;

  if ((await ContactDetail.countDocuments()) === 0) {
    await ContactDetail.insertMany(DEFAULT_CONTACT_DETAILS);
  }
};

const parseBoolean = (value, fallback) => {
  if (value === undefined) return fallback;
  return value === true || value === "true";
};

const buildPayload = (body, existing = null) => {
  const type = body.type ?? existing?.type;
  const title = (body.title ?? existing?.title ?? "").toString().trim();
  const value = (body.value ?? existing?.value ?? "").toString().trim();
  const description = (body.description ?? existing?.description ?? "")
    .toString()
    .trim();
  const order = Number(body.order ?? existing?.order ?? 0);

  if (!CONTACT_DETAIL_TYPES.includes(type)) {
    return { error: "Type must be email, phone or address." };
  }
  if (!title) return { error: "Title is required." };
  if (!value) return { error: "Value is required." };
  if (!Number.isFinite(order)) return { error: "Order must be a number." };

  if (type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return { error: "Please enter a valid email address." };
  }
  if (type === "phone" && !/^[+\d][\d\s()\-]{5,}$/.test(value)) {
    return { error: "Please enter a valid phone number." };
  }

  return {
    data: {
      type,
      title,
      description,
      value,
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

// PUBLIC: active details for the Contact Us page
export const getPublicContactDetails = async (req, res) => {
  try {
    await ensureSeeded();
    const items = await ContactDetail.find({ isActive: true })
      .sort({ order: 1, createdAt: 1 })
      .lean();

    return res.status(200).json({ success: true, data: items });
  } catch (error) {
    return sendError(res, "Fetch contact details", error);
  }
};

// ADMIN: every detail, active or not
export const getAdminContactDetails = async (req, res) => {
  try {
    await ensureSeeded();
    const items = await ContactDetail.find()
      .sort({ order: 1, createdAt: 1 })
      .lean();

    return res.status(200).json({ success: true, data: items });
  } catch (error) {
    return sendError(res, "Fetch contact details", error);
  }
};

export const createContactDetail = async (req, res) => {
  try {
    const { data, error } = buildPayload(req.body);
    if (error) {
      return res.status(400).json({ success: false, message: error });
    }

    const item = await ContactDetail.create(data);

    return res.status(201).json({
      success: true,
      message: "Contact detail added successfully.",
      data: item,
    });
  } catch (error) {
    return sendError(res, "Create contact detail", error);
  }
};

export const updateContactDetail = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid ID." });
    }

    const existing = await ContactDetail.findById(id);
    if (!existing) {
      return res
        .status(404)
        .json({ success: false, message: "Contact detail not found." });
    }

    const { data, error } = buildPayload(req.body, existing);
    if (error) {
      return res.status(400).json({ success: false, message: error });
    }

    existing.set(data);
    await existing.save();

    return res.status(200).json({
      success: true,
      message: "Contact detail updated successfully.",
      data: existing,
    });
  } catch (error) {
    return sendError(res, "Update contact detail", error);
  }
};

export const deleteContactDetail = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid ID." });
    }

    const deleted = await ContactDetail.findByIdAndDelete(id);
    if (!deleted) {
      return res
        .status(404)
        .json({ success: false, message: "Contact detail not found." });
    }

    return res.status(200).json({
      success: true,
      message: "Contact detail deleted successfully.",
    });
  } catch (error) {
    return sendError(res, "Delete contact detail", error);
  }
};
