import { connectDB } from "./config/db.js";
import { Banner } from "./models/Banner.js";
import { Service } from "./models/Service.js";
import { Initiative } from "./models/Initiative.js";
import { PillarFootprint } from "./models/PillarFootprint.js";
import { CampusEvent } from "./models/CampusEvent.js";
import { Publication } from "./models/Publication.js";
import { startGoogleSheetsWorker } from "./utils/googleSheetsWorker.js";

const globalForBootstrap = globalThis;

async function seedInitialData() {
  try {
    const counts = await Promise.all([
      Banner.estimatedDocumentCount(),
      Service.estimatedDocumentCount(),
      Initiative.estimatedDocumentCount(),
      PillarFootprint.estimatedDocumentCount(),
      CampusEvent.estimatedDocumentCount(),
      Publication.estimatedDocumentCount(),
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

    const serviceCount = await Service.countDocuments();
    if (serviceCount === 0) {
      await Service.create([
        {
          title: "Industry 4.0 Skilling & Certification",
          duration: "6 Months / Executive",
          description:
            "Comprehensive hands-on training on cyber-physical systems, IIoT architecture, and automated quality diagnostics at IIT Delhi CEFC.",
          highlights: [
            "Industry-focused curriculum",
            "Hands-on CEFC Testbed Access",
            "Govt Recognized Certification",
            "Flexible Weekend Schedule",
          ],
          icon: "cpu",
          isActive: true,
          order: 1,
        },
        {
          title: "Smart Factory Assessment & Roadmap (SIRI)",
          duration: "4 Weeks Program",
          description:
            "Standardized readiness evaluation for MSMEs and large manufacturers to identify hidden bottlenecks and implement prioritized automation.",
          highlights: [
            "SIRI Framework Diagnostics",
            "ROI & Value Stream Mapping",
            "Vendor-Neutral SI Advisory",
            "Detailed Digital Roadmap",
          ],
          icon: "target",
          isActive: true,
          order: 2,
        },
        {
          title: "Cyber-Physical Testbed & PoC Verification",
          duration: "On-Demand / Project-Based",
          description:
            "Live physical simulation and testing of robotics, PLC networks, and edge sensors before full-scale factory rollout.",
          highlights: [
            "Zero Production Downtime PoC",
            "Multi-OEM Interoperability",
            "Data Analytics & ML Integration",
            "Faculty & Mentor Support",
          ],
          icon: "layers",
          isActive: true,
          order: 3,
        },
      ]);
    }

    const initiativeCount = await Initiative.countDocuments();
    if (initiativeCount === 0) {
      await Initiative.create([
        {
          title: "Government Initiatives",
          information:
            'AIA participates in several industry conferences on the topic of smart automation for SMEs, in the context of "Make In India" movement.',
          imageUrl:
            "https://images.unsplash.com/photo-1587474260584-136574528ed5?w=700&h=700&fit=crop",
          link: "#",
          order: 1,
          isActive: true,
        },
        {
          title: "Industry Initiatives",
          information:
            'AIA participates in several industry conferences on the topic of smart automation for SMEs, in the context of "Make In India" movement.',
          imageUrl:
            "https://images.unsplash.com/photo-1581092335397-9583fe92d232?w=700&h=700&fit=crop",
          link: "#",
          order: 2,
          isActive: true,
        },
        {
          title: "SAMARTH Udyog",
          information:
            'AIA participates in several industry conferences on the topic of smart automation for SMEs, in the context of "Make In India" movement.',
          imageUrl:
            "https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?w=700&h=700&fit=crop",
          link: "#",
          order: 3,
          isActive: true,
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

    const publicationCount = await Publication.countDocuments();
    if (publicationCount === 0) {
      await Publication.create([
        {
          title: "A look at thirty years of pharmaceutical automation",
          description:
            "A comprehensive retrospective look at three decades of automation advancement, cleanroom integration, SCADA telemetry, and regulatory compliance standards across Indian pharmaceutical processing and batch formulation units.",
          images: [
            "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=900&h=700&fit=crop",
            "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=900&h=700&fit=crop",
          ],
          link: "https://aia-india.org/publications/pharma-thirty-years",
          category: "Whitepapers",
          date: "Aug 2026",
          author: "AIA Pharma Working Group",
          order: 1,
          isActive: true,
        },
        {
          title: "A seamless blend of process control and automation in steel",
          description:
            "How integrated sensor fusion, metallurgical digital twins, and closed-loop process control revolutionized energy efficiency and continuous casting quality in modern smart steel mills and secondary metallurgy plants.",
          images: [
            "https://images.unsplash.com/photo-1504917599217-d4dc5ebe6122?w=900&h=700&fit=crop",
            "/publication-banner.jpg",
          ],
          link: "https://aia-india.org/publications/steel-automation",
          category: "Process Automation",
          date: "Jul 2026",
          author: "Steel & Metallurgy Automation Board",
          order: 2,
          isActive: true,
        },
        {
          title: "Advanced Batch Digester Solution",
          description:
            "Scalable automated control frameworks for pressure cooking vessels, optimal liquor circulation, and temperature profile synchronization across modern pulp, paper, and specialty chemical manufacturing installations.",
          images: [
            "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=900&h=700&fit=crop",
            "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=900&h=700&fit=crop",
          ],
          link: "https://aia-india.org/publications/batch-digester",
          category: "Technical Articles",
          date: "Jun 2026",
          author: "AIA Process Automation Division",
          order: 3,
          isActive: true,
        },
        {
          title:
            "Andon Solutions - Harnessing Actionable Information for Automotive Manufacturing",
          description:
            "Real-time visual shopfloor management, wireless digital andon paging systems, and root-cause downtime triage designed specifically for tier-1 automotive manufacturing plants and robotic weld shops.",
          images: [
            "https://images.unsplash.com/photo-1565043589221-1a6fd9ae45c7?w=900&h=700&fit=crop",
            "/hero-engineer.png",
          ],
          link: "https://aia-india.org/publications/andon-automotive",
          category: "Case Studies",
          date: "May 2026",
          author: "Automotive Digitalization Committee",
          order: 4,
          isActive: true,
        },
        {
          title: "Asset Performance and Reliability in Continuous Processing",
          description:
            "Predictive vibration diagnostics, motor current signature analysis (MCSA), and automated health monitoring protocols to eliminate unscheduled outages and maximize asset lifespan in heavy industry.",
          images: [
            "https://images.unsplash.com/photo-1581092335397-9583fe92d232?w=900&h=700&fit=crop",
            "https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?w=900&h=700&fit=crop",
          ],
          link: "https://aia-india.org/publications/asset-reliability",
          category: "Reports",
          date: "Apr 2026",
          author: "IIT Delhi CEFC & AIA Experts",
          order: 5,
          isActive: true,
        },
        {
          title: "Auditing is made easy by smart matrix and digital verification",
          description:
            "Transitioning from paper logs to tamper-proof automated SCADA telemetry audits, ISA-95 trace matrices, and verifiable carbon/energy accounting systems in Industry 4.0 environments.",
          images: [
            "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=900&h=700&fit=crop",
            "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=900&h=700&fit=crop",
          ],
          link: "https://aia-india.org/publications/smart-matrix-auditing",
          category: "Research",
          date: "Mar 2026",
          author: "Cyber-Physical Systems Guild",
          order: 6,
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
