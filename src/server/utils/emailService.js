import fs from "node:fs";
import path from "node:path";
import dotenv from "dotenv";
import nodemailer from "nodemailer";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const FORM_EMAIL_COPY = {
  "contact-us": {
    subject: "Thank you for connecting with Automation Industry Association (AIA)",
    heading: "Welcome to Automation Industry Association (AIA)",
    intro:
      "Thank you for connecting with us and submitting your inquiry to the Automation Industry Association (AIA). We appreciate you reaching out, and our team will connect back with you shortly.",
  },
  "aia-membership": {
    subject: "Thank you for connecting with Automation Industry Association (AIA)",
    heading: "Welcome to Automation Industry Association (AIA)",
    intro:
      "Thank you for submitting your AIA Membership form and connecting with the Automation Industry Association (AIA). We appreciate your interest, and our team will connect back with you shortly.",
  },
  "brochure-enquiry": {
    subject: "Thank you for connecting with Automation Industry Association (AIA)",
    heading: "Welcome to Automation Industry Association (AIA)",
    intro:
      "Thank you for submitting your enquiry and connecting with the Automation Industry Association (AIA). We appreciate your interest, and our team will connect back with you shortly.",
  },
  "article-reader": {
    subject: "Thank you for connecting with Automation Industry Association (AIA)",
    heading: "Welcome to Automation Industry Association (AIA)",
    intro:
      "Thank you for registering and connecting with the Automation Industry Association (AIA). We appreciate your interest, and our team will connect back with you shortly.",
  },
  "self-assessment": {
    subject: "Thank you for connecting with Automation Industry Association (AIA)",
    heading: "Welcome to Automation Industry Association (AIA)",
    intro:
      "Thank you for submitting your Manufacturers Self-Assessment and connecting with the Automation Industry Association (AIA). We appreciate your participation, and our team will connect back with you shortly.",
  },
  "general-inquiry": {
    subject: "Thank you for connecting with Automation Industry Association (AIA)",
    heading: "Welcome to Automation Industry Association (AIA)",
    intro:
      "Thank you for connecting with us and submitting your inquiry to the Automation Industry Association (AIA). We appreciate you reaching out, and our team will connect back with you shortly.",
  },
};

let cachedTransporter = null;
let cachedAuthSignature = "";

const isPlaceholderValue = (value = "") => {
  const normalized = String(value || "").trim().toLowerCase();
  return (
    !normalized ||
    normalized.includes("your-") ||
    normalized.includes("<username>") ||
    normalized.includes("example.com")
  );
};

const cleanEnvValue = (value = "") => {
  const trimmed = String(value || "").trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
};

const readDevEnvFallback = () => {
  if (process.env.NODE_ENV === "production") return {};
  try {
    const envPath = path.resolve(process.cwd(), ".env");
    if (!fs.existsSync(envPath)) return {};
    return dotenv.parse(fs.readFileSync(envPath, "utf8"));
  } catch {
    return {};
  }
};

