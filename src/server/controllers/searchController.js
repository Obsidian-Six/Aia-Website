import { Article } from "../models/Article.js";
import { News } from "../models/News.js";
import { Event } from "../models/Event.js";
import Member from "../models/Member.js";
import { CouncilMember } from "../models/CouncilMember.js";
import { PastPresident } from "../models/PastPresident.js";
import { CampusEvent } from "../models/CampusEvent.js";

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const makeMultiWordConditions = (fields, tokens) => {
  if (!tokens.length) return {};
  if (tokens.length === 1) {
    const regex = new RegExp(escapeRegex(tokens[0]), "i");
    return { $or: fields.map((field) => ({ [field]: regex })) };
  }
  return {
    $and: tokens.map((token) => {
      const regex = new RegExp(escapeRegex(token), "i");
      return { $or: fields.map((field) => ({ [field]: regex })) };
    }),
  };
};

const articleFields = [
  "title",
  "category",
  "author",
  "introductionTitle",
  "introduction",
  "introductionParagraphs",
  "detailHeroTitle",
  "detailHeroDescription",
  "detailTitle",
  "detailSubtitle",
  "closingTitle",
  "closingParagraphs",
  "closingBullets",
  "contentBlocks.text",
  "contentBlocks.items",
  "sections",
];

const newsFields = [...articleFields];

const eventFields = [
  "title",
  "description",
  "category",
  "date",
  "detailPage.hero.eyebrow",
  "detailPage.hero.title",
  "detailPage.hero.subtitle",
  "detailPage.hero.description",
  "detailPage.introduction.eyebrow",
  "detailPage.introduction.title",
  "detailPage.introduction.description",
  "detailPage.introduction.blocks",
  "detailPage.introduction.sections",
  "detailPage.introduction.eventInfo.title",
  "detailPage.introduction.eventInfo.venue",
  "detailPage.introduction.eventInfo.location",
  "detailPage.agenda.eyebrow",
  "detailPage.agenda.title",
  "detailPage.agenda.description",
  "detailPage.agenda.items.time",
  "detailPage.agenda.items.title",
  "detailPage.agenda.items.description",
  "detailPage.contentSections",
];

const memberFields = [
  "name",
  "shortName",
  "category",
  "about",
  "mission",
  "vision",
  "qualityPolicy",
  "qualityObjectives",
  "commitment",
  "services.title",
  "services.description",
  "familyMember.name",
  "familyMember.designation",
  "familyMember.organization",
];

const councilFields = ["name", "role", "fullRole", "companyName"];
const pastPresidentFields = ["name", "term", "role", "description"];
const campusEventFields = ["title"];

