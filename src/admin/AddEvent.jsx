"use client";
import React, { useEffect, useRef, useState } from "react";
import {
  Image as ImageIcon,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Trash2,
  Link as LinkIcon,
  Calendar,
  Tag,
  Type,
  AlignLeft,
  Plus,
  X,
  ChevronDown,
  ChevronUp,
  Layers,
  FileText,
  Save,
  RotateCcw,
  Clock,
} from "lucide-react";

import EventContentEditor, { appendEventContent, loadEventContent } from "./EventContentEditor";
import EventSectionEditor, { appendEventSections, loadEventSections } from "./EventSectionEditor";

import { createEvent, updateEvent } from "../services/api";
import { getAdminToken } from "../services/adminAuth";
import {
  SERVERLESS_SAFE_FILE_BYTES,
  uploadMediaDirectToCloudinary,
} from "../utils/directCloudinaryUpload";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "/api").replace(/\/+$/, "");
import {
  clearEventDraft,
  loadEventDraft,
  saveEventDraft,
} from "../utils/eventDraftStorage";
import OptimizedImage from "@/components/common/OptimizedImage";

const categories = [
  "Conference",
  "Workshops",
  "Webinars",
  "Training Program",
  "Exhibitions",
];

const MAX_HEADING_LEN = 70;
const MAX_TEXT_LEN = 220;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_PDF_SIZE = 20 * 1024 * 1024;

const formatDraftTime = (timestamp) => {
  if (!timestamp) return "";
  try {
    return new Date(timestamp).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
};

const parseIstDateTime = (value) => {
  if (!value || typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  const hasZone = /(?:Z|[+-]\d{2}:\d{2})$/i.test(trimmed);
  const parsed = new Date(hasZone ? trimmed : `${trimmed}+05:30`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const formatIstScheduleFields = (startDateTime, endDateTime) => {
  const start = parseIstDateTime(startDateTime);
  if (!start) return { badgeDate: "", fullDate: "", timing: "" };

  const end = parseIstDateTime(endDateTime);
  const badgeDate = new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(start);

  const fullFormatter = new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
  const dayKeyFormatter = new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "Asia/Kolkata",
  });
  const timeFormatter = new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  });

  const startFull = fullFormatter.format(start);
  const sameDay = !end || dayKeyFormatter.format(start) === dayKeyFormatter.format(end);
  const fullDate = sameDay ? startFull : `${startFull} – ${fullFormatter.format(end)}`;
  const startTimeStr = timeFormatter.format(start).toUpperCase();
  const timing = end
    ? `${startTimeStr} – ${timeFormatter.format(end).toUpperCase()} IST`
    : `${startTimeStr} IST`;

  return { badgeDate, fullDate, timing };
};

const hasMeaningfulDraft = (snapshot) => {
  if (!snapshot) return false;
  if (
    snapshot.heading?.trim() ||
    snapshot.text?.trim() ||
    snapshot.date?.trim() ||
    snapshot.order?.trim() ||
    snapshot.selectedFile ||
    snapshot.heroImageFile ||
    snapshot.agendaImageFile ||
    snapshot.brochureFile
  ) {
    return true;
  }

  if (
    Object.keys(snapshot.introductionBlockImages || {}).length > 0 ||
    Object.keys(snapshot.contentSectionImages || {}).length > 0 ||
    Object.keys(snapshot.partnerImageFiles || {}).length > 0
  ) {
    return true;
  }

  const dp = snapshot.detailPage || {};
  if (
    dp.hero?.title?.trim() ||
    dp.hero?.subtitle?.trim() ||
    dp.hero?.description?.trim() ||
    dp.introduction?.description?.trim() ||
    (dp.introduction?.blocks || []).length > 0 ||
    (dp.introduction?.partners || []).length > 0 ||
    (dp.introduction?.supporters || []).length > 0 ||
    dp.agenda?.title?.trim() ||
    (dp.agenda?.items || []).some((item) => item?.title?.trim() || item?.time?.trim() || item?.description?.trim()) ||
    (dp.contentSections || []).length > 0
  ) {
    return true;
  }

  const es = snapshot.eventSections || {};
  if ((es.speakers || []).length > 0 || (es.gallery || []).length > 0) {
    return true;
  }

  const ec = snapshot.eventContent || {};
  if (
    (ec.highlights || []).length > 0 ||
    (ec.takeaways || []).length > 0 ||
    (ec.videos || []).length > 0 ||
    (ec.resources || []).length > 0
  ) {
    return true;
  }

  return false;
};

const hasSnapshotFiles = (snapshot) => {
  if (!snapshot) return false;
  if (
    snapshot.selectedFile ||
    snapshot.heroImageFile ||
    snapshot.agendaImageFile ||
    snapshot.brochureFile ||
    Object.keys(snapshot.introductionBlockImages || {}).length > 0 ||
    Object.keys(snapshot.contentSectionImages || {}).length > 0 ||
    Object.keys(snapshot.partnerImageFiles || {}).length > 0
  ) {
    return true;
  }
  const hasSectionFiles =
    (snapshot.eventSections?.speakers || []).some((c) => Boolean(c?.file)) ||
    (snapshot.eventSections?.gallery || []).some((g) =>
      (g?.cards || []).some((c) => Boolean(c?.file || c?.pdfFile)),
    );
  const hasResourceFiles = (snapshot.eventContent?.resources || []).some((r) => Boolean(r?.file));
  return hasSectionFiles || hasResourceFiles;
};

const snapshotSignature = (snapshot) => {
  if (!snapshot) return "";
  if (hasSnapshotFiles(snapshot)) return `files:${Date.now()}:${Math.random()}`;
  return JSON.stringify({
    heading: snapshot.heading || "",
    text: snapshot.text || "",
    date: snapshot.date || "",
    category: snapshot.category || "Conference",
    order: snapshot.order || "",
    removeExistingBrochure: Boolean(snapshot.removeExistingBrochure),
    detailPage: snapshot.detailPage || {},
    eventContent: snapshot.eventContent || {},
    eventSections: snapshot.eventSections || {},
  });
};

const inputClass =
  "w-full rounded-xl border border-gray-300 px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-[#E25238] focus:ring-2 focus:ring-[#E25238]/20";

const HOUR_OPTIONS = ["12", "01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11"];
const MINUTE_OPTIONS = Array.from({ length: 60 }, (_, idx) => String(idx).padStart(2, "0"));

function parseDateTimeParts(value = "", defaultHour24 = "10", defaultMinute = "00") {
  const match = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})/.exec(String(value || "").trim());
  const datePart = match ? match[1] : "";
  const hour24 = match ? Number(match[2]) : Number(defaultHour24);
  const minutePart = match ? match[3] : defaultMinute;
  const period = hour24 >= 12 ? "PM" : "AM";
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;

  return {
    datePart,
    hour12: String(hour12).padStart(2, "0"),
    minute: minutePart,
    period,
  };
}

function buildDateTimeValue(datePart, hour12Str, minuteStr, period) {
  if (!datePart) return "";
  let hour24 = Number(hour12Str) % 12;
  if (period === "PM") hour24 += 12;
  return `${datePart}T${String(hour24).padStart(2, "0")}:${String(minuteStr).padStart(2, "0")}`;
}

