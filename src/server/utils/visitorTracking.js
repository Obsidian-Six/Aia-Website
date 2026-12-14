import jwt from "jsonwebtoken";
import VisitorProfile, {
  generateNextVisitorId,
} from "../models/VisitorProfile.js";
import { ArticleReader } from "../models/ArticleReader.js";
import { ArticleFeedback } from "../models/ArticleFeedback.js";
import FormSubmission from "../models/FormSubmission.js";
import SelfAssessmentSubmission from "../models/SelfAssessmentSubmission.js";

export const VISITOR_COOKIE_NAME = "aia_visitor_id";
export const VISITOR_COOKIE_MAX_AGE = 180 * 24 * 60 * 60 * 1000;
const TOKEN_EXPIRY = "180d";

export const ACTIVITY_LABELS = {
  form_submission: "Form Submission",
  download: "Download",
  ad_click: "Sponsored Ad Click",
  article_read: "Extended Article Read",
};

export const ACTIVITY_STATUSES = [
  "completed",
  "in_progress",
  "pending",
  "not_applicable",
];

const FORM_LABELS = {
  "brochure-enquiry": "Brochure Enquiry",
  "article-reader": "Article Reader Registration",
  "contact-us": "Contact Us",
  "aia-membership": "AIA Membership",
  "general-inquiry": "General Inquiry",
  "system-integrator": "System Integrator",
  "technology-provider": "Technology Provider",
  "self-assessment": "Self-Assessment",
};

const getVisitorSecret = () => {
  const secret =
    process.env.VISITOR_TRACKING_SECRET ||
    process.env.BROCHURE_ACCESS_SECRET ||
    process.env.ARTICLE_ACCESS_JWT_SECRET;

  if (!secret) {
    throw new Error("Visitor tracking secret is missing.");
  }

  return secret;
};

export const getCookieOptions = (cookiePath = "/") => {
  const isProduction = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    maxAge: VISITOR_COOKIE_MAX_AGE,
    path: cookiePath,
  };
};

export const getCookieValue = (req, cookieName) => {
  const cookieHeader = req?.headers?.cookie || "";
  const cookies = cookieHeader.split(";");

  for (const cookie of cookies) {
    const separatorIndex = cookie.indexOf("=");
    if (separatorIndex === -1) continue;

    const name = cookie.slice(0, separatorIndex).trim();
    const value = cookie.slice(separatorIndex + 1).trim();

    if (name === cookieName) {
      try {
        return decodeURIComponent(value);
      } catch {
        return null;
      }
    }
  }

  return null;
};

export const getVisitorTokenPayload = (req) => {
  try {
    const token = getCookieValue(req, VISITOR_COOKIE_NAME);
    if (!token) return null;

    const decoded = jwt.verify(token, getVisitorSecret(), {
      algorithms: ["HS256"],
    });

    if (
      typeof decoded === "object" &&
      decoded !== null &&
      decoded.scope === "visitor-tracking" &&
      decoded.visitorId
    ) {
      return decoded;
    }

    return null;
  } catch {
    return null;
  }
};

export const getVisitorIdFromRequest = (req) =>
  getVisitorTokenPayload(req)?.visitorId || null;

export const setVisitorCookie = (res, visitorId, { hasContentAccess = false } = {}) => {
  if (!res?.cookie || !visitorId) return;

  const token = jwt.sign(
    {
      visitorId,
      hasContentAccess: Boolean(hasContentAccess),
      scope: "visitor-tracking",
    },
    getVisitorSecret(),
    {
      expiresIn: TOKEN_EXPIRY,
      algorithm: "HS256",
    }
  );

  res.cookie(VISITOR_COOKIE_NAME, token, getCookieOptions("/"));
};