const WEBSITE_PAGES = [
  {
    id: "page-home",
    title: "Home — Automation Industry Association (AIA)",
    description:
      "Explore AIA's smart manufacturing ecosystem, featured highlights, resource center, industry insights, and upcoming initiatives.",
    category: "Overview",
    url: "/",
    keywords: "home aia automation industry association smart manufacturing resource center brochure",
  },
  {
    id: "page-about",
    title: "About AIA",
    description:
      "Learn about the Automation Industry Association, nominated experts, our journey, and India's industrial automation ecosystem.",
    category: "About",
    url: "/about",
    keywords: "about us aia who we are nominated experts journey history overview",
  },
  {
    id: "page-aims",
    title: "Aims & Objectives",
    description:
      "Discover AIA's vision, mission, and strategic objectives driving smart manufacturing and industrial automation in India.",
    category: "About",
    url: "/about/aims-objectives",
    keywords: "aims objectives vision mission goals strategy purpose",
  },
  {
    id: "page-council",
    title: "Executive Council",
    description:
      "Meet the current Executive Council members, office bearers, and industry leaders guiding AIA.",
    category: "Leadership",
    url: "/about/executive-council",
    keywords: "executive council leadership board office bearers president committee",
  },
  {
    id: "page-past-presidents",
    title: "Past Presidents",
    description:
      "Honoring former Presidents of the Automation Industry Association and their contributions to the industry.",
    category: "Leadership",
    url: "/about/past-presidents",
    keywords: "past presidents former leaders history heritage",
  },
  {
    id: "page-membership",
    title: "Membership",
    description:
      "Become an AIA member to collaborate with industry leaders, access knowledge resources, and grow in smart manufacturing.",
    category: "Membership",
    url: "/membership",
    keywords: "membership join member benefits apply corporate associate",
  },
  {
    id: "page-member-directory",
    title: "Member Directory",
    description:
      "Browse and filter AIA member companies by manufacturing sector, technology stream, service stream, and keywords.",
    category: "Membership",
    url: "/membership/member-directory",
    keywords: "member directory companies list search filter sectors technology service",
  },
  {
    id: "page-tech-providers",
    title: "Technology Providers",
    description:
      "Explore AIA member companies offering industrial automation technologies, robotics, PLC, SCADA, IIoT, and AI solutions.",
    category: "Directory",
    url: "/technology-providers",
    keywords: "technology providers oem automation robotics plc scada iiot sensors",
  },
  {
    id: "page-service-providers",
    title: "Service Providers",
    description:
      "Find AIA member system integrators, consulting partners, and automation deployment service providers.",
    category: "Directory",
    url: "/service-providers",
    keywords: "service providers system integrators consulting audit commissioning",
  },
  {
    id: "page-industry-insight",
    title: "Industry Insights",
    description:
      "AIA's knowledge hub featuring technical articles, whitepapers, industry news, and smart manufacturing insights.",
    category: "Knowledge Hub",
    url: "/industry-insight",
    keywords: "industry insights knowledge hub research whitepapers articles news",
  },
  {
    id: "page-all-entries",
    title: "All Industry Insight Entries",
    description:
      "Browse all published articles and news stories from across the industrial automation and manufacturing ecosystem.",
    category: "Knowledge Hub",
    url: "/industry-insight/all-entries",
    keywords: "all entries articles news publications archive",
  },
  {
    id: "page-articles",
    title: "Articles",
    description:
      "Read in-depth technical articles, case studies, and expert perspectives on smart manufacturing and automation.",
    category: "Knowledge Hub",
    url: "/industry-insight/articles",
    keywords: "articles technical papers case studies aird research",
  },
  {
    id: "page-news",
    title: "News & Announcements",
    description:
      "Stay updated with the latest news, press releases, and announcements from AIA and member organizations.",
    category: "Knowledge Hub",
    url: "/industry-insight/news",
    keywords: "news press releases updates announcements media",
  },
  {
    id: "page-events",
    title: "Events & Conferences",
    description:
      "Explore upcoming and past AIA conferences, seminars, workshops, exhibitions, and smart manufacturing summits.",
    category: "Events",
    url: "/events",
    keywords: "events conferences summits workshops seminars exhibitions calendar",
  },
  {
    id: "page-iafsm",
    title: "IAFSM — Smart Manufacturing",
    description:
      "Indian Automation Forum for Smart Manufacturing (IAFSM), SAMARTH Udyog Bharat 4.0, and IIT Delhi CEFC initiatives.",
    category: "Initiatives",
    url: "/iafsm",
    keywords: "iafsm ifsm smart manufacturing samarth udyog iit delhi cefc industry 4.0",
  },
  {
    id: "page-campus-connect",
    title: "Campus Connect",
    description:
      "Connecting academic institutions and students with industrial automation careers, campus events, and skill programs.",
    category: "Programs",
    url: "/campus-connect",
    keywords: "campus connect students colleges universities workshops careers",
  },
  {
    id: "page-talent-connect",
    title: "Talent Connect",
    description:
      "Find skilled automation talent, explore skilling programs, and bridge academia with manufacturing industry needs.",
    category: "Programs",
    url: "/talent-connect",
    keywords: "talent connect jobs hiring skilling certification workforce",
  },
  {
    id: "page-samarth",
    title: "Samarth Community",
    description:
      "Join AIA's Samarth Community for collaborative knowledge sessions, expert interactions, and smart manufacturing growth.",
    category: "Community",
    url: "/samarth-community",
    keywords: "samarth community workshops knowledge sessions collaboration",
  },
  {
    id: "page-self-assessment",
    title: "Manufacturers Self-Assessment",
    description:
      "Evaluate your factory's digital readiness and smart manufacturing maturity with AIA's interactive self-assessment tool.",
    category: "Tools",
    url: "/manufacturers-self-assessment",
    keywords: "self assessment readiness maturity factory diagnostics tool",
  },
  {
    id: "page-learn-more",
    title: "Learn More About AIA",
    description:
      "Download brochures, explore AIA programs, and learn how AIA supports manufacturers and automation leaders.",
    category: "Overview",
    url: "/learn-more",
    keywords: "learn more brochure overview programs",
  },
  {
    id: "page-contact",
    title: "Contact Us",
    description:
      "Reach out to the Automation Industry Association for membership enquiries, partnerships, events, or general support.",
    category: "Support",
    url: "/contact-us",
    keywords: "contact us enquiry email phone address office support",
  },
  {
    id: "page-privacy",
    title: "Privacy Policy",
    description:
      "Read AIA's Privacy Policy covering data collection, cookies, consent preferences, and information protection.",
    category: "Legal",
    url: "/privacy-policy",
    keywords: "privacy policy cookies consent data protection terms",
  },
];

