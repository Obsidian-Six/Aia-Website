import jwt from "jsonwebtoken";
import VisitorProfile from "../models/VisitorProfile.js";
import { ArticleReader } from "../models/ArticleReader.js";
import {
  VISITOR_COOKIE_NAME,
  getCookieOptions,
  getCookieValue,
  getVisitorTokenPayload,
} from "./visitorTracking.js";

const COOKIE_NAME = "aia_brochure_access";
const READER_COOKIE_NAME = "aia_article_reader";
const TOKEN_EXPIRY = "180d";

const getSecret = () => {
  const secret = process.env.BROCHURE_ACCESS_SECRET;

  if (!secret) {
    throw new Error("BROCHURE_ACCESS_SECRET is missing");
  }

  return secret;
};

// Create shared brochure access cookie
export const setBrochureAccessCookie = (res) => {
  const token = jwt.sign(
    { scope: "brochure-access" },
    getSecret(),
    {
      expiresIn: TOKEN_EXPIRY,
      algorithm: "HS256",
    }
  );

  res.cookie(COOKIE_NAME, token, getCookieOptions("/"));
};

export const clearDeletedVisitorCookies = (res) => {
  if (!res?.clearCookie) return;
  res.clearCookie(VISITOR_COOKIE_NAME, { path: "/" });
  res.clearCookie(COOKIE_NAME, { path: "/" });
  res.clearCookie(READER_COOKIE_NAME, { path: "/" });
};

// Readable by the browser (not httpOnly): tells the site to also wipe its
// localStorage (cookie consent, newsletter, contact flags) for a visitor the
// admin deleted, so the next page load behaves like a first visit.
export const LOCAL_RESET_COOKIE_NAME = "aia_reset_local";

export const markDeletedVisitor = (res) => {
  if (!res?.cookie) return;
  clearDeletedVisitorCookies(res);
  const isProduction = process.env.NODE_ENV === "production";
  res.cookie(LOCAL_RESET_COOKIE_NAME, "1", {
    httpOnly: false,
    secure: isProduction,
    sameSite: "lax",
    maxAge: 180 * 24 * 60 * 60 * 1000,
    path: "/",
  });
};

// True when the browser holds a visitor token whose profile no longer exists.
export const isDeletedVisitor = async (req) => {
  const visitorToken = getVisitorTokenPayload(req);
  if (!visitorToken?.visitorId) return false;
  return !(await VisitorProfile.exists({ visitorId: visitorToken.visitorId }));
};

async function hasValidReaderCookie(req) {
  try {
    const token = getCookieValue(req, READER_COOKIE_NAME);
    const readerSecret = process.env.ARTICLE_ACCESS_JWT_SECRET;
    if (!token || !readerSecret) return false;

    const decoded = jwt.verify(token, readerSecret);
    if (decoded?.type !== "article-reader" || !decoded?.readerId) return false;
    return Boolean(await ArticleReader.exists({ _id: decoded.readerId }));
  } catch {
    return false;
  }
}

// Verify shared brochure access across Visitor ID, Article Reader, and Brochure cookies
export const hasBrochureAccess = async (req, res = null) => {
  const visitorToken = getVisitorTokenPayload(req);
  if (visitorToken?.visitorId) {
    const exists = await VisitorProfile.exists({ visitorId: visitorToken.visitorId });
    if (exists) {
      return true;
    }
    // Visitor profile was deleted from CMS -> invalidate stale browser cookies
    // and ask the browser to reset its local data too
    markDeletedVisitor(res);
    return false;
  }

  if (await hasValidReaderCookie(req)) return true;

  // No valid VisitorProfile or ArticleReader found in DB -> clear any stale cookies
  clearDeletedVisitorCookies(res);
  return false;
};