export async function resolveOrCreateVisitorForForm(
  req,
  res,
  {
    formType = "",
    formLabel = "",
    name = "",
    email = "",
    phone = "",
    company = "",
    sourcePage = "",
    detailsOverride = "",
    grantContentAccess = false,
  } = {}
) {
  const normalizedName = String(name || "").trim();
  const normalizedEmail = String(email || "").trim().toLowerCase();
  const normalizedPhone = String(phone || "").trim();
  const normalizedCompany = String(company || "").trim();
  const resolvedLabel = formLabel || FORM_LABELS[formType] || formType || "Website Form";

  const cookieVisitorId = getVisitorIdFromRequest(req);
  let visitor = null;

  if (cookieVisitorId) {
    visitor = await VisitorProfile.findOne({ visitorId: cookieVisitorId });
  }

  if (!visitor && normalizedEmail) {
    visitor = await VisitorProfile.findOne({ email: normalizedEmail }).sort({
      createdAt: 1,
    });
  }

  const isInitialVisit = !visitor;

  if (!visitor) {
    const visitorId = await generateNextVisitorId();
    visitor = new VisitorProfile({
      visitorId,
      name: normalizedName,
      email: normalizedEmail,
      phone: normalizedPhone,
      company: normalizedCompany,
      hasContentAccess: Boolean(grantContentAccess),
      activities: [],
      lastActiveAt: new Date(),
    });
  } else {
    if (normalizedName && !visitor.name) visitor.name = normalizedName;
    if (normalizedEmail && !visitor.email) visitor.email = normalizedEmail;
    if (normalizedPhone && !visitor.phone) visitor.phone = normalizedPhone;
    if (normalizedCompany && !visitor.company) visitor.company = normalizedCompany;
    if (grantContentAccess) visitor.hasContentAccess = true;
  }

  const activityDetails =
    String(detailsOverride || "").trim() ||
    `${resolvedLabel} (${isInitialVisit ? "Initial Visit" : "Form Submission"})`;

  const now = new Date();
  visitor.activities.push({
    type: "form_submission",
    label: ACTIVITY_LABELS.form_submission,
    details: activityDetails,
    module: formType || "form",
    sourcePage: String(sourcePage || "").trim(),
    status: "completed",
    createdAt: now,
  });
  if (!isInitialVisit) {
    visitor.hasUnreadActivity = true;
    visitor.unreadActivityCount = Number(visitor.unreadActivityCount || 0) + 1;
  }
  visitor.lastActiveAt = now;

  await visitor.save();
  setVisitorCookie(res, visitor.visitorId, {
    hasContentAccess: visitor.hasContentAccess,
  });

  return visitor;
}

async function resolveVisitorProfileForActivity(req, res = null) {
  const cookieVisitorId = getVisitorIdFromRequest(req);
  if (cookieVisitorId) {
    const profile = await VisitorProfile.findOne({ visitorId: cookieVisitorId });
    if (profile) return profile;
  }

  // Fallback for legacy article readers who registered before Visitor ID rollout
  const readerToken = getCookieValue(req, "aia_article_reader");
  if (readerToken && process.env.ARTICLE_ACCESS_JWT_SECRET) {
    try {
      const decoded = jwt.verify(readerToken, process.env.ARTICLE_ACCESS_JWT_SECRET);
      if (decoded?.type === "article-reader" && decoded?.readerId) {
        const reader = await ArticleReader.findById(decoded.readerId).lean();
        if (reader) {
          const email = String(reader.email || "").trim().toLowerCase();
          let profile = email
            ? await VisitorProfile.findOne({ email }).sort({ createdAt: 1 })
            : null;
          if (!profile) {
            const visitorId = await generateNextVisitorId();
            profile = await VisitorProfile.create({
              visitorId,
              name: reader.name || "",
              email,
              phone: reader.phone || "",
              company: reader.company || "",
              hasContentAccess: true,
              activities: [
                {
                  type: "form_submission",
                  label: ACTIVITY_LABELS.form_submission,
                  details: "Article Reader Registration (Initial Visit)",
                  module: "article-reader",
                  createdAt: reader.createdAt || new Date(),
                },
              ],
              lastActiveAt: new Date(),
            });
          }
          if (res) {
            setVisitorCookie(res, profile.visitorId, {
              hasContentAccess: true,
            });
          }
          return profile;
        }
      }
    } catch {
      // Ignore invalid legacy token
    }
  }

  return null;
}