const getEmailConfig = () => {
  const devEnv =
    process.env.NODE_ENV !== "production" &&
    (isPlaceholderValue(process.env.GMAIL_USER) ||
      isPlaceholderValue(process.env.GMAIL_APP_PASSWORD))
      ? readDevEnvFallback()
      : {};

  const readEnv = (key) =>
    cleanEnvValue(process.env[key] || devEnv[key] || "");

  const smtpHost = readEnv("SMTP_HOST");
  const smtpPortRaw = Number(readEnv("SMTP_PORT"));
  const smtpPort = Number.isFinite(smtpPortRaw) && smtpPortRaw > 0 ? smtpPortRaw : 587;
  const smtpUser = readEnv("SMTP_USER");
  const smtpPass = readEnv("SMTP_PASS");
  const smtpFromEmail = readEnv("SMTP_FROM_EMAIL");
  const smtpFromName =
    readEnv("SMTP_FROM_NAME") || "Automation Industry Association (AIA)";

  const gmailUser = readEnv("GMAIL_USER");
  const gmailPass = readEnv("GMAIL_APP_PASSWORD").replace(/\s+/g, "");

  const useCustomSmtp = Boolean(
    smtpHost &&
      !isPlaceholderValue(smtpHost) &&
      smtpUser &&
      smtpPass &&
      !isPlaceholderValue(smtpPass)
  );

  const user = useCustomSmtp ? smtpUser : gmailUser;
  const pass = useCustomSmtp ? smtpPass : gmailPass;
  const fromEmail = useCustomSmtp && EMAIL_REGEX.test(smtpFromEmail)
    ? smtpFromEmail
    : user;
  const replyTo = EMAIL_REGEX.test(readEnv("AIA_REPLY_TO"))
    ? readEnv("AIA_REPLY_TO")
    : fromEmail;

  const rawWebsite = readEnv("AIA_WEBSITE_URL");
  const fallbackWebsite = readEnv("FRONTEND_URL");
  const websiteUrl = !isPlaceholderValue(rawWebsite)
    ? rawWebsite.replace(/\/+$/, "")
    : !isPlaceholderValue(fallbackWebsite)
      ? fallbackWebsite.replace(/\/+$/, "")
      : "";

  const rawContact = readEnv("AIA_CONTACT_DETAILS");
  const contactDetails = !isPlaceholderValue(rawContact) ? rawContact : "";

  return {
    useCustomSmtp,
    smtpHost,
    smtpPort,
    user,
    pass,
    fromEmail,
    fromName: smtpFromName,
    replyTo,
    websiteUrl,
    contactDetails,
  };
};

const getTransporter = (config) => {
  const { useCustomSmtp, smtpHost, smtpPort, user, pass } = config;
  const signature = `${useCustomSmtp ? `${smtpHost}:${smtpPort}` : "gmail"}::${user}::${pass.length}::${pass.slice(0, 4)}::${pass.slice(-4)}`;
  if (cachedTransporter && cachedAuthSignature === signature) {
    return cachedTransporter;
  }

  cachedTransporter = nodemailer.createTransport(
    useCustomSmtp
      ? {
          host: smtpHost,
          port: smtpPort,
          secure: smtpPort === 465,
          auth: { user, pass },
          connectionTimeout: 8000,
          greetingTimeout: 8000,
          socketTimeout: 10000,
        }
      : {
          service: "gmail",
          auth: { user, pass },
          connectionTimeout: 8000,
          greetingTimeout: 8000,
          socketTimeout: 10000,
        }
  );
  cachedAuthSignature = signature;

  return cachedTransporter;
};

const escapeHtml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const pickValidEmail = (...candidates) => {
  for (const candidate of candidates) {
    const email = String(candidate || "").trim().toLowerCase();
    if (EMAIL_REGEX.test(email)) {
      return email;
    }
  }
  return "";
};

const extractRecipient = (formType, payload = {}) => {
  if (formType === "self-assessment") {
    const participant = payload.participant || payload;
    return {
      to: pickValidEmail(participant.email),
      name: String(participant.name || "").trim(),
      detailLabel: participant.company ? `Company: ${participant.company}` : "",
    };
  }

  if (formType === "aia-membership") {
    return {
      to: pickValidEmail(
        payload.submittedByEmail,
        payload.ceoEmail,
        payload.representativeEmail,
        payload.nomineeEmail,
        payload.email
      ),
      name: String(
        payload.submittedByName ||
          payload.ceoName ||
          payload.fullName ||
          payload.name ||
          payload.companyName ||
          ""
      ).trim(),
      detailLabel: payload.companyName
        ? `Organisation: ${payload.companyName}`
        : "",
    };
  }

  return {
    to: pickValidEmail(payload.email),
    name: String(
      payload.fullName || payload.name || payload.companyName || ""
    ).trim(),
    detailLabel: payload.resourceTitle
      ? `Resource: ${payload.resourceTitle}`
      : payload.inquiry
        ? `Inquiry Area: ${payload.inquiry}`
        : payload.selectedOption
          ? `Topic: ${payload.selectedOption}`
          : "",
  };
};

/**
 * Sends a Thank You confirmation email from the company Gmail account to the submitter.
 * Failures are logged and returned safely so form submissions are never blocked.
 */
