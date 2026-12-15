

import mongoose from "mongoose";
import FormSubmission, {
  FORM_TYPES,
} from "../models/FormSubmission.js";
import VisitorProfile from "../models/VisitorProfile.js";
import { getNextSequence } from "../models/Counter.js";

import {
  setBrochureAccessCookie,
} from "../utils/brochureAccess.js";
import {
  ACTIVITY_STATUSES,
  resolveOrCreateVisitorForForm,
  attachVisitorActivityToSubmissions,
  cleanupOrphanedVisitorProfile,
  markVisitorActivitiesSeen,
} from "../utils/visitorTracking.js";
import { syncPendingGoogleSheets } from "../utils/googleSheetsWorker.js";
import { sendFormThankYouEmail } from "../utils/emailService.js";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const getEmail = (data = {}) =>
  String(data.email || data.ceoEmail || data.submittedByEmail || "")
    .trim()
    .toLowerCase();

const validateSubmission = (formType, data) => {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return "Invalid form data.";
  }

  const requiredFields = {
    "contact-us": [
  "fullName",
  "email",
  "inquiry",
  "companyName",
  "website",
  "phone",
  "message",
],

    "general-inquiry": [
      "category",
      "selectedOption",
      "fullName",
      "email",
      "companyName",
      "website",
      "phoneNumber",
    ],

    "aia-membership": [
      "companyName",
      "membershipClass",
    ],

    "system-integrator": [
      "fullName",
      "companyName",
      "email",
      "phone",
      "businessHelp",
    ],

    "technology-provider": [
      "fullName",
      "companyName",
      "email",
      "phone",
      "businessHelp",
    ],

    "brochure-enquiry": [
      "name",
      "phone",
      "email",
      "message",
    ],
  };

  const missing = (requiredFields[formType] || []).filter((field) => {
    const value = data[field];

    return (
      value === undefined ||
      value === null ||
      String(value).trim() === ""
    );
  });

  if (missing.length) {
    return `Please provide required fields: ${missing.join(", ")}`;
  }

  const email = getEmail(data);

  if (email && !emailRegex.test(email)) {
    return "Please provide a valid email address.";
  }

  return null;
};

// PUBLIC: Create regular form submission
// PUBLIC: Create regular form submission
export const createFormSubmission = async (req, res) => {
  try {
    const { formType, sourcePage = "", data } = req.body;

    if (!FORM_TYPES.includes(formType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid form type.",
      });
    }

    // Brochure enquiries must use the dedicated endpoint.
    if (formType === "brochure-enquiry") {
      return res.status(400).json({
        success: false,
        message: "Please use the brochure enquiry endpoint.",
      });
    }

    const validationError = validateSubmission(formType, data);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    // Only the selected form types are synced to Google Sheets.
    const syncEnabledForms = [
      "contact-us",
      "aia-membership",
      "article-reader",
    ];

    let visitorId = "";
    try {
      const visitor = await resolveOrCreateVisitorForForm(req, res, {
        formType,
        name:
          data.fullName ||
          data.name ||
          data.ceoName ||
          data.submittedByName ||
          "",
        email: getEmail(data),
        phone: String(data.phone || data.phoneNumber || data.mobile || "").trim(),
        company: String(data.companyName || data.company || "").trim(),
        sourcePage: String(sourcePage || "").trim(),
      });
      visitorId = visitor?.visitorId || "";
    } catch (visitorErr) {
      console.warn("Visitor tracking skipped on form submission:", visitorErr.message);
    }

    let enquiryId = "";
    if (formType === "contact-us") {
      const latestEnquiry = await FormSubmission.findOne({
        formType: "contact-us",
        enquiryId: /^ENQ-\d+$/,
      })
        .sort({ createdAt: -1 })
        .select("enquiryId")
        .lean();
      const lastNum = latestEnquiry?.enquiryId
        ? parseInt(latestEnquiry.enquiryId.replace("ENQ-", ""), 10) || 0
        : await FormSubmission.countDocuments({ formType: "contact-us" });
      const nextNum = await getNextSequence("enquiryId", lastNum);
      enquiryId = `ENQ-${String(nextNum).padStart(5, "0")}`;
    }

    const submission = await FormSubmission.create({
      visitorId,
      enquiryId,
      formType,
      sourcePage: String(sourcePage || "").trim(),
      data,

      ...(syncEnabledForms.includes(formType) && {
        googleSheetsSync: {
          status: "pending",
          attempts: 0,
          nextRetryAt: null,
          lastAttemptAt: null,
          syncedAt: null,
          lastError: "",
        },
      }),
    });

    await Promise.allSettled([
      syncEnabledForms.includes(formType)
        ? syncPendingGoogleSheets({
            formType,
            recordId: submission._id,
          })
        : Promise.resolve(),
      sendFormThankYouEmail({
        formType,
        data,
        sourcePage: submission.sourcePage,
      }),
    ]);

    return res.status(201).json({
      success: true,
      message: "Form submitted successfully.",
      data: submission,
    });
  } catch (error) {
    console.error("Create Form Submission Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to submit form.",
    });
  }
};