function IstDateTimeField({
  label,
  value,
  onChange,
  defaultHour24 = "10",
  defaultMinute = "00",
}) {
  const { datePart, hour12, minute, period } = parseDateTimeParts(
    value,
    defaultHour24,
    defaultMinute,
  );

  const selectClass =
    "rounded-xl border border-gray-300 bg-white px-2.5 py-3 text-sm text-gray-800 outline-none transition focus:border-[#E25238] focus:ring-2 focus:ring-[#E25238]/20";

  return (
    <div>
      <label className="mb-2 block text-xs font-bold text-gray-700">{label}</label>
      <div className="flex flex-wrap items-center gap-1.5">
        <input
          type="date"
          className={`${inputClass} min-w-[140px] flex-1 bg-white`}
          value={datePart}
          onChange={(e) => {
            const nextDate = e.target.value;
            onChange(nextDate ? buildDateTimeValue(nextDate, hour12, minute, period) : "");
          }}
        />
        <select
          aria-label={`${label} hour`}
          className={selectClass}
          value={hour12}
          disabled={!datePart}
          onChange={(e) =>
            onChange(buildDateTimeValue(datePart, e.target.value, minute, period))
          }
        >
          {HOUR_OPTIONS.map((h) => (
            <option key={h} value={h}>
              {h}
            </option>
          ))}
        </select>
        <span className="font-bold text-gray-500">:</span>
        <select
          aria-label={`${label} minute`}
          className={selectClass}
          value={minute}
          disabled={!datePart}
          onChange={(e) =>
            onChange(buildDateTimeValue(datePart, hour12, e.target.value, period))
          }
        >
          {MINUTE_OPTIONS.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
        <select
          aria-label={`${label} AM or PM`}
          className={`${selectClass} font-semibold`}
          value={period}
          disabled={!datePart}
          onChange={(e) =>
            onChange(buildDateTimeValue(datePart, hour12, minute, e.target.value))
          }
        >
          <option value="AM">AM</option>
          <option value="PM">PM</option>
        </select>
      </div>
    </div>
  );
}

const emptyAgendaItem = () => ({
  time: "",
  title: "",
  description: "",
  link: "",
  external: false,
});

const emptyIntroductionBlock = (type) => ({
  _key: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
  type,
  text: "",
  image: "",
  imagePublicId: "",
  imageAlt: "",
  caption: "",
  imagePosition: "full",
  items: type === "list" ? [""] : [],
});

const emptyContentSection = () => ({
  _sectionKey: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
  eyebrow: "",
  title: "",
  description: "",
  paragraphs: [""],
  image: "",
  imagePublicId: "",
  imageAlt: "",
  imagePosition: "right",
});

const initialDetailPage = () => ({
  hero: {
    eyebrow: "",
    title: "",
    subtitle: "",
    description: "",
    image: "",
    imagePublicId: "",
    imageAlt: "",
  },
  introduction: {
    eyebrow: "",
    title: "",
    description: "",
    blocks: [emptyIntroductionBlock("paragraph")],
    eventInfo: {
      date: "",
      title: "",
      venue: "",
      time: "",
      startDateTime: "",
      endDateTime: "",
      registrationLink: "",
      locationLink: "",
      saveDateLink: "",
    },
    partners: [],
    supporters: [],
    contact: {
      email: "",
      phone: "",
      website: "",
    },
  },
  agenda: {
    eyebrow: "",
    title: "",
    description: "",
    image: "",
    imagePublicId: "",
    imageAlt: "",
    items: [emptyAgendaItem()],
  },
  contentSections: [emptyContentSection()],
});

const createSlug = (value = "") =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export default function AddEvent({
  onEventAdded,
  onNavigate,
  eventToEdit = null,
}) {
  const fileInputRef = useRef(null);
  const heroImageInputRef = useRef(null);
  const agendaImageInputRef = useRef(null);
  const brochureInputRef = useRef(null);
  const introductionBlockImageInputRefs = useRef({});
  const contentImageInputRefs = useRef({});
  const partnerImageInputRefs = useRef({});

  // Event card fields
  const [heading, setHeading] = useState("");
  const [text, setText] = useState("");
  const [date, setDate] = useState("");
  const [category, setCategory] = useState("Conference");
  const [order, setOrder] = useState("");

  // Event card image
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");

  // Brochure PDF
  const [brochureFile, setBrochureFile] = useState(null);
  const [brochureFileName, setBrochureFileName] = useState("");
  const [hasExistingBrochure, setHasExistingBrochure] = useState(false);
  const [removeExistingBrochure, setRemoveExistingBrochure] = useState(false);

  // Detail page images
  const [heroImageFile, setHeroImageFile] = useState(null);
  const [heroImagePreview, setHeroImagePreview] = useState("");
  const [agendaImageFile, setAgendaImageFile] = useState(null);
  const [agendaImagePreview, setAgendaImagePreview] = useState("");
  const [introductionBlockImages, setIntroductionBlockImages] = useState({});
  const [introductionBlockPreviews, setIntroductionBlockPreviews] = useState({});
  const [contentSectionImages, setContentSectionImages] = useState({});
  const [contentSectionPreviews, setContentSectionPreviews] = useState({});
  const [partnerImageFiles, setPartnerImageFiles] = useState({});
  const [partnerImagePreviews, setPartnerImagePreviews] = useState({});

  // Detail page content
  const [eventContent, setEventContent] = useState(loadEventContent);
  const [eventSections, setEventSections] = useState(loadEventSections);
  const [detailPage, setDetailPage] = useState(initialDetailPage);

  const [detailPageOpen, setDetailPageOpen] = useState(true);
  const [loading, setLoading] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [draftRecord, setDraftRecord] = useState(null);
  const [draftSavedAt, setDraftSavedAt] = useState(null);
  const [draftNotice, setDraftNotice] = useState(null);

  const editingEvent = eventToEdit || draftRecord;
  const draftKey = editingEvent?._id ? `edit:${editingEvent._id}` : "new";
  const skipNextAutoSaveRef = useRef(true);
  const scheduleEditedRef = useRef(false);
  const baselineSignatureRef = useRef("");
  const latestSnapshotRef = useRef({ key: "new", snapshot: null, dirty: false });

  const hydrateFromEvent = (targetEvent) => {
    skipNextAutoSaveRef.current = true;
    scheduleEditedRef.current = false;
    const nextEventContent = loadEventContent(targetEvent.eventContent);
    const nextEventSections = loadEventSections(targetEvent.eventSections);
    setEventContent(nextEventContent);
    setEventSections(nextEventSections);
    const detail = targetEvent.detailPage || {};
    const defaults = initialDetailPage();
    const hero = detail.hero || {};
    const intro = detail.introduction || {};
    const agenda = detail.agenda || {};

    const nextHeading = targetEvent.title || targetEvent.heading || "";
    const nextText = targetEvent.description || targetEvent.text || "";
    const nextDate = targetEvent.date || "";
    const nextCategory = targetEvent.category || "Conference";
    const nextOrder =
      targetEvent.order === undefined || targetEvent.order === null
        ? ""
        : String(targetEvent.order);

    setHeading(nextHeading);
    setText(nextText);
    setDate(nextDate);
    setCategory(nextCategory);
    setOrder(nextOrder);

    setPreviewUrl(targetEvent.imageUrl || targetEvent.image || "");
    setSelectedFile(null);
    setHeroImagePreview(hero.imageUrl || hero.image || "");
    setHeroImageFile(null);
    setAgendaImagePreview(agenda.imageUrl || agenda.image || "");
    setAgendaImageFile(null);

    const blocks = (intro.blocks || []).map((block, index) => ({
      ...block,
      _key: block._key || block.key || `existing-${targetEvent._id}-${index}`,
      type: block.type || "paragraph",
    }));

    const sections = (detail.contentSections || []).map((section, index) => ({
      ...section,
      _sectionKey:
        section._sectionKey ||
        section.sectionKey ||
        `existing-${targetEvent._id}-${index}`,
      paragraphs: Array.isArray(section.paragraphs) ? section.paragraphs : [],
    }));

    const nextDetailPage = {
      ...defaults,
      ...detail,
      hero: { ...defaults.hero, ...hero },
      introduction: {
        ...defaults.introduction,
        ...intro,
        eventInfo: {
          ...defaults.introduction.eventInfo,
          ...(detail.eventInfo || {}),
          ...(intro.eventInfo || {}),
        },
        partners: Array.isArray(intro.partners)
          ? intro.partners
          : Array.isArray(detail.partners)
            ? detail.partners
            : [],
        supporters: Array.isArray(intro.supporters)
          ? intro.supporters
          : Array.isArray(detail.supporters)
            ? detail.supporters
            : [],
        contact: {
          ...defaults.introduction.contact,
          ...(detail.contact || {}),
          ...(intro.contact || {}),
        },
        blocks: blocks.length ? blocks : [],
      },
      agenda: {
        ...defaults.agenda,
        ...agenda,
        items: Array.isArray(agenda.items) ? agenda.items : defaults.agenda.items,
      },
      contentSections: sections.length ? sections : [],
    };

    setDetailPage(nextDetailPage);

    baselineSignatureRef.current = snapshotSignature({
      heading: nextHeading,
      text: nextText,
      date: nextDate,
      category: nextCategory,
      order: nextOrder,
      removeExistingBrochure: false,
      detailPage: nextDetailPage,
      eventContent: nextEventContent,
      eventSections: nextEventSections,
    });

    setIntroductionBlockImages({});
    setIntroductionBlockPreviews(
      Object.fromEntries(
        blocks
          .filter((block) => block.type === "image" && (block.imageUrl || block.image))
          .map((block) => [block._key, block.imageUrl || block.image]),
      ),
    );
    setContentSectionImages({});
    setContentSectionPreviews(
      Object.fromEntries(
        sections
          .map((section, index) => [index, section.imageUrl || section.image || ""])
          .filter(([, url]) => Boolean(url)),
      ),
    );
    setBrochureFile(null);
    setBrochureFileName(targetEvent.brochureFileName || "");
    setHasExistingBrochure(Boolean(targetEvent.hasBrochure || targetEvent.brochureFileName));
    setRemoveExistingBrochure(false);
    setErrorMsg("");
    setSuccessMsg("");
    setDetailPageOpen(true);
  };

  const buildDraftSnapshot = () => ({
    heading,
    text,
    date,
    category,
    order,
    selectedFile,
    existingPreviewUrl: previewUrl && !previewUrl.startsWith("blob:") ? previewUrl : "",
    heroImageFile,
    existingHeroPreviewUrl:
      heroImagePreview && !heroImagePreview.startsWith("blob:") ? heroImagePreview : "",
    agendaImageFile,
    existingAgendaPreviewUrl:
      agendaImagePreview && !agendaImagePreview.startsWith("blob:") ? agendaImagePreview : "",
    introductionBlockImages,
    existingIntroPreviews: Object.fromEntries(
      Object.entries(introductionBlockPreviews).filter(([, url]) => url && !url.startsWith("blob:")),
    ),
    contentSectionImages,
    existingContentPreviews: Object.fromEntries(
      Object.entries(contentSectionPreviews).filter(([, url]) => url && !url.startsWith("blob:")),
    ),
    partnerImageFiles,
    existingPartnerPreviews: Object.fromEntries(
      Object.entries(partnerImagePreviews).filter(([, url]) => url && !url.startsWith("blob:")),
    ),
    brochureFile,
    brochureFileName,
    removeExistingBrochure,
    eventContent,
    eventSections,
    detailPage,
  });

  const applyDraftSnapshot = (snapshot) => {
    if (!snapshot) return;
    skipNextAutoSaveRef.current = true;
    setHeading(snapshot.heading || "");
    setText(snapshot.text || "");
    setDate(snapshot.date || "");
    setCategory(snapshot.category || "Conference");
    setOrder(snapshot.order || "");

    const nextSelected = snapshot.selectedFile || null;
    setSelectedFile(nextSelected);
    setPreviewUrl(nextSelected ? URL.createObjectURL(nextSelected) : snapshot.existingPreviewUrl || "");

    const nextHero = snapshot.heroImageFile || null;
    setHeroImageFile(nextHero);
    setHeroImagePreview(
      nextHero ? URL.createObjectURL(nextHero) : snapshot.existingHeroPreviewUrl || "",
    );

    const nextAgenda = snapshot.agendaImageFile || null;
    setAgendaImageFile(nextAgenda);
    setAgendaImagePreview(
      nextAgenda ? URL.createObjectURL(nextAgenda) : snapshot.existingAgendaPreviewUrl || "",
    );

    const nextIntroImages = snapshot.introductionBlockImages || {};
    setIntroductionBlockImages(nextIntroImages);
    const introPreviews = { ...(snapshot.existingIntroPreviews || {}) };
    Object.entries(nextIntroImages).forEach(([key, file]) => {
      if (file) introPreviews[key] = URL.createObjectURL(file);
    });
    setIntroductionBlockPreviews(introPreviews);

    const nextContentImages = snapshot.contentSectionImages || {};
    setContentSectionImages(nextContentImages);
    const contentPreviews = { ...(snapshot.existingContentPreviews || {}) };
    Object.entries(nextContentImages).forEach(([key, file]) => {
      if (file) contentPreviews[key] = URL.createObjectURL(file);
    });
    setContentSectionPreviews(contentPreviews);

    const nextPartnerImages = snapshot.partnerImageFiles || {};
    setPartnerImageFiles(nextPartnerImages);
    const partnerPreviews = { ...(snapshot.existingPartnerPreviews || {}) };
    Object.entries(nextPartnerImages).forEach(([key, file]) => {
      if (file) partnerPreviews[key] = URL.createObjectURL(file);
    });
    setPartnerImagePreviews(partnerPreviews);

    setBrochureFile(snapshot.brochureFile || null);
    setBrochureFileName(snapshot.brochureFileName || "");
    setRemoveExistingBrochure(Boolean(snapshot.removeExistingBrochure));

    if (snapshot.eventContent) setEventContent(snapshot.eventContent);
    if (snapshot.eventSections) setEventSections(snapshot.eventSections);
    if (snapshot.detailPage) setDetailPage(snapshot.detailPage);
    setDetailPageOpen(true);
  };

  // Load selected event in edit mode and check local recovery drafts.
  useEffect(() => {
    let cancelled = false;
    setDraftNotice(null);
    setDraftSavedAt(null);

    if (eventToEdit) {
      setDraftRecord(null);
      hydrateFromEvent(eventToEdit);

      loadEventDraft(`edit:${eventToEdit._id}`).then((saved) => {
        if (cancelled || !saved?.payload || !hasMeaningfulDraft(saved.payload)) return;
        if (
          baselineSignatureRef.current &&
          snapshotSignature(saved.payload) === baselineSignatureRef.current
        ) {
          clearEventDraft(`edit:${eventToEdit._id}`);
          return;
        }
        setDraftNotice({ mode: "available", record: saved });
      });
    } else {
      setDraftRecord(null);
      scheduleEditedRef.current = false;
      baselineSignatureRef.current = "";
      skipNextAutoSaveRef.current = true;
      loadEventDraft("new").then((saved) => {
        if (cancelled || !saved?.payload || !hasMeaningfulDraft(saved.payload)) return;
        applyDraftSnapshot(saved.payload);
        setDraftSavedAt(saved.updatedAt);
        setDraftNotice({ mode: "restored", updatedAt: saved.updatedAt });
      });
    }

    return () => {
      cancelled = true;
    };
  }, [eventToEdit]);

  // Auto-save form changes to IndexedDB so network failures or tab closes never lose progress.
  useEffect(() => {
    const snapshot = buildDraftSnapshot();
    const meaningful = hasMeaningfulDraft(snapshot);

    if (skipNextAutoSaveRef.current) {
      skipNextAutoSaveRef.current = false;
      latestSnapshotRef.current = { key: draftKey, snapshot, dirty: false };
      return;
    }

    if (
      editingEvent?._id &&
      baselineSignatureRef.current &&
      snapshotSignature(snapshot) === baselineSignatureRef.current
    ) {
      latestSnapshotRef.current = { key: draftKey, snapshot, dirty: false };
      return;
    }

    latestSnapshotRef.current = { key: draftKey, snapshot, dirty: meaningful };
    if (!meaningful) return;

    const timer = window.setTimeout(async () => {
      const savedTime = await saveEventDraft(draftKey, snapshot);
      if (savedTime) setDraftSavedAt(savedTime);
    }, 600);

    return () => window.clearTimeout(timer);
  }, [
    draftKey,
    heading,
    text,
    date,
    category,
    order,
    selectedFile,
    previewUrl,
    heroImageFile,
    heroImagePreview,
    agendaImageFile,
    agendaImagePreview,
    introductionBlockImages,
    contentSectionImages,
    partnerImageFiles,
    brochureFile,
    brochureFileName,
    removeExistingBrochure,
    eventContent,
    eventSections,
    detailPage,
  ]);

  // Flush pending local draft immediately if tab closes or switches away.
  useEffect(() => {
    const flushDraft = () => {
      const latest = latestSnapshotRef.current;
      if (latest.dirty && latest.snapshot) {
        saveEventDraft(latest.key, latest.snapshot);
      }
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") flushDraft();
    };
    window.addEventListener("beforeunload", flushDraft);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      flushDraft();
      window.removeEventListener("beforeunload", flushDraft);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  // ------------------------------------------
  // IMAGE AND PDF VALIDATION
  // ------------------------------------------
  const validateImage = (file) => {
    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];

    if (!allowedTypes.includes(file.type)) {
      setErrorMsg("Only JPG, PNG, WEBP and GIF images are allowed.");
      return false;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setErrorMsg("Image size must be less than 5 MB.");
      return false;
    }
    return true;
  };

  const makePreview = (file, previousPreview) => {
    if (previousPreview?.startsWith("blob:")) URL.revokeObjectURL(previousPreview);
    return URL.createObjectURL(file);
  };

  const handleBrochureChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      setErrorMsg("Only PDF files are allowed for the event brochure.");
      e.target.value = "";
      return;
    }
    if (file.size > MAX_PDF_SIZE) {
      setErrorMsg("PDF brochure size must be less than or equal to 20 MB.");
      e.target.value = "";
      return;
    }

    setBrochureFile(file);
    setBrochureFileName(file.name);
    setRemoveExistingBrochure(false);
    setErrorMsg("");
  };

  const removeBrochure = () => {
    setBrochureFile(null);
    setBrochureFileName("");
    setRemoveExistingBrochure(hasExistingBrochure);
    if (brochureInputRef.current) brochureInputRef.current.value = "";
  };

  // ------------------------------------------
  // EVENT CARD IMAGE
  // ------------------------------------------
  const selectEventImage = (file) => {
    if (!file || !validateImage(file)) return;
    setPreviewUrl((previous) => makePreview(file, previous));
    setSelectedFile(file);
    setErrorMsg("");
  };

  const handleFileChange = (e) => selectEventImage(e.target.files?.[0]);
  const handleDrop = (e) => {
    e.preventDefault();
    selectEventImage(e.dataTransfer.files?.[0]);
  };

  const removeEventImage = () => {
    if (previewUrl.startsWith("blob:")) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // ------------------------------------------
  // HERO IMAGE
  // ------------------------------------------
  const handleHeroImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file || !validateImage(file)) return;
    setHeroImagePreview((previous) => makePreview(file, previous));
    setHeroImageFile(file);
    setErrorMsg("");
  };

  const removeHeroImage = () => {
    if (heroImagePreview.startsWith("blob:")) URL.revokeObjectURL(heroImagePreview);
    setHeroImageFile(null);
    setHeroImagePreview("");
    setDetailPage((previous) => ({
      ...previous,
      hero: {
        ...previous.hero,
        image: "",
        imageUrl: "",
        imagePublicId: "",
      },
    }));
    if (heroImageInputRef.current) heroImageInputRef.current.value = "";
  };

  // ------------------------------------------
  // AGENDA IMAGE
  // ------------------------------------------
  const handleAgendaImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file || !validateImage(file)) return;
    setAgendaImagePreview((previous) => makePreview(file, previous));
    setAgendaImageFile(file);
    setErrorMsg("");
  };

  const removeAgendaImage = () => {
    if (agendaImagePreview?.startsWith("blob:")) URL.revokeObjectURL(agendaImagePreview);
    setAgendaImageFile(null);
    setAgendaImagePreview("");
    setDetailPage((previous) => ({
      ...previous,
      agenda: {
        ...previous.agenda,
        image: "",
        imageUrl: "",
        imagePublicId: "",
      },
    }));
    if (agendaImageInputRef.current) agendaImageInputRef.current.value = "";
  };

  // ------------------------------------------
  // CONTENT SECTION IMAGES
  // ------------------------------------------
  const handleContentImageChange = (e, index) => {
    const file = e.target.files?.[0];
    if (!file || !validateImage(file)) return;

    setContentSectionPreviews((previous) => {
      const oldPreview = previous[index];
      if (oldPreview?.startsWith("blob:")) URL.revokeObjectURL(oldPreview);
      return { ...previous, [index]: URL.createObjectURL(file) };
    });
    setContentSectionImages((previous) => ({ ...previous, [index]: file }));
    setErrorMsg("");
  };

  const removeContentImage = (index) => {
    const preview = contentSectionPreviews[index];
    if (preview?.startsWith("blob:")) URL.revokeObjectURL(preview);

    setContentSectionImages((previous) => {
      const updated = { ...previous };
      delete updated[index];
      return updated;
    });
    setContentSectionPreviews((previous) => {
      const updated = { ...previous };
      delete updated[index];
      return updated;
    });
    setDetailPage((previous) => {
      const sections = [...(previous.contentSections || [])];
      if (sections[index]) {
        sections[index] = {
          ...sections[index],
          image: "",
          imageUrl: "",
          imagePublicId: "",
        };
      }
      return { ...previous, contentSections: sections };
    });
    if (contentImageInputRefs.current[index]) contentImageInputRefs.current[index].value = "";
  };

  // ------------------------------------------
  // DETAIL PAGE FIELD HELPERS
  // ------------------------------------------
  const updateHero = (field, value) =>
    setDetailPage((previous) => ({
      ...previous,
      hero: { ...previous.hero, [field]: value },
    }));

  const updateIntroduction = (field, value) =>
    setDetailPage((previous) => ({
      ...previous,
      introduction: { ...previous.introduction, [field]: value },
    }));

  const updateEventInfo = (field, value) =>
    setDetailPage((previous) => ({
      ...previous,
      introduction: {
        ...previous.introduction,
        eventInfo: {
          ...previous.introduction.eventInfo,
          [field]: value,
        },
      },
    }));

  const handleScheduleChange = (field, value) => {
    scheduleEditedRef.current = true;
    const nextStart =
      field === "startDateTime"
        ? value
        : detailPage.introduction.eventInfo?.startDateTime || "";
    const nextEnd =
      field === "endDateTime"
        ? value
        : detailPage.introduction.eventInfo?.endDateTime || "";

    const { badgeDate, fullDate, timing } = formatIstScheduleFields(nextStart, nextEnd);

    if (nextStart) {
      setDate(badgeDate);
    }

    setDetailPage((previous) => ({
      ...previous,
      introduction: {
        ...previous.introduction,
        eventInfo: {
          ...previous.introduction.eventInfo,
          startDateTime: nextStart,
          endDateTime: nextEnd,
          ...(nextStart
            ? {
              date: fullDate,
              time: timing,
            }
            : {}),
        },
      },
    }));
  };

  const updateContact = (field, value) =>
    setDetailPage((previous) => ({
      ...previous,
      introduction: {
        ...previous.introduction,
        contact: { ...previous.introduction.contact, [field]: value },
      },
    }));

  const addPartner = (field) =>
    setDetailPage((previous) => ({
      ...previous,
      introduction: {
        ...previous.introduction,
        [field]: [
          ...(previous.introduction[field] || []),
          { name: "", logo: "", logoPublicId: "" },
        ],
      },
    }));

  const updatePartner = (field, index, key, value) =>
    setDetailPage((previous) => ({
      ...previous,
      introduction: {
        ...previous.introduction,
        [field]: (previous.introduction[field] || []).map((item, i) =>
          i === index ? { ...item, [key]: value } : item,
        ),
      },
    }));

  const removePartner = (field, index) =>
    setDetailPage((previous) => ({
      ...previous,
      introduction: {
        ...previous.introduction,
        [field]: (previous.introduction[field] || []).filter((_, i) => i !== index),
      },
    }));

  const updateAgenda = (field, value) =>
    setDetailPage((previous) => ({
      ...previous,
      agenda: { ...previous.agenda, [field]: value },
    }));

  // ------------------------------------------
  // INTRODUCTION CONTENT BLOCKS
  // ------------------------------------------
  const addIntroductionBlock = (type) =>
    setDetailPage((previous) => ({
      ...previous,
      introduction: {
        ...previous.introduction,
        blocks: [...(previous.introduction.blocks || []), emptyIntroductionBlock(type)],
      },
    }));

  const updateIntroductionBlock = (index, field, value) =>
    setDetailPage((previous) => {
      const blocks = [...(previous.introduction.blocks || [])];
      blocks[index] = { ...blocks[index], [field]: value };
      return { ...previous, introduction: { ...previous.introduction, blocks } };
    });

  const updateIntroductionListItem = (blockIndex, itemIndex, value) =>
    setDetailPage((previous) => {
      const blocks = [...(previous.introduction.blocks || [])];
      const block = { ...blocks[blockIndex] };
      const items = [...(block.items || [])];
      items[itemIndex] = value;
      block.items = items;
      blocks[blockIndex] = block;
      return { ...previous, introduction: { ...previous.introduction, blocks } };
    });

  const addIntroductionListItem = (blockIndex) =>
    setDetailPage((previous) => {
      const blocks = [...(previous.introduction.blocks || [])];
      const block = { ...blocks[blockIndex] };
      block.items = [...(block.items || []), ""];
      blocks[blockIndex] = block;
      return { ...previous, introduction: { ...previous.introduction, blocks } };
    });

  const removeIntroductionListItem = (blockIndex, itemIndex) =>
    setDetailPage((previous) => {
      const blocks = [...(previous.introduction.blocks || [])];
      const block = { ...blocks[blockIndex] };
      const items = (block.items || []).filter((_, i) => i !== itemIndex);
      block.items = items.length ? items : [""];
      blocks[blockIndex] = block;
      return { ...previous, introduction: { ...previous.introduction, blocks } };
    });

  const removeIntroductionBlock = (index) => {
    const block = detailPage.introduction.blocks[index];
    const key = block?._key || String(index);
    const preview = introductionBlockPreviews[key];
    if (preview?.startsWith("blob:")) URL.revokeObjectURL(preview);

    setIntroductionBlockImages((previous) => {
      const updated = { ...previous };
      delete updated[key];
      return updated;
    });
    setIntroductionBlockPreviews((previous) => {
      const updated = { ...previous };
      delete updated[key];
      return updated;
    });
    delete introductionBlockImageInputRefs.current[key];

    setDetailPage((previous) => ({
      ...previous,
      introduction: {
        ...previous.introduction,
        blocks: previous.introduction.blocks.filter((_, i) => i !== index),
      },
    }));
  };

  const moveIntroductionBlock = (index, direction) =>
    setDetailPage((previous) => {
      const blocks = [...previous.introduction.blocks];
      const target = index + direction;
      if (target < 0 || target >= blocks.length) return previous;
      [blocks[index], blocks[target]] = [blocks[target], blocks[index]];
      return { ...previous, introduction: { ...previous.introduction, blocks } };
    });

  const handleIntroductionBlockImageChange = (e, key) => {
    const file = e.target.files?.[0];
    if (!file || !validateImage(file)) return;
    setIntroductionBlockPreviews((previous) => {
      const oldPreview = previous[key];
      if (oldPreview?.startsWith("blob:")) URL.revokeObjectURL(oldPreview);
      return { ...previous, [key]: URL.createObjectURL(file) };
    });
    setIntroductionBlockImages((previous) => ({ ...previous, [key]: file }));
    setErrorMsg("");
  };

  const removeIntroductionBlockImage = (key) => {
    const preview = introductionBlockPreviews[key];
    if (preview?.startsWith("blob:")) URL.revokeObjectURL(preview);
    setIntroductionBlockImages((previous) => {
      const updated = { ...previous };
      delete updated[key];
      return updated;
    });
    setIntroductionBlockPreviews((previous) => {
      const updated = { ...previous };
      delete updated[key];
      return updated;
    });
    setDetailPage((previous) => {
      const blocks = (previous.introduction.blocks || []).map((block, idx) =>
        (block._key || String(idx)) === key
          ? { ...block, image: "", imageUrl: "", imagePublicId: "" }
          : block
      );
      return {
        ...previous,
        introduction: { ...previous.introduction, blocks },
      };
    });
    if (introductionBlockImageInputRefs.current[key]) {
      introductionBlockImageInputRefs.current[key].value = "";
    }
  };

  // ------------------------------------------
  // AGENDA ITEMS
  // ------------------------------------------
  const updateAgendaItem = (index, field, value) =>
    setDetailPage((previous) => {
      const items = [...previous.agenda.items];
      items[index] = { ...items[index], [field]: value };
      return { ...previous, agenda: { ...previous.agenda, items } };
    });

  const addAgendaItem = () =>
    setDetailPage((previous) => ({
      ...previous,
      agenda: {
        ...previous.agenda,
        items: [...previous.agenda.items, emptyAgendaItem()],
      },
    }));

  const removeAgendaItem = (index) =>
    setDetailPage((previous) => ({
      ...previous,
      agenda: {
        ...previous.agenda,
        items: previous.agenda.items.filter((_, i) => i !== index),
      },
    }));

  // ------------------------------------------
  // CONTENT SECTION HELPERS
  // ------------------------------------------
  const updateContentSection = (index, field, value) =>
    setDetailPage((previous) => {
      const sections = [...previous.contentSections];
      sections[index] = { ...sections[index], [field]: value };
      return { ...previous, contentSections: sections };
    });

  const updateContentParagraph = (sectionIndex, paragraphIndex, value) =>
    setDetailPage((previous) => {
      const sections = [...previous.contentSections];
      const paragraphs = [...sections[sectionIndex].paragraphs];
      paragraphs[paragraphIndex] = value;
      sections[sectionIndex] = { ...sections[sectionIndex], paragraphs };
      return { ...previous, contentSections: sections };
    });

  const addContentParagraph = (sectionIndex) =>
    setDetailPage((previous) => {
      const sections = [...previous.contentSections];
      sections[sectionIndex] = {
        ...sections[sectionIndex],
        paragraphs: [...sections[sectionIndex].paragraphs, ""],
      };
      return { ...previous, contentSections: sections };
    });

  const removeContentParagraph = (sectionIndex, paragraphIndex) =>
    setDetailPage((previous) => {
      const sections = [...previous.contentSections];
      sections[sectionIndex] = {
        ...sections[sectionIndex],
        paragraphs: sections[sectionIndex].paragraphs.filter((_, i) => i !== paragraphIndex),
      };
      return { ...previous, contentSections: sections };
    });

  const addContentSection = () =>
    setDetailPage((previous) => ({
      ...previous,
      contentSections: [...previous.contentSections, emptyContentSection()],
    }));

  const removeContentSection = (index) => {
    removeContentImage(index);
    setDetailPage((previous) => ({
      ...previous,
      contentSections: previous.contentSections.filter((_, i) => i !== index),
    }));
  };

  // ------------------------------------------
  // PARTNER / SUPPORTER LOGO IMAGES
  // ------------------------------------------
  const getPartnerImageKey = (field, index) => `${field}-${index}`;

  const handlePartnerImageChange = (e, field, index) => {
    const file = e.target.files?.[0];
    if (!file || !validateImage(file)) return;
    const key = getPartnerImageKey(field, index);
    const previousPreview = partnerImagePreviews[key];
    if (previousPreview?.startsWith("blob:")) URL.revokeObjectURL(previousPreview);
    setPartnerImageFiles((previous) => ({ ...previous, [key]: file }));
    setPartnerImagePreviews((previous) => ({
      ...previous,
      [key]: URL.createObjectURL(file),
    }));
    setErrorMsg("");
  };

  const removePartnerImage = (field, index) => {
    const key = getPartnerImageKey(field, index);
    const preview = partnerImagePreviews[key];
    if (preview?.startsWith("blob:")) URL.revokeObjectURL(preview);
    setPartnerImageFiles((previous) => {
      const updated = { ...previous };
      delete updated[key];
      return updated;
    });
    setPartnerImagePreviews((previous) => {
      const updated = { ...previous };
      delete updated[key];
      return updated;
    });
    updatePartner(field, index, "logo", "");
    updatePartner(field, index, "logoPublicId", "");
    if (partnerImageInputRefs.current[key]) partnerImageInputRefs.current[key].value = "";
  };

  // ------------------------------------------
  // RESET FORM
  // ------------------------------------------
  const resetForm = ({ clearSavedDraft = true } = {}) => {
    skipNextAutoSaveRef.current = true;
    scheduleEditedRef.current = false;
    baselineSignatureRef.current = "";
    if (clearSavedDraft) {
      clearEventDraft(draftKey);
      setDraftSavedAt(null);
      setDraftNotice(null);
      setDraftRecord(null);
    }
    removeEventImage();
    removeHeroImage();
    removeAgendaImage();

    Object.values(introductionBlockPreviews).forEach((preview) => {
      if (preview?.startsWith("blob:")) URL.revokeObjectURL(preview);
    });
    setIntroductionBlockImages({});
    setIntroductionBlockPreviews({});
    introductionBlockImageInputRefs.current = {};

    Object.values(contentSectionPreviews).forEach((preview) => {
      if (preview?.startsWith("blob:")) URL.revokeObjectURL(preview);
    });
    setContentSectionImages({});
    setContentSectionPreviews({});
    contentImageInputRefs.current = {};

    Object.values(partnerImagePreviews).forEach((preview) => {
      if (preview?.startsWith("blob:")) URL.revokeObjectURL(preview);
    });
    setPartnerImageFiles({});
    setPartnerImagePreviews({});
    partnerImageInputRefs.current = {};

    setBrochureFile(null);
    setBrochureFileName("");
    setHasExistingBrochure(false);
    setRemoveExistingBrochure(false);
    if (brochureInputRef.current) brochureInputRef.current.value = "";

    setHeading("");
    setText("");
    setDate("");
    setCategory("Conference");
    setOrder("");
    setEventContent(loadEventContent());
    setEventSections(loadEventSections());
    setDetailPage(initialDetailPage());
    setErrorMsg("");
  };

  // ------------------------------------------
  // SUBMIT EVENT (PUBLISH OR SAVE AS DRAFT)
  // ------------------------------------------
  const handleSubmit = async (e, { saveAsDraft = false } = {}) => {
    e?.preventDefault?.();
    setErrorMsg("");
    setSuccessMsg("");

    if (!heading.trim()) {
      return setErrorMsg(
        saveAsDraft
          ? "Please enter at least an Event Heading to save as draft."
          : "Event heading is required.",
      );
    }
    if (heading.trim().length > MAX_HEADING_LEN) {
      return setErrorMsg(`Heading cannot exceed ${MAX_HEADING_LEN} characters.`);
    }
    if (text.trim().length > MAX_TEXT_LEN) {
      return setErrorMsg(`Description cannot exceed ${MAX_TEXT_LEN} characters.`);
    }

    const startDateTimeVal = detailPage.introduction.eventInfo?.startDateTime || "";
    const endDateTimeVal = detailPage.introduction.eventInfo?.endDateTime || "";
    const startParsed = parseIstDateTime(startDateTimeVal);
    const endParsed = parseIstDateTime(endDateTimeVal);

    if ((!editingEvent || scheduleEditedRef.current) && startParsed && endParsed && endParsed < startParsed) {
      return setErrorMsg(
        "Event End Date & Time (IST) must be after Start Date & Time. (Note: calendar picker uses 24-hour format, e.g. 5:30 PM = 17:30.)",
      );
    }

    if (!saveAsDraft) {
      const requirePublishFields = !editingEvent || editingEvent.status === "draft";
      if (requirePublishFields && !text.trim()) return setErrorMsg("Event description is required.");
      if (requirePublishFields && !startDateTimeVal && !date.trim()) {
        return setErrorMsg("Please select Event Start Date & Time (IST).");
      }
      if (requirePublishFields && !selectedFile && !previewUrl) {
        return setErrorMsg("Please upload an event card image.");
      }
      if (requirePublishFields && !detailPage.hero.title.trim()) {
        return setErrorMsg("Detail page hero title is required.");
      }
      if (
        requirePublishFields &&
        !heroImageFile &&
        !detailPage.hero.imageUrl &&
        !detailPage.hero.image
      ) {
        return setErrorMsg("Please upload a hero section image.");
      }
    }

    if (order.trim() !== "" && (!Number.isInteger(Number(order)) || Number(order) < 0)) {
      return setErrorMsg("Display order must be a whole number greater than or equal to 0.");
    }

    if (saveAsDraft) setSavingDraft(true);
    else setLoading(true);

    try {
      const formData = new FormData();

      const shouldSyncSchedule =
        !editingEvent ||
        scheduleEditedRef.current ||
        !date.trim() ||
        !detailPage.introduction.eventInfo?.date;
      const syncedSchedule = formatIstScheduleFields(startDateTimeVal, endDateTimeVal);
      const resolvedCardDate = (shouldSyncSchedule ? syncedSchedule.badgeDate : "") || date.trim();

      formData.append("title", heading.trim());
      formData.append("heading", heading.trim());
      formData.append("description", text.trim());
      formData.append("text", text.trim());
      const eventDetailUrl = `/events/${createSlug(heading)}`;
      formData.append("eventLink", eventDetailUrl);
      formData.append("link", eventDetailUrl);
      formData.append("date", resolvedCardDate);
      formData.append("category", category);
      formData.append("status", saveAsDraft ? "draft" : "published");
      formData.append("isActive", saveAsDraft ? "false" : "true");
      formData.append("slug", createSlug(heading));

      if (order.trim() !== "") formData.append("order", String(Number(order)));

      if (selectedFile) {
        formData.append("image", selectedFile);
      } else if (previewUrl && !previewUrl.startsWith("blob:")) {
        formData.append("imageUrl", previewUrl);
      }
      if (heroImageFile) formData.append("heroImage", heroImageFile);
      if (agendaImageFile) formData.append("agendaImage", agendaImageFile);

      if (brochureFile) {
        if (brochureFile.size > Math.min(SERVERLESS_SAFE_FILE_BYTES, 2 * 1024 * 1024)) {
          const uploadedBrochure = await uploadMediaDirectToCloudinary({
            file: brochureFile,
            folder: "AIA-Project-Assets/Events/Brochures",
            resourceType: "raw",
            apiBaseUrl: API_URL,
            token: getAdminToken(),
          });
          formData.append("directBrochureUrl", uploadedBrochure.url);
          formData.append("directBrochurePublicId", uploadedBrochure.publicId);
          formData.append("directBrochureFileName", brochureFile.name);
        } else {
          formData.append("brochurePdf", brochureFile);
        }
      } else if (removeExistingBrochure) {
        formData.append("removeBrochure", "true");
      }

      (detailPage.introduction.blocks || []).forEach((block, index) => {
        const file = introductionBlockImages[block._key];
        if (file) formData.append(`introductionBlockImage_${index}`, file);
      });

      Object.entries(contentSectionImages).forEach(([index, file]) => {
        formData.append(`contentSectionImage_${index}`, file);
      });

      (detailPage.introduction.partners || []).forEach((partner, index) => {
        const file = partnerImageFiles[getPartnerImageKey("partners", index)];
        if (file) formData.append(`partnerLogo_${index}`, file);
      });
      (detailPage.introduction.supporters || []).forEach((supporter, index) => {
        const file = partnerImageFiles[getPartnerImageKey("supporters", index)];
        if (file) formData.append(`supporterLogo_${index}`, file);
      });

      const detailPayload = {
        ...detailPage,
        hero: { ...detailPage.hero },
        agenda: { ...detailPage.agenda },
        introduction: {
          ...detailPage.introduction,
          eventInfo: {
            ...detailPage.introduction.eventInfo,
            ...(shouldSyncSchedule && syncedSchedule.fullDate ? { date: syncedSchedule.fullDate } : {}),
            ...(shouldSyncSchedule && syncedSchedule.timing ? { time: syncedSchedule.timing } : {}),
          },
          blocks: (detailPage.introduction.blocks || []).map((block) => ({ ...block })),
        },
        contentSections: (detailPage.contentSections || []).map((section) => ({ ...section })),
      };

      await appendEventSections(formData, eventSections, { allowDraft: saveAsDraft });
      await appendEventContent(formData, eventContent, { allowDraft: saveAsDraft });
      formData.append("detailPage", JSON.stringify(detailPayload));

      let savedEvent;
      if (editingEvent?._id) {
        savedEvent = await updateEvent(editingEvent._id, formData);
      } else {
        savedEvent = await createEvent(formData);
      }

      await clearEventDraft(draftKey);
      if (savedEvent?._id) {
        await clearEventDraft(`edit:${savedEvent._id}`);
      }
      setDraftNotice(null);
      setDraftSavedAt(null);

      if (saveAsDraft) {
        if (savedEvent) {
          setDraftRecord(savedEvent);
          hydrateFromEvent(savedEvent);
        }
        setSuccessMsg(
          "Event saved as draft! You can continue editing right here or resume later from All Events → Drafts.",
        );
      } else {
        setSuccessMsg(
          editingEvent && editingEvent.status !== "draft"
            ? "Event and detail page updated successfully!"
            : "Event and detail page published successfully!",
        );
        if (onEventAdded) onEventAdded();
        resetForm({ clearSavedDraft: true });
      }
    } catch (error) {
      console.error("Save event error:", error);
      const snapshot = buildDraftSnapshot();
      if (hasMeaningfulDraft(snapshot)) {
        const savedTime = await saveEventDraft(draftKey, snapshot);
        if (savedTime) setDraftSavedAt(savedTime);
      }
      setErrorMsg(
        `${error.response?.data?.message ||
        error.message ||
        "Failed to save event. Please try again."
        } Your progress is safely saved in your local draft.`,
      );
    } finally {
      setLoading(false);
      setSavingDraft(false);
    }
  };

  // Cleanup preview URLs on unmount / preview changes.
  useEffect(
    () => () => {
      [
        previewUrl,
        heroImagePreview,
        agendaImagePreview,
        ...Object.values(introductionBlockPreviews),
        ...Object.values(contentSectionPreviews),
        ...Object.values(partnerImagePreviews),
      ].forEach((url) => {
        if (url?.startsWith("blob:")) URL.revokeObjectURL(url);
      });
    },
    [
      previewUrl,
      heroImagePreview,
      agendaImagePreview,
      introductionBlockPreviews,
      contentSectionPreviews,
      partnerImagePreviews,
    ],
  );

  // ------------------------------------------
  // REUSABLE UI
  // ------------------------------------------
  const FieldLabel = ({ children }) => (
    <label className="mb-2 block text-xs font-semibold text-gray-700">{children}</label>
  );

  const SectionHeader = ({ icon: Icon, title, description }) => (
    <div className="flex items-start gap-3 rounded-xl border border-orange-200 bg-[#FFF4F0] p-4">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E25238] text-white">
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <h3 className="text-sm font-semibold text-[#1E293B]">{title}</h3>
        <p className="mt-1 text-xs text-gray-500">{description}</p>
      </div>
    </div>
  );

  const ImageUploader = ({ preview, inputRef, onChange, onRemove, label }) => {
    const internalInputRef = useRef(null);
    const setFileInputRef = (element) => {
      internalInputRef.current = element;
      if (typeof inputRef === "function") inputRef(element);
      else if (inputRef) inputRef.current = element;
    };
    const openFilePicker = () => internalInputRef.current?.click();

    return (
      <div className="space-y-3">
        <FieldLabel>{label}</FieldLabel>
        <input
          ref={setFileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          onChange={onChange}
          className="hidden"
        />
        {preview ? (
          <div className="relative overflow-hidden rounded-xl border border-gray-200">
            <OptimizedImage src={preview} alt={`${label} preview`} className="h-56 w-full object-cover" />
            <button
              type="button"
              onClick={onRemove}
              className="absolute right-3 top-3 flex items-center gap-2 rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white shadow hover:bg-red-700"
            >
              <Trash2 className="h-4 w-4" />
              Remove
            </button>
            <button
              type="button"
              onClick={openFilePicker}
              className="absolute bottom-3 right-3 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-gray-700 shadow hover:bg-gray-100"
            >
              Replace Image
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={openFilePicker}
            className="flex min-h-[170px] w-full flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-[#E25238]/50 bg-orange-50/30 p-5 text-center transition hover:border-[#E25238] hover:bg-orange-50"
          >
            <UploadCloud className="h-9 w-9 text-[#E25238]" />
            <span className="text-sm font-semibold text-gray-700">Upload Image</span>
            <span className="text-xs text-gray-400">JPG, PNG, WEBP, GIF — Maximum 5 MB</span>
          </button>
        )}
      </div>
    );
  };

  // ------------------------------------------
  // UI
  // ------------------------------------------
  return (
    <div className="w-full space-y-6 text-left">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-2xl font-semibold tracking-tight text-[#1E293B]">
              {editingEvent ? "Edit Event" : "Add New Event"}
            </h2>
            {editingEvent?.status === "draft" && (
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                Draft
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-gray-500">
            {editingEvent
              ? "Update the event and its complete detail page."
              : "Create an event and manage its complete detail page."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {draftSavedAt && (
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600">
              <Clock className="h-3.5 w-3.5 text-[#E25238]" />
              Auto-saved at {formatDraftTime(draftSavedAt)}
            </span>
          )}
          <button
            type="button"
            onClick={() => onNavigate?.("all-events")}
            className="w-fit rounded-xl border border-gray-200 px-4 py-2.5 text-xs font-semibold text-gray-600 transition hover:bg-gray-50"
          >
            View All Events
          </button>
        </div>
      </div>

      {draftNotice?.mode === "restored" && (
        <div className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <RotateCcw className="h-4 w-4 shrink-0 text-amber-700" />
            <span>
              Recovered your unsaved local draft from{" "}
              <strong>{formatDraftTime(draftNotice.updatedAt) || "your last session"}</strong>.
              You can continue right where you left off.
            </span>
          </div>
          <button
            type="button"
            onClick={() => resetForm({ clearSavedDraft: true })}
            className="w-fit shrink-0 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100"
          >
            Discard Local Draft
          </button>
        </div>
      )}

      {draftNotice?.mode === "available" && (
        <div className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <RotateCcw className="h-4 w-4 shrink-0 text-amber-700" />
            <span>
              Unsaved local changes from{" "}
              <strong>{formatDraftTime(draftNotice.record?.updatedAt) || "earlier"}</strong> were
              found for this event.
            </span>
          </div>
          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              onClick={() => {
                applyDraftSnapshot(draftNotice.record.payload);
                setDraftSavedAt(draftNotice.record.updatedAt);
                setDraftNotice(null);
              }}
              className="rounded-lg bg-amber-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-800"
            >
              Restore Unsaved Edits
            </button>
            <button
              type="button"
              onClick={async () => {
                await clearEventDraft(draftKey);
                setDraftNotice(null);
              }}
              className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {successMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          {successMsg}
        </div>
      )}
      {errorMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {errorMsg}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-8 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-8"
      >
        {/* EVENT CARD */}
        <section className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <SectionHeader
              icon={ImageIcon}
              title="Event Poster"
              description="Image displayed on the main events listing card."
            />
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className="flex min-h-[260px] cursor-pointer items-center justify-center rounded-2xl border-2 border-dashed border-[#E25238]/60 p-4 text-center transition hover:border-[#E25238] hover:bg-orange-50/40"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleFileChange}
                className="hidden"
              />
              {previewUrl ? (
                <div className="relative h-64 w-full overflow-hidden rounded-xl bg-slate-100">
                  <OptimizedImage src={previewUrl} alt="Event preview" className="h-full w-full object-cover" />
                  {date && (
                    <span className="absolute bottom-3 right-3 rounded-md bg-[#E87568] px-3 py-2 text-xs font-semibold text-white">
                      {date}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeEventImage();
                    }}
                    className="absolute right-3 top-3 rounded-full bg-red-600 p-2 text-white shadow hover:bg-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <UploadCloud className="mx-auto h-10 w-10 text-[#E25238]" />
                  <p className="text-sm font-semibold text-gray-700">
                    Drop event image or <span className="text-[#E25238] underline">browse</span>
                  </p>
                  <p className="text-xs text-gray-400">JPG, PNG, WEBP, GIF — Maximum 5 MB</p>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-5 lg:col-span-7">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <FieldLabel>
                  <Type className="mr-2 inline h-4 w-4 text-[#E25238]" />
                  Event Heading
                </FieldLabel>
                <span className="text-[11px] text-gray-400">{heading.length}/{MAX_HEADING_LEN}</span>
              </div>
              <input
                type="text"
                value={heading}
                maxLength={MAX_HEADING_LEN}
                onChange={(e) => setHeading(e.target.value)}
                placeholder="Enter event heading"
                required
                className={inputClass}
              />
              <p className="mt-1 text-xs text-gray-400">
                Page URL: /events/{createSlug(heading)}
              </p>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <FieldLabel>
                  <AlignLeft className="mr-2 inline h-4 w-4 text-[#E25238]" />
                  Event Description
                </FieldLabel>
                <span className="text-[11px] text-gray-400">{text.length}/{MAX_TEXT_LEN}</span>
              </div>
              <textarea
                rows={4}
                value={text}
                maxLength={MAX_TEXT_LEN}
                onChange={(e) => setText(e.target.value)}
                placeholder="Enter a short event description..."
                required={!eventToEdit}
                className={`${inputClass} resize-y`}
              />
            </div>

            <div>
              <FieldLabel>
                <LinkIcon className="mr-2 inline h-4 w-4 text-[#E25238]" />
                Event Detail Page URL (Auto Generated)
              </FieldLabel>
              <div className="relative">
                <input
                  type="text"
                  value={`/events/${createSlug(heading) || "event-name"}`}
                  readOnly
                  aria-readonly="true"
                  className={`${inputClass} cursor-not-allowed bg-gray-50 pr-24 text-gray-600`}
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md bg-green-50 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-green-700">
                  Auto URL
                </span>
              </div>
              <p className="mt-1.5 text-xs text-gray-500">
                This URL is generated automatically from the Event Heading. It will update as you type.
              </p>
            </div>

            <div className="space-y-4 rounded-xl border border-orange-200 bg-orange-50/30 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center text-xs font-bold text-[#1E293B]">
                  <Calendar className="mr-2 inline h-4 w-4 text-[#E25238]" />
                  Event Date & Time (IST)
                </span>
                <span className="text-[11px] font-medium text-gray-500">
                  Single source for Card Badge, Event Info & Calendar
                </span>
              </div>
              <div className="grid grid-cols-1 gap-4">
                <IstDateTimeField
                  label="Event Start Date & Time (IST)"
                  value={detailPage.introduction.eventInfo?.startDateTime || ""}
                  defaultHour24="10"
                  defaultMinute="00"
                  onChange={(val) => handleScheduleChange("startDateTime", val)}
                />
                <IstDateTimeField
                  label="Event End Date & Time (IST)"
                  value={detailPage.introduction.eventInfo?.endDateTime || ""}
                  defaultHour24="17"
                  defaultMinute="00"
                  onChange={(val) => handleScheduleChange("endDateTime", val)}
                />
              </div>
              {(date || detailPage.introduction.eventInfo?.date || detailPage.introduction.eventInfo?.time) && (
                <div className="flex flex-wrap gap-2 text-xs text-slate-600">
                  {date && (
                    <span className="rounded-md bg-white px-2.5 py-1 border border-orange-200">
                      <strong>Card Badge:</strong> {date}
                    </span>
                  )}
                  {detailPage.introduction.eventInfo?.date && (
                    <span className="rounded-md bg-white px-2.5 py-1 border border-orange-200">
                      <strong>Full Date:</strong> {detailPage.introduction.eventInfo.date}
                    </span>
                  )}
                  {detailPage.introduction.eventInfo?.time && (
                    <span className="rounded-md bg-white px-2.5 py-1 border border-orange-200">
                      <strong>Timing:</strong> {detailPage.introduction.eventInfo.time}
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <FieldLabel>
                  <Tag className="mr-2 inline h-4 w-4 text-[#E25238]" />
                  Event Category
                </FieldLabel>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className={`${inputClass} bg-white`}
                >
                  {categories.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </div>
              <div>
                <FieldLabel>Event Display Order</FieldLabel>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={order}
                  onChange={(e) => setOrder(e.target.value)}
                  placeholder={eventToEdit ? "Existing order" : "Leave blank for automatic order"}
                  className={inputClass}
                />
              </div>
            </div>
            <p className="-mt-2 text-xs text-gray-500">
              Lower numbers appear first. Leave order blank to keep the existing order when editing or use automatic order for a new event.
            </p>

            {/* BROCHURE PDF (temporarily hidden; unused on frontend)
            <div className="space-y-3 rounded-xl border border-gray-200 p-4">
              <div>
                <FieldLabel>Event Brochure (PDF)</FieldLabel>
                <p className="text-xs text-gray-500">
                  Upload a PDF brochure. Maximum file size: 20 MB.
                </p>
              </div>
              <input
                ref={brochureInputRef}
                type="file"
                accept="application/pdf,.pdf"
                onChange={handleBrochureChange}
                className="hidden"
              />
              {brochureFileName && !removeExistingBrochure ? (
                <div className="flex flex-col gap-3 rounded-lg border border-green-200 bg-green-50 p-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-center gap-3">
                    <FileText className="h-8 w-8 shrink-0 text-red-600" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-gray-800">{brochureFileName}</p>
                      <p className="text-xs text-gray-500">
                        {brochureFile ? "New PDF selected" : "Existing brochure"}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      onClick={() => brochureInputRef.current?.click()}
                      className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                    >
                      Replace PDF
                    </button>
                    <button
                      type="button"
                      onClick={removeBrochure}
                      className="rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => brochureInputRef.current?.click()}
                  className="flex w-full items-center justify-center gap-3 rounded-xl border-2 border-dashed border-[#E25238]/50 bg-orange-50/30 p-5 text-sm font-semibold text-gray-700 hover:bg-orange-50"
                >
                  <UploadCloud className="h-6 w-6 text-[#E25238]" />
                  {removeExistingBrochure ? "Upload Replacement PDF" : "Upload PDF Brochure"}
                </button>
              )}
              {removeExistingBrochure && !brochureFile && (
                <p className="text-xs font-medium text-red-600">
                  Existing brochure will be removed when you update the event.
                </p>
              )}
            </div>
            */}
          </div>
        </section>

        {/* DETAIL PAGE CMS */}
        <section className="overflow-hidden rounded-2xl border border-gray-200">
          <button
            type="button"
            onClick={() => setDetailPageOpen((previous) => !previous)}
            className="flex w-full items-center justify-between gap-4 bg-[#FFF4F0] p-5 text-left"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#E25238] text-white">
                <Layers className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold text-[#1E293B]">Event Detail Page CMS</h3>
                <p className="mt-1 text-xs text-gray-500">Manage hero, introduction, agenda and content sections.</p>
              </div>
            </div>
            {detailPageOpen ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
          </button>

          {detailPageOpen && (
            <div className="space-y-8 p-5 sm:p-7">
              {/* HERO */}
              <div className="space-y-5">
                <div>
                  <h3 className="text-lg font-semibold text-[#1E293B]">1. Hero Section</h3>
                  <p className="mt-1 text-xs text-gray-500">Main banner content for the event detail page.</p>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <FieldLabel>Hero Eyebrow</FieldLabel>
                    <input className={inputClass} value={detailPage.hero.eyebrow} onChange={(e) => updateHero("eyebrow", e.target.value)} placeholder="AIA EVENT" />
                  </div>
                  <div>
                    <FieldLabel>Hero Title</FieldLabel>
                    <input className={inputClass} value={detailPage.hero.title} onChange={(e) => updateHero("title", e.target.value)} placeholder="Enter hero title" />
                  </div>
                </div>
                <div>
                  <FieldLabel>Hero Subtitle</FieldLabel>
                  <input className={inputClass} value={detailPage.hero.subtitle} onChange={(e) => updateHero("subtitle", e.target.value)} placeholder="Enter subtitle" />
                </div>
                <div>
                  <FieldLabel>Hero Description</FieldLabel>
                  <textarea rows={4} className={inputClass} value={detailPage.hero.description} onChange={(e) => updateHero("description", e.target.value)} placeholder="Enter hero description" />
                </div>
                <div>
                  <FieldLabel>Hero Image Alt Text</FieldLabel>
                  <input className={inputClass} value={detailPage.hero.imageAlt} onChange={(e) => updateHero("imageAlt", e.target.value)} placeholder="Describe the hero image" />
                </div>
                <ImageUploader label="Hero Image Upload" preview={heroImagePreview} inputRef={heroImageInputRef} onChange={handleHeroImageChange} onRemove={removeHeroImage} />
              </div>

              <div className="border-t border-gray-100" />

              {/* INTRODUCTION */}
              <div className="space-y-5">
                <div>
                  <h3 className="text-lg font-semibold text-[#1E293B]">2. Introduction Section</h3>
                  <p className="mt-1 text-xs text-gray-500">Add introductory content and image.</p>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <FieldLabel>Eyebrow</FieldLabel>
                    <input className={inputClass} value={detailPage.introduction.eyebrow} onChange={(e) => updateIntroduction("eyebrow", e.target.value)} placeholder="ABOUT THE EVENT" />
                  </div>
                  <div>
                    <FieldLabel>Title</FieldLabel>
                    <input className={inputClass} value={detailPage.introduction.title} onChange={(e) => updateIntroduction("title", e.target.value)} placeholder="Introduction title" />
                  </div>
                </div>
                <div>
                  <FieldLabel>Description</FieldLabel>
                  <textarea rows={3} className={inputClass} value={detailPage.introduction.description} onChange={(e) => updateIntroduction("description", e.target.value)} placeholder="Introduction description" />
                </div>

                {/* EVENT INFORMATION */}
                <div className="space-y-5 rounded-2xl border border-orange-200 bg-orange-50/30 p-5">
                  <SectionHeader icon={Calendar} title="Event Information" description="These details appear in the event sidebar." />
                  <div className="rounded-xl border border-orange-200/80 bg-white px-4 py-3 text-xs text-slate-600">
                    <span className="font-semibold text-[#1E293B]">Synced Event Date & Timing (IST): </span>
                    {detailPage.introduction.eventInfo?.date || date || "Select Event Start Date & Time (IST) in the Event Card section above."}
                    {detailPage.introduction.eventInfo?.time ? ` • ${detailPage.introduction.eventInfo.time}` : ""}
                  </div>
                  <div>
                    <FieldLabel>Venue / Complete Address</FieldLabel>
                    <textarea rows={3} className={inputClass} value={detailPage.introduction.eventInfo?.venue || ""} onChange={(e) => updateEventInfo("venue", e.target.value)} placeholder="Research and Innovation Park, IIT Delhi, Hauz Khas, New Delhi - 110016" />
                  </div>
                  <div>
                    <FieldLabel>Google Form Registration URL</FieldLabel>
                    <input type="url" className={inputClass} value={detailPage.introduction.eventInfo?.registrationLink || ""} onChange={(e) => updateEventInfo("registrationLink", e.target.value)} placeholder="https://docs.google.com/forms/d/e/..." />
                  </div>
                  <div>
                    <FieldLabel>Google Maps Location URL (Optional)</FieldLabel>
                    <input type="url" className={inputClass} value={detailPage.introduction.eventInfo?.locationLink || ""} onChange={(e) => updateEventInfo("locationLink", e.target.value)} placeholder="https://maps.google.com/..." />
                    <p className="mt-1 text-xs text-gray-500">Leave blank to generate directions from the venue address.</p>
                  </div>
                </div>

                {/* PARTNERS AND SUPPORTERS */}
                {[
                  { field: "partners", title: "Contributing Partners" },
                  { field: "supporters", title: "Supported By" },
                ].map(({ field, title }) => (
                  <div key={field} className="space-y-4 rounded-2xl border border-gray-200 p-5">
                    <h3 className="text-base font-semibold text-[#1E293B]">{title}</h3>
                    {(detailPage.introduction[field] || []).map((partner, index) => (
                      <div key={partner._id || index} className="space-y-3 rounded-xl border bg-gray-50 p-4">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-semibold">{title} #{index + 1}</span>
                          <button type="button" onClick={() => removePartner(field, index)} className="rounded-lg p-2 text-red-600 hover:bg-red-50">
                            <Trash2 size={16} />
                          </button>
                        </div>
                        <input className={inputClass} placeholder="Partner / Supporter name" value={partner.name || ""} onChange={(e) => updatePartner(field, index, "name", e.target.value)} />
                        <ImageUploader
                          label={`${title} Logo`}
                          preview={partnerImagePreviews[getPartnerImageKey(field, index)] || partner.logo || ""}
                          inputRef={(element) => { partnerImageInputRefs.current[getPartnerImageKey(field, index)] = element; }}
                          onChange={(e) => handlePartnerImageChange(e, field, index)}
                          onRemove={() => removePartnerImage(field, index)}
                        />
                      </div>
                    ))}
                    <button type="button" onClick={() => addPartner(field)} className="inline-flex items-center gap-2 rounded-lg border border-[#E25238] px-4 py-2.5 text-xs font-semibold text-[#E25238] hover:bg-orange-50">
                      <Plus size={16} /> Add {field === "partners" ? "Partner" : "Supporter"}
                    </button>
                  </div>
                ))}

                {/* CONTACT DETAILS */}
                <div className="space-y-4 rounded-2xl border border-gray-200 p-5">
                  <h3 className="text-base font-semibold text-[#1E293B]">Event Contact Details</h3>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <FieldLabel>Contact Email</FieldLabel>
                      <input type="email" className={inputClass} value={detailPage.introduction.contact?.email || ""} onChange={(e) => updateContact("email", e.target.value)} placeholder="events@example.com" />
                    </div>
                    <div>
                      <FieldLabel>Contact Phone</FieldLabel>
                      <input type="tel" className={inputClass} value={detailPage.introduction.contact?.phone || ""} onChange={(e) => updateContact("phone", e.target.value)} placeholder="+91 9876543210" />
                    </div>
                  </div>
                  <div>
                    <FieldLabel>Website URL</FieldLabel>
                    <input type="url" className={inputClass} value={detailPage.introduction.contact?.website || ""} onChange={(e) => updateContact("website", e.target.value)} placeholder="https://example.com" />
                  </div>
                </div>

                {/* DYNAMIC INTRODUCTION BLOCKS */}
                <div className="space-y-4">
                  {(detailPage.introduction.blocks || []).map((block, index) => (
                    <div key={block._key || index} className="space-y-4 rounded-xl border border-gray-200 bg-white p-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <span className="text-xs font-semibold uppercase text-[#E25238]">
                            {block.type === "heading" ? "Heading" : block.type === "image" ? "Image" : ["list", "bullet", "bullets"].includes(block.type) ? "Bullet Points" : "Paragraph"}
                          </span>
                          <span className="ml-2 text-xs text-gray-400">Block {index + 1}</span>
                        </div>
                        <div className="flex gap-1">
                          <button type="button" disabled={index === 0} onClick={() => moveIntroductionBlock(index, -1)} className="rounded-lg border p-2 disabled:opacity-30" aria-label="Move block up"><ChevronUp className="h-4 w-4" /></button>
                          <button type="button" disabled={index === detailPage.introduction.blocks.length - 1} onClick={() => moveIntroductionBlock(index, 1)} className="rounded-lg border p-2 disabled:opacity-30" aria-label="Move block down"><ChevronDown className="h-4 w-4" /></button>
                          <button type="button" onClick={() => removeIntroductionBlock(index)} className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50" aria-label="Remove block"><Trash2 className="h-4 w-4" /></button>
                        </div>
                      </div>

                      {block.type === "heading" && (
                        <div>
                          <FieldLabel>Introduction Sub-heading</FieldLabel>
                          <input className={inputClass} value={block.text || ""} onChange={(e) => updateIntroductionBlock(index, "text", e.target.value)} placeholder="Enter sub-heading" />
                        </div>
                      )}
                      {block.type === "paragraph" && (
                        <div>
                          <FieldLabel>Paragraph Content</FieldLabel>
                          <textarea rows={4} className={inputClass} value={block.text || ""} onChange={(e) => updateIntroductionBlock(index, "text", e.target.value)} placeholder="Write introduction paragraph..." />
                        </div>
                      )}
                      {["list", "bullet", "bullets"].includes(block.type) && (
                        <div className="space-y-3 rounded-xl border border-orange-200 bg-orange-50/40 p-4">
                          <div>
                            <FieldLabel>Bullet Points</FieldLabel>
                            <p className="text-xs text-gray-500">Add each point separately. These will appear as a bulleted list on the event detail page.</p>
                          </div>
                          {(block.items || [""]).map((item, itemIndex) => (
                            <div key={itemIndex} className="flex items-start gap-2">
                              <span className="mt-3.5 h-2 w-2 shrink-0 rounded-full bg-[#E25238]" />
                              <textarea rows={2} className={inputClass} value={item || ""} onChange={(e) => updateIntroductionListItem(index, itemIndex, e.target.value)} placeholder={`Bullet point ${itemIndex + 1}`} />
                              <button type="button" onClick={() => removeIntroductionListItem(index, itemIndex)} className="mt-1 rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50" aria-label={`Remove bullet point ${itemIndex + 1}`}><Trash2 className="h-4 w-4" /></button>
                            </div>
                          ))}
                          <button type="button" onClick={() => addIntroductionListItem(index)} className="inline-flex items-center gap-2 rounded-lg border border-[#E25238] bg-white px-4 py-2.5 text-xs font-semibold text-[#E25238] hover:bg-orange-50"><Plus className="h-4 w-4" /> Add Bullet Point</button>
                        </div>
                      )}
                      {block.type === "image" && (
                        <div className="space-y-4">
                          <div>
                            <FieldLabel>Introduction Image</FieldLabel>
                            <input
                              ref={(element) => { introductionBlockImageInputRefs.current[block._key || String(index)] = element; }}
                              type="file"
                              accept="image/png,image/jpeg,image/webp,image/gif"
                              onChange={(e) => handleIntroductionBlockImageChange(e, block._key || String(index))}
                              className="hidden"
                            />
                            {introductionBlockPreviews[block._key || String(index)] ? (
                              <div className="relative overflow-hidden rounded-xl border border-gray-200">
                                <OptimizedImage src={introductionBlockPreviews[block._key || String(index)]} alt={block.imageAlt || "Introduction preview"} className="h-56 w-full object-cover" />
                                <div className="absolute right-3 top-3 flex gap-2">
                                  <button type="button" onClick={() => introductionBlockImageInputRefs.current[block._key || String(index)]?.click()} className="rounded-lg bg-white px-3 py-2 text-xs font-semibold text-gray-700 shadow">Replace</button>
                                  <button type="button" onClick={() => removeIntroductionBlockImage(block._key || String(index))} className="rounded-lg bg-red-600 p-2 text-white shadow" aria-label="Remove image"><Trash2 className="h-4 w-4" /></button>
                                </div>
                              </div>
                            ) : (
                              <button type="button" onClick={() => introductionBlockImageInputRefs.current[block._key || String(index)]?.click()} className="flex min-h-[150px] w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#E25238]/50 bg-orange-50/30 p-5 hover:bg-orange-50">
                                <UploadCloud className="h-8 w-8 text-[#E25238]" />
                                <span className="text-sm font-semibold text-gray-700">Upload Introduction Image</span>
                                <span className="text-xs text-gray-400">JPG, PNG, WEBP, GIF — Maximum 5 MB</span>
                              </button>
                            )}
                          </div>
                          <div>
                            <FieldLabel>Image Alt Text</FieldLabel>
                            <input className={inputClass} value={block.imageAlt || ""} onChange={(e) => updateIntroductionBlock(index, "imageAlt", e.target.value)} placeholder="Describe the image" />
                          </div>
                          <div>
                            <FieldLabel>Image Caption</FieldLabel>
                            <textarea rows={2} className={inputClass} value={block.caption || ""} onChange={(e) => updateIntroductionBlock(index, "caption", e.target.value)} placeholder="Write image caption (optional)" />
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="rounded-xl border border-dashed border-gray-300 bg-slate-50 p-4">
                  <h4 className="mb-1 text-sm font-semibold text-[#1E293B]">Add Introduction Content</h4>
                  <p className="mb-4 text-xs text-gray-500">Choose the content type you want to add. You can rearrange blocks anytime.</p>
                  <div className="flex flex-wrap gap-2">
                    {[["paragraph", "Paragraph"], ["list", "Bullet Points"], ["image", "Image"], ["heading", "Heading"]].map(([type, label]) => (
                      <button key={type} type="button" onClick={() => addIntroductionBlock(type)} className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-xs font-semibold text-gray-700 transition hover:border-[#E25238] hover:bg-orange-50 hover:text-[#E25238]">
                        <Plus className="h-4 w-4" /> Add {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-100" />

              {/* AGENDA */}
              <div className="space-y-5">
                <div>
                  <h3 className="text-lg font-semibold text-[#1E293B]">3. Event Agenda</h3>
                  <p className="mt-1 text-xs text-gray-500">Add schedule items, timings and descriptions.</p>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <FieldLabel>Agenda Eyebrow</FieldLabel>
                    <input className={inputClass} value={detailPage.agenda.eyebrow} onChange={(e) => updateAgenda("eyebrow", e.target.value)} placeholder="EVENT SCHEDULE" />
                  </div>
                  <div>
                    <FieldLabel>Agenda Title</FieldLabel>
                    <input className={inputClass} value={detailPage.agenda.title} onChange={(e) => updateAgenda("title", e.target.value)} placeholder="Event Agenda" />
                  </div>
                </div>
                <div>
                  <FieldLabel>Agenda Description</FieldLabel>
                  <textarea rows={2} className={inputClass} value={detailPage.agenda.description} onChange={(e) => updateAgenda("description", e.target.value)} placeholder="Agenda introduction" />
                </div>
                <div className="space-y-4">
                  <ImageUploader label="Agenda Section Image" preview={agendaImagePreview} inputRef={agendaImageInputRef} onChange={handleAgendaImageChange} onRemove={removeAgendaImage} />
                  <div>
                    <FieldLabel>Agenda Image Alt Text</FieldLabel>
                    <input className={inputClass} value={detailPage.agenda.imageAlt} onChange={(e) => updateAgenda("imageAlt", e.target.value)} placeholder="Describe the agenda image" />
                  </div>
                </div>
                <div className="space-y-4">
                  {detailPage.agenda.items.map((item, index) => (
                    <div key={index} className="space-y-3 rounded-xl border border-gray-200 p-4">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-semibold text-gray-700">Agenda Item {index + 1}</h4>
                        <button type="button" onClick={() => removeAgendaItem(index)} className="rounded-lg p-2 text-red-600 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
                      </div>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <FieldLabel>Session Time (Optional)</FieldLabel>
                          <input className={inputClass} value={item.time} onChange={(e) => updateAgendaItem(index, "time", e.target.value)} placeholder="10:00 AM" />
                        </div>
                        <div>
                          <FieldLabel>Session Title</FieldLabel>
                          <input className={inputClass} value={item.title} onChange={(e) => updateAgendaItem(index, "title", e.target.value)} placeholder="Session title" />
                        </div>
                      </div>
                      <div>
                        <FieldLabel>Session Description (Optional)</FieldLabel>
                        <textarea rows={2} className={inputClass} value={item.description || ""} onChange={(e) => updateAgendaItem(index, "description", e.target.value)} placeholder="Session description (optional)" />
                      </div>
                      <div className="space-y-2">
                        <FieldLabel>Agenda Item Link (Optional)</FieldLabel>
                        <input type="text" className={inputClass} value={item.link || ""} onChange={(e) => updateAgendaItem(index, "link", e.target.value)} placeholder="https://example.com or /workshop-details" />
                        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-gray-600">
                          <input type="checkbox" checked={Boolean(item.external)} onChange={(e) => updateAgendaItem(index, "external", e.target.checked)} className="h-4 w-4 rounded border-gray-300 accent-[#E25238]" />
                          Open this link in a new tab
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
                <button type="button" onClick={addAgendaItem} className="inline-flex items-center gap-2 rounded-lg border border-[#E25238] px-4 py-2.5 text-xs font-semibold text-[#E25238] hover:bg-orange-50">
                  <Plus className="h-4 w-4" /> Add Agenda Item
                </button>
              </div>

              <div className="border-t border-gray-100" />

              {/* ADDITIONAL CONTENT SECTIONS */}
              <div className="space-y-5">
                <div>
                  <h3 className="text-lg font-semibold text-[#1E293B]">4. Additional Content Sections</h3>
                  <p className="mt-1 text-xs text-gray-500">Every content section can have its own uploaded image.</p>
                </div>
                {detailPage.contentSections.map((section, index) => (
                  <div key={section._sectionKey || index} className="space-y-4 rounded-xl border border-gray-200 p-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-semibold text-gray-800">Content Section {index + 1}</h4>
                      <button type="button" onClick={() => removeContentSection(index)} className="rounded-lg p-2 text-red-600 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <input className={inputClass} value={section.eyebrow} onChange={(e) => updateContentSection(index, "eyebrow", e.target.value)} placeholder="Section eyebrow" />
                      <input className={inputClass} value={section.title} onChange={(e) => updateContentSection(index, "title", e.target.value)} placeholder="Section title" />
                    </div>
                    <textarea rows={3} className={inputClass} value={section.description} onChange={(e) => updateContentSection(index, "description", e.target.value)} placeholder="Section description" />
                    <div className="space-y-3">
                      <FieldLabel>Paragraphs</FieldLabel>
                      {section.paragraphs.map((paragraph, paragraphIndex) => (
                        <div key={paragraphIndex} className="flex gap-2">
                          <textarea rows={2} className={inputClass} value={paragraph} onChange={(e) => updateContentParagraph(index, paragraphIndex, e.target.value)} placeholder={`Paragraph ${paragraphIndex + 1}`} />
                          <button type="button" onClick={() => removeContentParagraph(index, paragraphIndex)} className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"><X className="h-4 w-4" /></button>
                        </div>
                      ))}
                      <button type="button" onClick={() => addContentParagraph(index)} className="inline-flex items-center gap-2 text-xs font-semibold text-[#E25238]"><Plus className="h-4 w-4" /> Add Paragraph</button>
                    </div>
                    <ImageUploader
                      label={`Content Section ${index + 1} Image`}
                      preview={contentSectionPreviews[index] || ""}
                      inputRef={(element) => { contentImageInputRefs.current[index] = element; }}
                      onChange={(e) => handleContentImageChange(e, index)}
                      onRemove={() => removeContentImage(index)}
                    />
                    <div>
                      <FieldLabel>Image Alt Text</FieldLabel>
                      <input className={inputClass} value={section.imageAlt} onChange={(e) => updateContentSection(index, "imageAlt", e.target.value)} placeholder="Image alt text" />
                    </div>
                    <div>
                      <FieldLabel>Image Position</FieldLabel>
                      <select className={`${inputClass} bg-white`} value={section.imagePosition} onChange={(e) => updateContentSection(index, "imagePosition", e.target.value)}>
                        <option value="right">Right</option>
                        <option value="left">Left</option>
                      </select>
                    </div>
                  </div>
                ))}
                <button type="button" onClick={addContentSection} className="inline-flex items-center gap-2 rounded-lg border border-[#E25238] px-4 py-2.5 text-xs font-semibold text-[#E25238] hover:bg-orange-50">
                  <Plus className="h-4 w-4" /> Add Content Section
                </button>
              </div>
            </div>
          )}
        </section>

        <EventSectionEditor value={eventSections} onChange={setEventSections} />
        <EventContentEditor value={eventContent} onChange={setEventContent} />

        {/* FORM ACTIONS */}
        <div className="flex flex-wrap gap-3 border-t border-gray-100 pt-5">
          <button
            type="submit"
            disabled={loading || savingDraft}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#E25238] px-7 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-[#C9452E] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {editingEvent && editingEvent.status !== "draft" ? "Updating..." : "Publishing..."}
              </>
            ) : editingEvent && editingEvent.status !== "draft" ? (
              "Update Event"
            ) : (
              "Publish Event"
            )}
          </button>

          <button
            type="button"
            onClick={(e) => handleSubmit(e, { saveAsDraft: true })}
            disabled={loading || savingDraft}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#20466C] bg-white px-6 py-3 text-sm font-semibold text-[#20466C] transition hover:bg-[#20466C] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {savingDraft ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving Draft...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                {editingEvent?.status === "draft" ? "Update Draft" : "Save as Draft"}
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => resetForm({ clearSavedDraft: true })}
            disabled={loading || savingDraft}
            className="rounded-xl border border-gray-300 px-6 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
          >
            Reset Form
          </button>
        </div>
      </form>
    </div>
  );
}
