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
    clearDeletedVisitorCookies(res);
    return false;
  }

  if (await hasValidReaderCookie(req)) return true;

  try {
    const token = getCookieValue(req, COOKIE_NAME);

    if (token) {
      const decoded = jwt.verify(token, getSecret(), {
        algorithms: ["HS256"],
      });

      if (
        typeof decoded === "object" &&
        decoded !== null &&
        decoded.scope === "brochure-access"
      ) {
        return true;
      }
    }
  } catch {
    return false;
  }

  return false;
};
