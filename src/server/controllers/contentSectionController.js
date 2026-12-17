import ContentSection from "../models/ContentSection.js";
import {
  CONTENT_SECTION_DEFAULTS,
  getContentSectionDefault,
} from "../data/contentSectionDefaults.js";

// Create the section from its defaults the first time it is requested.
const ensureSection = async (pageKey, sectionKey) => {
  const defaults = getContentSectionDefault(pageKey, sectionKey);
  if (!defaults) return null;

  return ContentSection.findOneAndUpdate(
    { pageKey, sectionKey },
    { $setOnInsert: defaults },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  ).lean();
};

// Used by global search so sections nobody has opened yet are still found.
export const ensureAllContentSections = () =>
  Promise.all(
    Object.values(CONTENT_SECTION_DEFAULTS).map(({ pageKey, sectionKey }) =>
      ensureSection(pageKey, sectionKey)
    )
  );

const cleanList = (value) => {
  const list = Array.isArray(value) ? value : String(value || "").split("\n");
  return list.map((item) => String(item).trim()).filter(Boolean);
};

const notFound = (res) =>
  res.status(404).json({ success: false, message: "Content section not found." });

const fetchSection = async (req, res) => {
  try {
    const { pageKey, sectionKey } = req.params;
    const section = await ensureSection(pageKey, sectionKey);
    if (!section) return notFound(res);

    return res.status(200).json({ success: true, data: section });
  } catch (error) {
    console.error("Get content section error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch content section.",
      error: error.message,
    });
  }
};

export const getPublicContentSection = fetchSection;
export const getAdminContentSection = fetchSection;

export const saveContentSection = async (req, res) => {
  try {
    const { pageKey, sectionKey } = req.params;
    if (!getContentSectionDefault(pageKey, sectionKey)) return notFound(res);

    const body = req.body || {};
    const heading = String(body.heading || "").trim();
    if (!heading) {
      return res
        .status(400)
        .json({ success: false, message: "Heading is required." });
    }

    const buttonUrl = String(body.buttonUrl || "").trim();
    if (buttonUrl && !/^(\/|https?:\/\/|mailto:)/i.test(buttonUrl)) {
      return res.status(400).json({
        success: false,
        message: "Button link must start with /, http://, https:// or mailto:",
      });
    }

    const section = await ContentSection.findOneAndUpdate(
      { pageKey, sectionKey },
      {
        $set: {
          pageKey,
          sectionKey,
          heading,
          paragraphs: cleanList(body.paragraphs),
          bullets: cleanList(body.bullets),
          closingParagraphs: cleanList(body.closingParagraphs),
          buttonLabel: String(body.buttonLabel || "").trim(),
          buttonUrl,
          showButton: body.showButton === true || body.showButton === "true",
          isActive: body.isActive === true || body.isActive === "true",
        },
      },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
    );

    return res.status(200).json({
      success: true,
      message: "Section saved successfully.",
      data: section,
    });
  } catch (error) {
    console.error("Save content section error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to save content section.",
      error: error.message,
    });
  }
};