// PUBLIC: Create brochure enquiry and grant shared brochure access
export const createBrochureEnquiry = async (req, res) => {
  try {
    const submittedData =
      req.body?.data &&
      typeof req.body.data === "object" &&
      !Array.isArray(req.body.data)
        ? req.body.data
        : req.body;

    const data = {
      name: String(submittedData?.name || "").trim(),
      phone: String(submittedData?.phone || "").trim(),
      email: String(submittedData?.email || "")
        .trim()
        .toLowerCase(),
      message: String(submittedData?.message || "").trim(),
    };

    const validationError = validateSubmission(
      "brochure-enquiry",
      data
    );

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const sourcePage = String(
      req.body?.sourcePage || submittedData?.sourcePage || ""
    ).trim();

    let visitorId = "";
    try {
      const visitor = await resolveOrCreateVisitorForForm(req, res, {
        formType: "brochure-enquiry",
        formLabel: "Brochure Enquiry",
        name: data.name,
        email: data.email,
        phone: data.phone,
        sourcePage,
        grantContentAccess: true,
      });
      visitorId = visitor?.visitorId || "";
    } catch (visitorErr) {
      console.warn("Visitor tracking skipped on brochure form:", visitorErr.message);
    }

    const submission = await FormSubmission.create({
      visitorId,
      formType: "brochure-enquiry",
      sourcePage,
      data,
      googleSheetsSync: {
        status: "pending",
        attempts: 0,
        nextRetryAt: null,
        lastAttemptAt: null,
        syncedAt: null,
        lastError: "",
      },
    });

    setBrochureAccessCookie(res);
    await Promise.allSettled([
      syncPendingGoogleSheets({
        formType: "brochure-enquiry",
        recordId: submission._id,
      }),
      sendFormThankYouEmail({
        formType: "brochure-enquiry",
        data,
        sourcePage,
      }),
    ]);

    return res.status(201).json({
      success: true,
      message: "Enquiry submitted successfully. Brochure access granted.",
      accessGranted: true,
      submissionId: submission._id,
    });
  } catch (error) {
    console.error("Create Brochure Enquiry Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to submit brochure enquiry.",
    });
  }
};

