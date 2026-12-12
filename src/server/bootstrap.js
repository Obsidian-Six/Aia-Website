import { connectDB } from "./config/db.js";
import { Banner } from "./models/Banner.js";
import { PillarFootprint } from "./models/PillarFootprint.js";
import { CampusEvent } from "./models/CampusEvent.js";
import { startGoogleSheetsWorker } from "./utils/googleSheetsWorker.js";

const globalForBootstrap = globalThis;

async function seedInitialData() {
  try {
    const counts = await Promise.all([
      Banner.estimatedDocumentCount(),
      PillarFootprint.estimatedDocumentCount(),
      CampusEvent.estimatedDocumentCount(),
    ]);

    if (counts.every((count) => count > 0)) {
      return;
    }

    const bannerCount = await Banner.countDocuments();
    if (bannerCount === 0) {
      await Banner.create([
        {
          name: "Hero Smart Manufacturing Engineer",
          imageUrl: "/hero-engineer.png",
          isActive: true,
          order: 1,
        },
      ]);
    }

    const footprintCount = await PillarFootprint.countDocuments();
    if (footprintCount === 0) {
      await PillarFootprint.create([
        {
          title: "Knowledge infrastructure",
          description:
            "Comprising curriculum, exercises and teaching learning material.",
          imageUrl: "/Campusconnect/Knowledge Infrastructure.png",
          brochureUrl: "#",
          isHighlighted: false,
          order: 1,
          isActive: true,
        },
        {
          title: "Physical infrastructure",
          description:
            "Comprising custom-fit workstation hardware and modern software toolkits.",
          imageUrl: "/Campusconnect/Physical Infrastructure.png",
          brochureUrl: "#",
          isHighlighted: true,
          order: 2,
          isActive: true,
        },
        {
          title: "Management infrastructure",
          description:
            "Comprising project management and evaluations for continuous improvement.",
          imageUrl: "/Campusconnect/Management Infrastructure.png",
          brochureUrl: "#",
          isHighlighted: false,
          order: 3,
          isActive: true,
        },
      ]);
    }

    const campusEventCount = await CampusEvent.countDocuments();
    if (campusEventCount === 0) {
      await CampusEvent.create([
        {
          title: "Educating Events",
          imageUrl: "/Campusconnect/img_banner_header (2).png",
          link: "#",
          order: 1,
          isActive: true,
        },
        {
          title: "Prominent Industry Partners",
          imageUrl: "/Campusconnect/img_banner_header (3).png",
          link: "#",
          order: 2,
          isActive: true,
        },
        {
          title: "Informative Courses",
          imageUrl: "/Campusconnect/img_banner_header (4).png",
          link: "#",
          order: 3,
          isActive: true,
        },
      ]);
    }
  } catch (err) {
    console.error("[Seed Error]:", err.message);
  }
}

export async function ensureServerBootstrapped() {
  await connectDB();

  if (!globalForBootstrap.__aiaBootstrapped) {
    globalForBootstrap.__aiaBootstrapped = true;
    await seedInitialData();
    startGoogleSheetsWorker();
  }
}
