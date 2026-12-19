// Shared domain types. Kept free of framework imports so the engine can be unit-tested with plain Node.

export type Dimension =
  | "infrastructure"
  | "security"
  | "software"
  | "data"
  | "ai"
  | "business"
  | "people"
  | "leadership"
  | "creativity"
  | "analytical";

export const DIMENSIONS: Dimension[] = [
  "infrastructure",
  "security",
  "software",
  "data",
  "ai",
  "business",
  "people",
  "leadership",
  "creativity",
  "analytical",
];

export const DIMENSION_LABELS: Record<Dimension, string> = {
  infrastructure: "Systems & infrastructure",
  security: "Security mindset",
  software: "Building software",
  data: "Working with data",
  ai: "AI & machine learning",
  business: "Business problems",
  people: "Communication & people",
  leadership: "Organising & leading",
  creativity: "Design & creativity",
  analytical: "Logical & analytical thinking",
};

/** A = first option, B = second option. Every question also accepts both / neither / unsure. */
export type Choice = "A" | "B" | "both" | "neither" | "unsure";

export type Effect = Partial<Record<Dimension, number>>;

export type PreferenceKey =
  | "coding"
  | "teamwork"
  | "remote"
  | "mobility"
  | "salaryPriority"
  | "stability"
  | "learning"
  | "background"
  | "pace"
  | "aiAttitude";

export interface Question {
  id: string;
  topic: string;
  prompt: string;
  helper?: string;
  a: { label: string; effect?: Effect; pref?: [PreferenceKey, string] };
  b: { label: string; effect?: Effect; pref?: [PreferenceKey, string] };
  /** Preference recorded when the user picks "both". */
  bothPref?: [PreferenceKey, string];
  neitherPref?: [PreferenceKey, string];
  /** Adaptive rule: only asked when this returns true for the current state. */
  when?: (s: AssessmentState) => boolean;
}

export interface AssessmentState {
  answers: Record<string, Choice>;
  scores: Record<Dimension, number>;
  prefs: Partial<Record<PreferenceKey, string>>;
}

export interface Career {
  slug: string;
  title: string;
  oneLiner: string;
  dayToDay: string[];
  weights: Effect;
  /** 1 (gentle) to 5 (steep) for someone starting from a non-technical background. */
  difficulty: 1 | 2 | 3 | 4 | 5;
  codingLevel: "low" | "medium" | "high";
  skills: string[];
  progression: string[];
  international: string;
  ai: {
    automatable: string[];
    human: string[];
    change: string;
    valuableSkills: string[];
    howToUse: string[];
  };
  roadmap: RoadmapMonth[];
}

export interface RoadmapMonth {
  title: string;
  weeks: string[];
  resources: { label: string; url: string }[];
  project?: string;
}

export interface CareerMatch {
  slug: string;
  title: string;
  fit: number; // 0-100
  band: "strong" | "explore" | "less";
  reasons: string[];
  cautions: string[];
}

export interface Report {
  createdAt: string;
  topDimensions: { dim: Dimension; label: string; score: number }[];
  strengths: string[];
  gaps: string[];
  matches: CareerMatch[];
  prefs: AssessmentState["prefs"];
  answeredCount: number;
  unsureCount: number;
}

export interface Source {
  label: string;
  url: string;
}

export interface Programme {
  id: string;
  university: string;
  universityUrl: string;
  city: string;
  country: string; // country code
  name: string;
  subject: string;
  degree: string;
  language: string;
  durationMonths: number | null;
  studyMode: string;
  ects: number | null;
  tuitionNonEU: string | null; // human-readable, as published
  tuitionNonEUAnnualEUR: number | null; // for filtering; null when not verified
  freeForNonEU: boolean | null; // null = not verified
  tuitionNote?: string;
  entryRequirements: string[];
  englishRequirement: string | null;
  documents: string[];
  deadline: string | null;
  scholarships: string | null;
  programmeUrl: string;
  applyUrl: string;
  lastChecked: string; // ISO date
  sources: Source[];
}

export interface CountryGuide {
  code: string;
  name: string;
  tuitionSummary: string;
  postStudyWork: string;
  studentVisa: string;
  skilledPathways: string;
  occupationLists: string;
  skillsAssessment: string;
  englishTests: string;
  recognition: string;
  costsNote: string;
  officialLinks: Source[];
  lastChecked: string;
}