// ADMIN: Get submissions with optional filters
export const getFormSubmissions = async (req, res) => {
  try {
    const {
      formType,
      status,
      search = "",
      page = 1,
      limit = 20,
    } = req.query;

    const filter = {};

    if (formType && formType !== "all") {
      if (!FORM_TYPES.includes(formType)) {
        return res.status(400).json({
          success: false,
          message: "Invalid form type filter.",
        });
      }

      filter.formType = formType;
    }

    if (status && status !== "all") {
      if (!["new", "contacted", "closed"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid status filter.",
        });
      }

      filter.status = status;
    }

    const safePage = Math.max(1, Number(page) || 1);
    const safeLimit = Math.min(100, Math.max(1, Number(limit) || 20));

    if (String(search).trim()) {
      const escapedSearch = String(search)
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      const regex = new RegExp(escapedSearch, "i");

      filter.$or = [
  { visitorId: regex },
  { "data.fullName": regex },
  { "data.name": regex },
  { "data.companyName": regex },
  { "data.company": regex },
  { "data.email": regex },
  { "data.phone": regex },
  { "data.phoneNumber": regex },
  { "data.ceoName": regex },
  { "data.submittedByName": regex },
];
    }

    const [submissions, total] = await Promise.all([
      FormSubmission.find(filter)
        .sort({ createdAt: -1 })
        .skip((safePage - 1) * safeLimit)
        .limit(safeLimit)
        .lean(),

      FormSubmission.countDocuments(filter),
    ]);

    const enriched = await attachVisitorActivityToSubmissions(submissions);

    return res.status(200).json({
      success: true,
      count: enriched.length,
      total,
      page: safePage,
      totalPages: Math.ceil(total / safeLimit),
      data: enriched,
    });
  } catch (error) {
    console.error("Get Form Submissions Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch form submissions.",
    });
  }
};

// ADMIN: Get one submission
export const getFormSubmissionById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid submission ID.",
      });
    }

    const submission = await FormSubmission.findById(req.params.id);

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: "Submission not found.",
      });
    }

    if (!submission.isRead) {
      submission.isRead = true;
      await submission.save();
    }

    const [enriched] = await attachVisitorActivityToSubmissions([
      submission.toObject ? submission.toObject() : submission,
    ]);

    return res.status(200).json({
      success: true,
      data: enriched,
    });
  } catch (error) {
    console.error("Get Form Submission Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch submission.",
    });
  }
};

// ADMIN: Update status
export const updateFormSubmissionStatus = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid submission ID.",
      });
    }

    const { status } = req.body;

    if (!["new", "contacted", "closed"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid submission status.",
      });
    }

    const submission = await FormSubmission.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: "Submission not found.",
      });
    }

    await cleanupOrphanedVisitorProfile({
      visitorId: submission.visitorId,
      email: getEmail(submission.data || {}),
    });

    return res.status(200).json({
      success: true,
      message: "Submission status updated.",
      data: submission,
    });
  } catch (error) {
    console.error("Update Submission Status Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update submission status.",
    });
  }
};

// ADMIN: Delete submission
export const deleteFormSubmission = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid submission ID.",
      });
    }

    const submission = await FormSubmission.findByIdAndDelete(req.params.id);

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: "Submission not found.",
      });
    }

    await cleanupOrphanedVisitorProfile({
      visitorId: submission.visitorId,
      email: getEmail(submission.data || {}),
    });

    return res.status(200).json({
      success: true,
      message: "Submission deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Form Submission Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete submission.",
    });
  }
};

// ADMIN: Submission statistics
export const getFormSubmissionStats = async (req, res) => {
  try {
    const [
      total,
      newCount,
      unread,
      contacted,
      closed,
      pending,
    ] = await Promise.all([
      FormSubmission.countDocuments({}),
      FormSubmission.countDocuments({ status: "new" }),
      FormSubmission.countDocuments({ isRead: false }),
      FormSubmission.countDocuments({ status: "contacted" }),
      FormSubmission.countDocuments({ status: "closed" }),
      FormSubmission.countDocuments({
        status: { $ne: "closed" },
      }),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        total,
        new: newCount,
        unread,
        contacted,
        closed,
        pending,
      },
    });
  } catch (error) {
    console.error("Form submission stats error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch form submission statistics.",
    });
  }
};