export async function recordVisitorActivity(
  req,
  {
    res = null,
    type = "download",
    label = "",
    details = "",
    module = "",
    resourceId = "",
    sourcePage = "",
    status = "completed",
    deduplicateWindowMs = 0,
  } = {}
) {
  try {
    if (!["form_submission", "download", "ad_click", "article_read"].includes(type)) {
      return { tracked: false };
    }

    const cleanDetails = String(details || "").trim();
    if (!cleanDetails) return { tracked: false };

    const profile = await resolveVisitorProfileForActivity(req, res);
    if (!profile) return { tracked: false };

    const now = new Date();

    if (deduplicateWindowMs > 0 && Array.isArray(profile.activities)) {
      const cutoff = now.getTime() - deduplicateWindowMs;
      const duplicate = profile.activities.some(
        (act) =>
          act.type === type &&
          act.details === cleanDetails &&
          new Date(act.createdAt).getTime() >= cutoff
      );
      if (duplicate) {
        return { tracked: true, visitorId: profile.visitorId, deduplicated: true };
      }
    }

    const safeStatus = ACTIVITY_STATUSES.includes(status) ? status : "completed";

    await VisitorProfile.updateOne(
      { _id: profile._id },
      {
        $push: {
          activities: {
            type,
            label: label || ACTIVITY_LABELS[type] || type,
            details: cleanDetails,
            module: String(module || "").trim(),
            resourceId: String(resourceId || "").trim(),
            sourcePage: String(sourcePage || "").trim(),
            status: safeStatus,
            createdAt: now,
          },
        },
        $set: {
          lastActiveAt: now,
          hasUnreadActivity: true,
        },
        $inc: {
          unreadActivityCount: 1,
        },
      }
    );

    return { tracked: true, visitorId: profile.visitorId };
  } catch (error) {
    console.warn("Visitor activity tracking skipped:", error.message);
    return { tracked: false };
  }
}

const isStandaloneFormSubmission = (item) => {
  const formType = String(item?.formType || "").trim().toLowerCase();
  if (formType === "contact-us" || formType === "self-assessment") {
    return true;
  }
  // SelfAssessmentSubmission documents have participant/responses and no formType
  if (!formType && (item?.participant || Array.isArray(item?.responses))) {
    return true;
  }
  return false;
};

export async function attachVisitorActivityToSubmissions(submissions = []) {
  if (!Array.isArray(submissions) || !submissions.length) return [];

  const visitorIds = new Set();
  const emails = new Set();

  const extractEmail = (item) => {
    const raw =
      item?.participant?.email ||
      item?.data?.email ||
      item?.data?.ceoEmail ||
      item?.data?.submittedByEmail ||
      "";
    return String(raw).trim().toLowerCase();
  };

  for (const item of submissions) {
    if (isStandaloneFormSubmission(item)) continue;
    if (item?.visitorId) visitorIds.add(String(item.visitorId).trim());
    const email = extractEmail(item);
    if (email) emails.add(email);
  }

  if (!visitorIds.size && !emails.size) {
    return submissions.map((item) => ({
      ...item,
      visitorId: isStandaloneFormSubmission(item) ? "" : (item?.visitorId || ""),
      hasUnreadActivity: false,
      unreadActivityCount: 0,
      activitySummary: { downloads: 0, articleReads: 0, adClicks: 0, formSubmissions: 0, total: 0 },
      activities: [],
    }));
  }

  const orQuery = [];
  if (visitorIds.size) orQuery.push({ visitorId: { $in: [...visitorIds] } });
  if (emails.size) orQuery.push({ email: { $in: [...emails] } });

  const profiles = await VisitorProfile.find({ $or: orQuery }).lean();
  const byVisitorId = new Map();
  const byEmail = new Map();

  for (const profile of profiles) {
    if (profile.visitorId) byVisitorId.set(profile.visitorId, profile);
    if (profile.email && !byEmail.has(profile.email)) {
      byEmail.set(profile.email, profile);
    }
  }

  return submissions.map((item) => {
    if (isStandaloneFormSubmission(item)) {
      return {
        ...item,
        visitorId: "",
        hasUnreadActivity: false,
        unreadActivityCount: 0,
        lastActiveAt: item?.createdAt,
        activitySummary: {
          downloads: 0,
          articleReads: 0,
          adClicks: 0,
          formSubmissions: 0,
          total: 0,
        },
        activities: [],
      };
    }

    const email = extractEmail(item);
    const profile =
      (item?.visitorId && byVisitorId.get(item.visitorId)) ||
      (email && byEmail.get(email)) ||
      null;

    const activities = [...(profile?.activities || [])].sort(
      (a, b) =>
        new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );

    const downloads = activities.filter((a) => a.type === "download").length;
    const articleReads = activities.filter((a) => a.type === "article_read").length;
    const adClicks = activities.filter((a) => a.type === "ad_click").length;
    const formSubmissions = activities.filter((a) => a.type === "form_submission").length;
    const hasUnreadActivity = Boolean(profile?.hasUnreadActivity);
    const unreadActivityCount = Number(profile?.unreadActivityCount || 0);
    const viewedAtMs = profile?.lastAdminViewedAt
      ? new Date(profile.lastAdminViewedAt).getTime()
      : 0;

    return {
      ...item,
      visitorId: profile?.visitorId || item?.visitorId || "",
      hasUnreadActivity,
      unreadActivityCount,
      lastActiveAt: profile?.lastActiveAt || item?.createdAt,
      activitySummary: {
        downloads,
        articleReads,
        adClicks,
        formSubmissions,
        total: activities.length,
      },
      activities: activities.map((act, index) => {
        const actTime = act?.createdAt ? new Date(act.createdAt).getTime() : 0;
        const isNew =
          hasUnreadActivity &&
          (viewedAtMs ? actTime > viewedAtMs : index < Math.max(1, unreadActivityCount));
        return {
          ...act,
          status: ACTIVITY_STATUSES.includes(act.status) ? act.status : "completed",
          isNew,
        };
      }),
    };
  });
}