const scoreResult = (item, queryLower, tokens, extraKeywords = "") => {
  const title = (item.title || "").toLowerCase();
  const category = (item.category || "").toLowerCase();
  const type = (item.type || "").toLowerCase();
  const desc = (item.description || "").toLowerCase();
  const keywords = extraKeywords.toLowerCase();

  let score = 0;
  if (title === queryLower) score += 120;
  else if (title.startsWith(queryLower)) score += 70;
  else if (title.includes(queryLower)) score += 45;

  if (tokens.length > 1 && tokens.every((t) => title.includes(t))) score += 30;
  if (category.includes(queryLower) || type.includes(queryLower)) score += 25;
  if (desc.includes(queryLower)) score += 15;
  if (keywords.includes(queryLower)) score += 15;

  for (const t of tokens) {
    if (title.includes(t)) score += 8;
    if (keywords.includes(t)) score += 4;
    if (desc.includes(t)) score += 3;
  }

  // Slight boost for Website Pages when title/keywords match well
  if (item.type === "Page" && score >= 20) score += 10;

  return score;
};

const makeResult = ({
  item,
  type,
  title,
  description,
  category,
  url,
  date,
  image,
  score = 0,
}) => ({
  id: item._id || item.id,
  type,
  title: title || "",
  description: description || "",
  category: category || "",
  url,
  date: date || "",
  image: image || "",
  score,
});