// ADMIN: Update individual visitor activity status
export const updateVisitorActivityStatus = async (req, res) => {
  try {
    const visitorId = String(req.params.visitorId || "").trim();
    const activityId = String(req.params.activityId || "").trim();
    const status = String(req.body?.status || "").trim();

    if (!visitorId || !mongoose.Types.ObjectId.isValid(activityId)) {
      return res.status(400).json({
        success: false,
        message: "Valid visitor ID and activity ID are required.",
      });
    }

    if (!ACTIVITY_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid activity status.",
      });
    }

    const updated = await VisitorProfile.findOneAndUpdate(
      { visitorId, "activities._id": activityId },
      { $set: { "activities.$.status": status } },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Visitor activity not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Activity status updated.",
      data: { visitorId, activityId, status },
    });
  } catch (error) {
    console.error("Update Visitor Activity Status Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update activity status.",
    });
  }
};

// ADMIN: Mark a visitor's tracking updates as seen
export const markVisitorActivitySeen = async (req, res) => {
  try {
    const visitorId = String(req.params.visitorId || "").trim();
    if (!visitorId) {
      return res.status(400).json({
        success: false,
        message: "Visitor ID is required.",
      });
    }

    const result = await markVisitorActivitiesSeen(visitorId);
    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("Mark Visitor Activity Seen Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to mark visitor activity as seen.",
    });
  }
};

// ADMIN: List all Common Visitor Profiles with their Website Activities
export const getVisitorProfiles = async (req, res) => {
  try {
    const { page = 1, limit = 20, search = "" } = req.query;
    const safePage = Math.max(1, Number(page) || 1);
    const safeLimit = Math.min(100, Math.max(1, Number(limit) || 20));

    const filter = {};
    if (String(search).trim()) {
      const escaped = String(search)
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escaped, "i");
      filter.$or = [
        { visitorId: regex },
        { name: regex },
        { email: regex },
        { company: regex },
        { phone: regex },
      ];
    }

    const [profiles, total] = await Promise.all([
      VisitorProfile.find(filter)
        .sort({ lastActiveAt: -1, updatedAt: -1 })
        .skip((safePage - 1) * safeLimit)
        .limit(safeLimit)
        .lean(),
      VisitorProfile.countDocuments(filter),
    ]);

    const data = profiles.map((profile) => {
      const activities = [...(profile.activities || [])].sort(
        (a, b) =>
          new Date(b.createdAt || 0).getTime() -
          new Date(a.createdAt || 0).getTime()
      );
      return {
        ...profile,
        createdAt: profile.lastActiveAt || profile.createdAt,
        activitySummary: {
          downloads: activities.filter((a) => a.type === "download").length,
          articleReads: activities.filter((a) => a.type === "article_read").length,
          adClicks: activities.filter((a) => a.type === "ad_click").length,
          formSubmissions: activities.filter((a) => a.type === "form_submission").length,
          total: activities.length,
        },
        activities,
      };
    });

    return res.status(200).json({
      success: true,
      count: data.length,
      total,
      page: safePage,
      totalPages: Math.ceil(total / safeLimit),
      data,
    });
  } catch (error) {
    console.error("Get Visitor Profiles Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch visitor activity profiles.",
    });
  }
};

// PUBLIC: Check if a previously submitted Contact Us enquiry still exists in CMS
export const checkContactEnquiryStatus = async (req, res) => {
  try {
    const id = String(req.query.id || "").trim();
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(200).json({ success: true, exists: false });
    }
    const found = await FormSubmission.exists({
      _id: id,
      formType: "contact-us",
    });
    return res.status(200).json({
      success: true,
      exists: Boolean(found),
    });
  } catch {
    return res.status(200).json({ success: true, exists: false });
  }
};

// ADMIN: Delete a VisitorProfile from Visitor Activity tab
export const deleteVisitorProfile = async (req, res) => {
  try {
    const id = String(req.params.id || "").trim();
    const query = mongoose.Types.ObjectId.isValid(id)
      ? { _id: id }
      : { visitorId: id };

    const deleted = await VisitorProfile.findOneAndDelete(query);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Visitor profile not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Visitor profile deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Visitor Profile Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete visitor profile.",
    });
  }
};
