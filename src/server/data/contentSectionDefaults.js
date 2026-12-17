// Content each CMS text section starts with, so the page looks the same as
// before until the admin edits it. Also used as the frontend fallback.
export const CONTENT_SECTION_DEFAULTS = {
  "aims-objectives/blended-learning": {
    pageKey: "aims-objectives",
    sectionKey: "blended-learning",
    heading: "Blended learning",
    paragraphs: [
      "Blended learning, the teaching practice that combines teaching methods from both face-to-face and online learning, is an established, rapidly growing instructional model that is proving highly effective in helping institutions address the challenges of limited resources and the expectations of 21st century learners. The model extends classroom instruction beyond the normal hours, supports credit recovery programs, enhances professional development for teachers and delivers enriched learning opportunities for accelerated students.",
      "AIA Campus Connect implements blended learning in a variety of ways, ranging from models in which curriculum is fully online with face-to-face interaction in laboratory sessions, to models in which face-to-face classroom instruction is integrated with online components. The rapid growth of blended learning has been a catalyst for additional instructional transformation, including:",
    ],
    bullets: [
      "Evolving pedagogy in which teachers’ roles include facilitation, student mentoring and differentiating instruction for individual learners,",
      "Increased flexibility and personalization of students’ learning experiences",
      "Strategic uses of technology as colleges tap the capabilities of the learning management systems to support a wider range of instructional programs.",
    ],
    closingParagraphs: [
      "The intent of AIA Campus Connect programme is to showcase this blended learning model’s potential and ignite faculty and students with new conversations about Integrated Automation learning and relevance to career needs in Industry.",
    ],
    buttonLabel: "View Sample",
    buttonUrl: "/samples/campus-connect/download",
    showButton: true,
    isActive: true,
  },
};

export const getContentSectionDefault = (pageKey, sectionKey) =>
  CONTENT_SECTION_DEFAULTS[`${pageKey}/${sectionKey}`] || null;
