
import path from "path";
import { hasBrochureAccess } from "../utils/brochureAccess.js";
import { recordVisitorActivity } from "../utils/visitorTracking.js";

export const downloadCampusConnectSample = async (req, res) => {
  try {
    if (!(await hasBrochureAccess(req, res))) {
      return res.status(401).json({
        success: false,
        requiresEnquiry: true,
        message: "Please submit an enquiry to view this sample.",
      });
    }

    await recordVisitorActivity(req, {
      res,
      type: "download",
      module: "sample",
      resourceId: "campus-connect",
      details: "AIA Campus Connect Sample (PDF)",
      deduplicateWindowMs: 3000,
    });

    const filePath = path.resolve(
      process.cwd(),
      "private-samples",
      "campus+connect+sampler.pdf"
    );

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      'inline; filename="campus-connect-sampler.pdf"'
    );
    res.setHeader("Cache-Control", "private, no-store");

    return res.sendFile(filePath, (error) => {
      if (error && !res.headersSent) {
        console.error("Sample PDF Error:", error);

        res.status(404).json({
          success: false,
          message: "Sample PDF not found.",
        });
      }
    });
  } catch (error) {
    console.error("Sample Download Error:", error);

    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        message: "Unable to open sample PDF.",
      });
    }
  }
};