export async function markVisitorActivitiesSeen(visitorId = "") {
  const cleanVisitorId = String(visitorId || "").trim();
  if (!cleanVisitorId) return { updated: false };

  const updated = await VisitorProfile.findOneAndUpdate(
    { visitorId: cleanVisitorId },
    {
      $set: {
        hasUnreadActivity: false,
        unreadActivityCount: 0,
        lastAdminViewedAt: new Date(),
      },
    },
    { new: true }
  );

  return { updated: Boolean(updated), visitorId: cleanVisitorId };
}

export async function cleanupOrphanedVisitorProfile({
  visitorId = "",
  email = "",
} = {}) {
  try {
    const cleanVisitorId = String(visitorId || "").trim();
    const cleanEmail = String(email || "").trim().toLowerCase();

    if (!cleanVisitorId && !cleanEmail) {
      return { deleted: false };
    }

    let profile = null;
    if (cleanVisitorId) {
      profile = await VisitorProfile.findOne({ visitorId: cleanVisitorId }).lean();
    }
    if (!profile && cleanEmail) {
      profile = await VisitorProfile.findOne({ email: cleanEmail }).lean();
    }
    if (!profile) {
      return { deleted: false };
    }

    const targetVisitorId = String(profile.visitorId || cleanVisitorId).trim();
    const targetEmail = String(profile.email || cleanEmail || "").trim().toLowerCase();
    const escapedEmail = targetEmail
      ? targetEmail.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
      : "";
    const emailRegex = escapedEmail ? new RegExp(`^${escapedEmail}$`, "i") : null;

    const formOr = [];
    if (targetVisitorId) formOr.push({ visitorId: targetVisitorId });
    if (emailRegex) {
      formOr.push(
        { "data.email": emailRegex },
        { "data.ceoEmail": emailRegex },
        { "data.submittedByEmail": emailRegex }
      );
    }

    const assessmentOr = [];
    if (targetVisitorId) assessmentOr.push({ visitorId: targetVisitorId });
    if (emailRegex) {
      assessmentOr.push({ "participant.email": emailRegex });
    }

    const [remainingForms, remainingAssessments] = await Promise.all([
      formOr.length ? FormSubmission.countDocuments({ $or: formOr }) : 0,
      assessmentOr.length ? SelfAssessmentSubmission.countDocuments({ $or: assessmentOr }) : 0,
    ]);

    if (remainingForms > 0 || remainingAssessments > 0) {
      return { deleted: false, remaining: remainingForms + remainingAssessments };
    }

    await VisitorProfile.deleteOne({ _id: profile._id });
    if (emailRegex) {
      await Promise.all([
        ArticleReader.deleteMany({ email: emailRegex }),
        ArticleFeedback.deleteMany({ contributionEmail: emailRegex }),
      ]);
    }

    return { deleted: true, visitorId: targetVisitorId };
  } catch (error) {
    console.warn("Visitor cleanup warning:", error.message);
    return { deleted: false };
  }
}