export const sendFormThankYouEmail = async ({
  formType,
  data = {},
  sourcePage = "",
} = {}) => {
  try {
    const config = getEmailConfig();
    const {
      user,
      pass,
      fromEmail,
      fromName,
      replyTo,
      websiteUrl,
      contactDetails,
    } = config;

    if (
      !EMAIL_REGEX.test(fromEmail) ||
      !user ||
      isPlaceholderValue(user) ||
      isPlaceholderValue(pass)
    ) {
      console.warn(
        "[Email Service] Skipping confirmation email: SMTP / Gmail credentials not configured."
      );
      return { sent: false, skipped: true, reason: "SMTP credentials not configured" };
    }

    const { to, name, detailLabel } = extractRecipient(formType, data);
    if (!to) {
      return { sent: false, skipped: true, reason: "No valid recipient email" };
    }

    const copy = FORM_EMAIL_COPY[formType] || {
      subject: "Thank you for connecting with Automation Industry Association (AIA)",
      heading: "Welcome to Automation Industry Association (AIA)",
      intro:
        "Thank you for connecting with us and submitting your details to the Automation Industry Association (AIA). Our team will connect back with you shortly.",
    };

    const greetingName = name || "there";
    const textLines = [
      `Dear ${greetingName},`,
      "",
      copy.intro,
      detailLabel ? `\n${detailLabel}` : "",
      websiteUrl ? `\nWebsite: ${websiteUrl}` : "",
      "",
      "Warm regards,",
      "Team Automation Industry Association (AIA)",
      contactDetails ? contactDetails : "",
    ].filter((line, index, arr) => !(line === "" && arr[index - 1] === ""));

    // Clean, single-link corporate greeting HTML without marketing button markup.
    const html = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>${escapeHtml(copy.subject)}</title>
  </head>
  <body style="margin:0;padding:16px;background-color:#ffffff;color:#1f2937;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;">
    <div style="max-width:580px;border:1px solid #e5e7eb;border-radius:6px;padding:24px;">
      <p style="margin:0 0 12px;font-size:16px;font-weight:700;color:#172337;">${escapeHtml(copy.heading)}</p>
      <p style="margin:0 0 12px;">Dear ${escapeHtml(greetingName)},</p>
      <p style="margin:0 0 14px;">${escapeHtml(copy.intro)}</p>
      ${
        detailLabel
          ? `<p style="margin:0 0 14px;color:#374151;">${escapeHtml(detailLabel)}</p>`
          : ""
      }
      <p style="margin:18px 0 4px;">Warm regards,</p>
      <p style="margin:0;font-weight:600;color:#172337;">Team Automation Industry Association (AIA)</p>
      ${
        contactDetails
          ? `<p style="margin:6px 0 0;font-size:13px;color:#4b5563;">${escapeHtml(contactDetails)}</p>`
          : ""
      }
      ${
        websiteUrl
          ? `<p style="margin:6px 0 0;font-size:13px;">Website: <a href="${escapeHtml(websiteUrl)}" style="color:#2563eb;text-decoration:underline;">${escapeHtml(websiteUrl)}</a></p>`
          : ""
      }
    </div>
  </body>
</html>`;

    const transporter = getTransporter(config);
    const info = await transporter.sendMail({
      from: `"${fromName.replace(/"/g, "")}" <${fromEmail}>`,
      to,
      replyTo,
      subject: copy.subject,
      text: textLines.join("\n"),
      html,
    });

    if (Array.isArray(info.rejected) && info.rejected.length > 0 && !info.accepted?.length) {
      throw new Error(`Recipient rejected: ${info.rejected.join(", ")}`);
    }

    console.log(
      `[Email Service] Confirmation sent (${formType}${sourcePage ? ` | ${sourcePage}` : ""}) -> ${to} [${info.messageId}] | accepted=${JSON.stringify(info.accepted)} | response=${info.response}`
    );
    return {
      sent: true,
      messageId: info.messageId,
      accepted: info.accepted,
      response: info.response,
      to,
    };
  } catch (error) {
    console.error(
      `[Email Service] Failed (${formType}):`,
      error?.message || error
    );
    return { sent: false, error: error?.message || "Email send failed" };
  }
};
