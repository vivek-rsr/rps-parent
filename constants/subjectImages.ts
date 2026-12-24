export const TIMETABLE_HEADER_IMAGE = require("@/assets/images/features/timetable.png");

export const SUBJECT_IMAGES: Record<string, number> = {
  hindi: require("@/assets/images/subjects/hindi.png"),
    english: require("@/assets/images/subjects/english.png"),
    mathematics: require("@/assets/images/subjects/maths.png"),
    math: require("@/assets/images/subjects/maths.png"),
    sanskrit: require("@/assets/images/subjects/sanskrit.png"),
    geography: require("@/assets/images/subjects/geography.png"),
    history: require("@/assets/images/subjects/history.png"),
    politicalScience: require("@/assets/images/subjects/political-science.png"),
    "political science": require("@/assets/images/subjects/political-science.png"),
    civics: require("@/assets/images/subjects/political-science.png"),
    biology: require("@/assets/images/subjects/biology.png"),
    physics: require("@/assets/images/subjects/physics.png"),
    chemistry: require("@/assets/images/subjects/chemistry.png"),
    science: require("@/assets/images/subjects/biology.png"),
    computer: require("@/assets/images/subjects/computer.png"),
    computerScience: require("@/assets/images/subjects/computer.png"),
    music: require("@/assets/images/subjects/music.png"),
    dance: require("@/assets/images/subjects/dance.png"),
    art: require("@/assets/images/subjects/arts.png"),
    drawing: require("@/assets/images/subjects/arts.png"),
    physicalEducation: require("@/assets/images/subjects/pe.png"),
    "physical education": require("@/assets/images/subjects/pe.png"),
    pe: require("@/assets/images/subjects/pe.png"),
    sports: require("@/assets/images/subjects/pe.png"),
    economics: require("@/assets/images/subjects/economics.png"),
    commerce: require("@/assets/images/subjects/economics.png"),
    accountancy: require("@/assets/images/subjects/economics.png"),
    businessStudies: require("@/assets/images/subjects/business.png"),
};

export const FALLBACK_SUBJECT_IMAGE = require("@/assets/images/subjects/fallback.png");

export function getSubjectImage(subjectName?: string | null): number {
  if (!subjectName) return FALLBACK_SUBJECT_IMAGE;

  const key = subjectName.trim().toLowerCase();

  if (SUBJECT_IMAGES[key]) return SUBJECT_IMAGES[key];

  // Fuzzy matching
  for (const k of Object.keys(SUBJECT_IMAGES)) {
    if (key.includes(k)) return SUBJECT_IMAGES[k];
  }
  if (key.includes("math")) return SUBJECT_IMAGES.mathematics;
  if (key.includes("eng")) return SUBJECT_IMAGES.english;
  if (key.includes("sci")) return SUBJECT_IMAGES.science;
  if (key.includes("pol")) return SUBJECT_IMAGES["political science"];
  if (key.includes("phys")) return SUBJECT_IMAGES.physics;
  if (key.includes("chem")) return SUBJECT_IMAGES.chemistry;
  if (key.includes("bio")) return SUBJECT_IMAGES.biology;
  if (key.includes("hist")) return SUBJECT_IMAGES.history;
  if (key.includes("geo")) return SUBJECT_IMAGES.geography;
  if (key.includes("san")) return SUBJECT_IMAGES.sanskrit;
  if (key.includes("hin")) return SUBJECT_IMAGES.hindi;
  if (key.includes("dan")) return SUBJECT_IMAGES.dance;
  if (key.includes("mus")) return SUBJECT_IMAGES.music;
  if (key.includes("art") || key.includes("draw")) return SUBJECT_IMAGES.art;
  if (key.includes("pe") || key.includes("sport")) return SUBJECT_IMAGES.pe;

  return FALLBACK_SUBJECT_IMAGE;
}