export const globalSearch = async (req, res) => {
  try {
    const query = String(req.query.q || "").trim();

    if (!query) {
      return res.status(200).json({
        success: true,
        query: "",
        total: 0,
        results: [],
      });
    }

    if (query.length < 2) {
      return res.status(200).json({
        success: true,
        query,
        total: 0,
        results: [],
        message: "Please enter at least 2 characters.",
      });
    }

    const queryLower = query.toLowerCase();
    const tokens = queryLower.split(/\s+/).filter(Boolean);

    const [
      articles,
      news,
      events,
      members,
      councilMembers,
      pastPresidents,
      campusEvents,
    ] = await Promise.all([
      Article.find({
        isActive: true,
        ...makeMultiWordConditions(articleFields, tokens),
      })
        .select(
          "title slug category author introductionParagraphs introduction detailHeroDescription image detailHeroImage publishedAt createdAt"
        )
        .limit(30)
        .lean(),

      News.find({
        isActive: true,
        ...makeMultiWordConditions(newsFields, tokens),
      })
        .select(
          "title slug category author introductionParagraphs introduction detailHeroDescription image detailHeroImage publishedAt createdAt"
        )
        .limit(30)
        .lean(),

      Event.find({
        isActive: true,
        ...makeMultiWordConditions(eventFields, tokens),
      })
        .select(
          "title slug description category date imageUrl detailPage.hero.imageUrl createdAt"
        )
        .limit(30)
        .lean(),

      Member.find({
        isActive: true,
        ...makeMultiWordConditions(memberFields, tokens),
      })
        .select("name shortName slug category about logo createdAt")
        .limit(30)
        .lean(),

      CouncilMember.find({
        isActive: true,
        ...makeMultiWordConditions(councilFields, tokens),
      })
        .select("name role fullRole companyName imageUrl createdAt")
        .limit(20)
        .lean(),

      PastPresident.find({
        isActive: true,
        ...makeMultiWordConditions(pastPresidentFields, tokens),
      })
        .select("name term role description imageUrl createdAt")
        .limit(20)
        .lean(),

      CampusEvent.find({
        isActive: true,
        ...makeMultiWordConditions(campusEventFields, tokens),
      })
        .select("title imageUrl link createdAt")
        .limit(20)
        .lean(),
    ]);

    const matchingPages = WEBSITE_PAGES.filter((page) => {
      const haystack =
        `${page.title} ${page.description} ${page.category} ${page.keywords}`.toLowerCase();
      return tokens.every((token) => haystack.includes(token));
    }).map((page) => {
      const result = makeResult({
        item: page,
        type: "Page",
        title: page.title,
        description: page.description,
        category: page.category,
        url: page.url,
        date: "",
        image: "",
      });
      result.score = scoreResult(result, queryLower, tokens, page.keywords);
      return result;
    });

    const results = [
      ...matchingPages,

      ...articles.map((item) => {
        const result = makeResult({
          item,
          type: "Article",
          title: item.title,
          description:
            item.detailHeroDescription ||
            item.introductionParagraphs?.[0] ||
            item.introduction ||
            "",
          category: item.category,
          url: `/industry-insight/articles/${item.slug}`,
          date: item.publishedAt || item.createdAt,
          image: item.detailHeroImage || item.image,
        });
        result.score = scoreResult(result, queryLower, tokens, item.author || "");
        return result;
      }),

      ...news.map((item) => {
        const result = makeResult({
          item,
          type: "News",
          title: item.title,
          description:
            item.detailHeroDescription ||
            item.introductionParagraphs?.[0] ||
            item.introduction ||
            "",
          category: item.category,
          url: `/industry-insight/news/${item.slug}`,
          date: item.publishedAt || item.createdAt,
          image: item.detailHeroImage || item.image,
        });
        result.score = scoreResult(result, queryLower, tokens, item.author || "");
        return result;
      }),

      ...events.map((item) => {
        const result = makeResult({
          item,
          type: "Event",
          title: item.title,
          description: item.description,
          category: item.category,
          url: `/events/${item.slug}`,
          date: item.date || item.createdAt,
          image: item.detailPage?.hero?.imageUrl || item.imageUrl || "",
        });
        result.score = scoreResult(result, queryLower, tokens);
        return result;
      }),

      ...members.map((item) => {
        const result = makeResult({
          item,
          type: "Member",
          title: item.name,
          description: item.about,
          category: item.category,
          url: item.slug
            ? `/membership/member-directory/${item.slug}`
            : "/membership/member-directory",
          date: item.createdAt,
          image: item.logo?.url || "",
        });
        result.score = scoreResult(result, queryLower, tokens, item.shortName || "");
        return result;
      }),

      ...councilMembers.map((item) => {
        const result = makeResult({
          item,
          type: "Council",
          title: item.name,
          description: [item.fullRole || item.role, item.companyName]
            .filter(Boolean)
            .join(" — "),
          category: item.role || "Executive Council",
          url: "/about/executive-council",
          date: item.createdAt,
          image: item.imageUrl || "",
        });
        result.score = scoreResult(
          result,
          queryLower,
          tokens,
          `${item.role || ""} ${item.fullRole || ""} ${item.companyName || ""}`
        );
        return result;
      }),

      ...pastPresidents.map((item) => {
        const result = makeResult({
          item,
          type: "Past President",
          title: item.name,
          description: item.description || item.term,
          category: item.term || "Past President",
          url: "/about/past-presidents",
          date: item.createdAt,
          image: item.imageUrl || "",
        });
        result.score = scoreResult(result, queryLower, tokens, item.term || "");
        return result;
      }),

      ...campusEvents.map((item) => {
        const result = makeResult({
          item,
          type: "Event",
          title: item.title,
          description: "Campus Connect Event",
          category: "Campus Connect",
          url: item.link && item.link !== "#" ? item.link : "/campus-connect",
          date: item.createdAt,
          image: item.imageUrl || "",
        });
        result.score = scoreResult(result, queryLower, tokens, "campus connect");
        return result;
      }),
    ];

    results.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      const dateA = new Date(a.date).getTime() || 0;
      const dateB = new Date(b.date).getTime() || 0;
      return dateB - dateA;
    });

    const finalResults = results.slice(0, 100).map(({ score, ...rest }) => rest);

    return res.status(200).json({
      success: true,
      query,
      total: finalResults.length,
      results: finalResults,
    });
  } catch (error) {
    console.error("[Global Search Error]:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong while searching.",
    });
  }
};
