import type { AssessmentState, Question } from "../types.ts";

const high = (s: AssessmentState, d: keyof AssessmentState["scores"], min = 2) => s.scores[d] >= min;
const picked = (s: AssessmentState, id: string, ...c: string[]) => c.includes(s.answers[id] ?? "");

/**
 * Conversational two-option questions. Every question also offers "Both", "Neither" and "I don't know yet".
 * Questions with a `when` rule are follow-ups that only appear when earlier answers make them relevant.
 */
export const QUESTIONS: Question[] = [
  // ---- Warm-up: background and situation
  {
    id: "background",
    topic: "Where you are now",
    prompt: "Which describes your background better?",
    helper: "There is no wrong answer. This just helps us calibrate learning difficulty.",
    a: { label: "I've studied or worked in IT, computing or engineering.", pref: ["background", "technical"] },
    b: { label: "My background is in business, arts, health or another field.", pref: ["background", "non-technical"] },
    bothPref: ["background", "mixed"],
    neitherPref: ["background", "early"],
  },
  // ---- Core interests
  {
    id: "day",
    topic: "Your working day",
    prompt: "What would you rather spend your working day doing?",
    a: { label: "Building and managing cloud infrastructure.", effect: { infrastructure: 2, analytical: 1 } },
    b: { label: "Understanding business problems and designing technology solutions.", effect: { business: 2, people: 1 } },
  },
  {
    id: "problem",
    topic: "Problems you enjoy",
    prompt: "Which problem would you enjoy solving?",
    a: { label: "Finding out why a computer system is not working.", effect: { infrastructure: 1, security: 1, analytical: 1 } },
    b: { label: "Working out why a business process is inefficient.", effect: { business: 2, analytical: 1 } },
  },
  {
    id: "patterns",
    topic: "Problems you enjoy",
    prompt: "Which sounds more satisfying?",
    a: { label: "Analysing data to find a pattern nobody had noticed.", effect: { data: 2, analytical: 1 } },
    b: { label: "Shipping a feature that people use every day.", effect: { software: 2, creativity: 1 } },
  },
  {
    id: "build-vs-protect",
    topic: "Your instincts",
    prompt: "When you see a new app or website, what do you think about first?",
    a: { label: "How I could build something like it.", effect: { software: 2, creativity: 1 } },
    b: { label: "How someone could break into it or misuse it.", effect: { security: 2, analytical: 1 } },
  },
  {
    id: "ai-curiosity",
    topic: "AI",
    prompt: "How do you feel about AI and machine learning?",
    a: { label: "I want to understand how models work and build with them.", effect: { ai: 2, software: 1, analytical: 1 }, pref: ["aiAttitude", "builder"] },
    b: { label: "I'd rather use AI tools to do my job better than build them.", effect: { business: 1 }, pref: ["aiAttitude", "user"] },
    bothPref: ["aiAttitude", "builder"],
    neitherPref: ["aiAttitude", "cautious"],
  },
  {
    id: "coding",
    topic: "Coding",
    prompt: "How do you feel about writing code most days?",
    helper: "Be honest. Many good tech careers need very little coding.",
    a: { label: "I enjoy it, or I'd like to get good at it.", effect: { software: 1 }, pref: ["coding", "high"] },
    b: { label: "I'd prefer light scripting or none at all.", pref: ["coding", "low"] },
    bothPref: ["coding", "medium"],
    neitherPref: ["coding", "low"],
  },
  {
    id: "people",
    topic: "Working with people",
    prompt: "Which part of a project sounds more like you?",
    a: { label: "Running workshops and interviewing users to understand what they need.", effect: { people: 2, business: 1 } },
    b: { label: "Quietly solving a hard technical problem on my own.", effect: { analytical: 2 } },
  },
  {
    id: "lead",
    topic: "Organising",
    prompt: "In a group project, which role do you usually end up in?",
    a: { label: "Planning the work, tracking deadlines and keeping everyone aligned.", effect: { leadership: 2, people: 1 } },
    b: { label: "Doing the deep work on the hardest piece.", effect: { analytical: 1, software: 1 } },
  },
  {
    id: "design",
    topic: "Creativity",
    prompt: "Which would you rather improve?",
    a: { label: "How a product looks and how easy it is to use.", effect: { creativity: 2, people: 1 } },
    b: { label: "How reliably and quickly a system runs.", effect: { infrastructure: 1, software: 1, analytical: 1 } },
  },
  {
    id: "logic",
    topic: "Thinking style",
    prompt: "Which puzzle would you pick on a free afternoon?",
    a: { label: "A logic or maths puzzle with one correct answer.", effect: { analytical: 2 } },
    b: { label: "An open-ended challenge with many possible solutions.", effect: { creativity: 1, business: 1 } },
  },
  // ---- Adaptive follow-ups
  {
    id: "infra-deep",
    topic: "Follow-up: infrastructure",
    prompt: "You seem drawn to systems. Which appeals more?",
    a: { label: "Designing secure, scalable cloud environments.", effect: { infrastructure: 2, security: 1 } },
    b: { label: "Automating how software is tested and deployed.", effect: { infrastructure: 1, software: 2 } },
    when: (s) => high(s, "infrastructure"),
  },
  {
    id: "security-deep",
    topic: "Follow-up: security",
    prompt: "Within security, which sounds more interesting?",
    a: { label: "Monitoring alerts and investigating incidents as they happen.", effect: { security: 2, analytical: 1 } },
    b: { label: "Testing systems for weaknesses before attackers find them.", effect: { security: 2, software: 1 } },
    when: (s) => high(s, "security"),
  },
  {
    id: "data-deep",
    topic: "Follow-up: data",
    prompt: "With data, what would you rather do?",
    a: { label: "Turn data into dashboards and insights for decision-makers.", effect: { data: 2, business: 1, people: 1 } },
    b: { label: "Build the pipelines and databases that keep data flowing.", effect: { data: 2, infrastructure: 1, software: 1 } },
    when: (s) => high(s, "data"),
  },
  {
    id: "business-deep",
    topic: "Follow-up: business",
    prompt: "In business-facing tech roles, which would you choose?",
    a: { label: "Writing clear requirements and mapping processes.", effect: { business: 2, analytical: 1 } },
    b: { label: "Owning a product's direction and deciding what gets built next.", effect: { leadership: 2, business: 1, creativity: 1 } },
    when: (s) => high(s, "business"),
  },
  {
    id: "software-deep",
    topic: "Follow-up: software",
    prompt: "What kind of software would you like to work on?",
    a: { label: "Web and mobile apps that people use directly.", effect: { software: 2, creativity: 1 } },
    b: { label: "Intelligent systems that use AI models.", effect: { software: 1, ai: 2 } },
    when: (s) => high(s, "software"),
  },
  {
    id: "architecture",
    topic: "Follow-up: big picture",
    prompt: "Would you enjoy being the person who connects technical and business decisions?",
    a: { label: "Yes, explaining trade-offs to both engineers and managers.", effect: { business: 1, people: 1, infrastructure: 1, leadership: 1 } },
    b: { label: "I'd rather focus on one area in depth.", effect: { analytical: 1 } },
    when: (s) => high(s, "business", 1) && (high(s, "infrastructure", 1) || high(s, "software", 1)),
  },
  {
    id: "unsure-help",
    topic: "Follow-up",
    prompt: "No problem being unsure. Which feels closer, even slightly?",
    a: { label: "Working mainly with technology and tools.", effect: { infrastructure: 1, software: 1, data: 1 } },
    b: { label: "Working mainly with people and organisations.", effect: { business: 1, people: 1, leadership: 1 } },
    when: (s) => Object.values(s.answers).filter((c) => c === "unsure" || c === "neither").length >= 3,
  },
  // ---- Work environment and priorities
  {
    id: "team",
    topic: "Work environment",
    prompt: "Where do you do your best work?",
    a: { label: "Collaborating closely with a team throughout the day.", effect: { people: 1 }, pref: ["teamwork", "team"] },
    b: { label: "Working independently with long periods of focus.", pref: ["teamwork", "independent"] },
    bothPref: ["teamwork", "balanced"],
  },
  {
    id: "remote",
    topic: "Work environment",
    prompt: "Which working setup would you prefer?",
    a: { label: "Mostly remote.", pref: ["remote", "remote"] },
    b: { label: "In an office or on site with colleagues.", pref: ["remote", "onsite"] },
    bothPref: ["remote", "hybrid"],
  },
  {
    id: "pace",
    topic: "Work environment",
    prompt: "Which pace suits you?",
    a: { label: "Fast-moving, with urgent problems to fix.", effect: { security: 1, infrastructure: 1 }, pref: ["pace", "fast"] },
    b: { label: "Steady, planned work with time to think.", effect: { analytical: 1 }, pref: ["pace", "steady"] },
  },
  {
    id: "priority",
    topic: "Career priorities",
    prompt: "If you had to choose, which matters more to you right now?",
    a: { label: "Higher earning potential, even if the path is harder.", pref: ["salaryPriority", "high"] },
    b: { label: "Stability and a realistic, steady path into work.", pref: ["stability", "high"] },
    bothPref: ["salaryPriority", "balanced"],
  },
  {
    id: "mobility",
    topic: "International plans",
    prompt: "Are you planning to study or work in another country?",
    a: { label: "Yes, that's an important goal.", pref: ["mobility", "yes"] },
    b: { label: "No, I plan to stay where I am.", pref: ["mobility", "no"] },
    bothPref: ["mobility", "open"],
    neitherPref: ["mobility", "no"],
  },
  {
    id: "learning",
    topic: "How you learn",
    prompt: "How do you learn best?",
    a: { label: "Structured courses, a degree or a certification path.", pref: ["learning", "structured"] },
    b: { label: "Building projects and figuring things out as I go.", pref: ["learning", "projects"] },
    bothPref: ["learning", "mixed"],
  },
  {
    id: "focus",
    topic: "Staying focused",
    prompt: "Have you started learning one skill and then switched to another?",
    helper: "Very common. Your answer shapes how your roadmap is paced.",
    a: { label: "Yes, more than once.", pref: ["pace", "needs-focus"] },
    b: { label: "No, I usually stick with things.", pref: ["pace", "focused"] },
    when: (s) => s.prefs.pace !== "needs-focus",
  },
];

export const CHOICE_LABELS = {
  both: "Both interest me",
  neither: "Neither",
  unsure: "I don't know yet",
} as const;
