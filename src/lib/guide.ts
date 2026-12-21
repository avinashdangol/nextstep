// NEXTSTEP Career Guide: a free, rule-based helper that runs entirely in the browser.
// It is not a live AI: it matches the question to topics and answers only from the site's own
// checked data (careers, countries, Bachelor's fields) and the visitor's own report, with links.

import { CAREERS, careerBySlug } from "./data/careers.ts";
import { STUDY_COUNTRIES } from "./data/studyOptions.ts";
import { BACHELOR_FIELDS, rankFields } from "./data/bachelors.ts";
import type { Career, Report } from "./types.ts";

export interface GuideLink { label: string; href: string }
export interface GuideAnswer { text: string; links: GuideLink[] }

const DIFFICULTY = ["", "gentle", "moderate", "challenging", "steep", "very steep"];

const CAREER_ALIASES: Record<string, string[]> = {
  "cloud-engineer": ["cloud", "aws", "azure"],
  "devops-engineer": ["devops", "sre", "kubernetes"],
  "cybersecurity-analyst": ["cybersecurity", "cyber security", "hacking", "soc", "security analyst"],
  "software-developer": ["software developer", "software engineer", "developer", "programmer", "programming", "web developer", "coding job"],
  "ai-engineer": ["ai engineer", "machine learning", "ml engineer", "artificial intelligence"],
  "data-analyst": ["data analyst", "data analysis", "analytics"],
  "data-engineer": ["data engineer", "data engineering"],
  "it-business-analyst": ["business analyst", "business analysis"],
  "systems-analyst": ["systems analyst", "information systems"],
  "it-project-manager": ["project manager", "project management"],
  "product-owner": ["product owner", "scrum"],
  "product-manager": ["product manager", "product management"],
  "technology-consultant": ["consultant", "consulting"],
  "solutions-architect": ["architect", "solutions architect", "cloud architect"],
  "digital-marketing-specialist": ["marketing", "digital marketing", "seo", "social media"],
  "financial-analyst": ["finance", "financial analyst", "investment", "banking"],
  "accountant": ["accountant", "accounting", "acca", "audit"],
  "hr-specialist": ["hr", "human resources", "recruit"],
  "supply-chain-analyst": ["supply chain", "logistics", "procurement"],
  "hospitality-manager": ["hospitality", "hotel", "tourism"],
  "qa-tester": ["qa", "quality assurance", "software testing", "tester", "manual testing", "testing"],
  "test-automation-engineer": ["automation testing", "test automation", "sdet", "selenium", "playwright", "performance testing"],
  "qa-manager": ["qa lead", "qa manager", "test manager", "test lead"],
  "it-support-specialist": ["it support", "help desk", "helpdesk", "technical support"],
  "network-engineer": ["network", "networking", "ccna"],
  "ux-ui-designer": ["ux", "ui", "designer", "user experience", "figma"],
  "database-administrator": ["dba", "database"],
  "engineering-manager": ["engineering manager", "it manager", "tech lead", "cto"],
  "security-manager": ["security manager", "ciso", "information security manager"],
  "operations-manager": ["operations manager", "operations"],
};

const COUNTRY_ALIASES: Record<string, string[]> = {
  US: ["usa", "u.s.", "united states", "america"],
  UK: ["uk", "united kingdom", "britain", "england", "scotland"],
  NZ: ["new zealand", "nz"],
};

const has = (q: string, word: string) => new RegExp(`(^|[^a-z])${word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}s?([^a-z]|$)`).test(q);

export function findCareers(q: string): Career[] {
  const found: Career[] = [];
  for (const c of CAREERS) {
    const names = [c.title.toLowerCase(), ...(CAREER_ALIASES[c.slug] ?? [])];
    if (names.some((n) => has(q, n))) found.push(c);
  }
  const pos = (c: Career) => Math.min(...[c.title.toLowerCase(), ...(CAREER_ALIASES[c.slug] ?? [])].map((n) => q.indexOf(n)).filter((i) => i >= 0));
  return found.sort((a, b) => pos(a) - pos(b)).slice(0, 3);
}

export function findCountries(q: string) {
  return STUDY_COUNTRIES.filter((c) => has(q, c.name.toLowerCase()) || (COUNTRY_ALIASES[c.code] ?? []).some((a) => has(q, a)));
}

function careerSummary(c: Career): string {
  return `${c.title}: ${c.oneLiner}\n• Learning difficulty from scratch: ${DIFFICULTY[c.difficulty]}; coding: ${c.codingLevel}.\n• Key skills: ${c.skills.slice(0, 4).join(", ")}.\n• How AI changes it: ${c.ai.change}`;
}

function countrySummary(code: string): string {
  const c = STUDY_COUNTRIES.find((x) => x.code === code)!;
  const fees = ["", "low tuition (under about €3k a year)", "moderate tuition (about €3k–12k a year)", "higher tuition (over about €12k a year)"][c.tierNonEU];
  return `${c.name}: ${fees} for international (non-EU) students at public universities. After a Master's: ${c.postStudyNote} ${c.settlement}`;
}

const DISCLAIMER = "Immigration rules change. Always check the official government source before you decide.";

/** Answer a question from the site's own data. `report` is the visitor's own report on this device, if any. */
export function answer(raw: string, report: Report | null): GuideAnswer {
  const q = ` ${raw.toLowerCase().replace(/[’']/g, "'")} `;
  const careers = findCareers(q);
  const countries = findCountries(q);
  const top = report?.matches.slice(0, 3) ?? [];

  // 1. About "me": suitability, my results, my education
  if (/(suit|fit|right for) me|my (result|report|match|education|strength)|which career (suits|should|is)|what (career|job) should i|best career for me/.test(q)) {
    if (!top.length) return { text: "I can only tell what suits you after you take the free assessment (about 10 minutes, no sign-up). It looks at what you enjoy, how you like to work and your background, then ranks the careers on this site with reasons.", links: [{ label: "Take the assessment", href: "/assessment/" }] };
    const lines = top.map((m) => `• ${m.title} (fit ${m.fit}): ${m.reasons[0] ?? "matches your answers"}`);
    return { text: `From your assessment on this device, your strongest directions are:\n${lines.join("\n")}\n\nOpen your report for the reasons, cautions and a 6-month roadmap for each.`, links: [{ label: "My report", href: "/report/" }, ...top.slice(0, 2).map((m) => ({ label: m.title, href: `/careers/${m.slug}/` }))] };
  }

  // 2. Python or Java and other first-language questions
  if (/python|java\b|javascript|which (programming )?language|learn to code|learn coding/.test(q)) {
    return { text: "There's no single right first language, so pick by the career you're aiming for:\n• Python: data, AI, automation, security scripting and cloud. It's the gentlest start for most people.\n• JavaScript: websites and web apps.\n• Java or C#: large company back-end systems and Android.\nLearn one language well and build small projects. Switching later is much easier than people think.", links: [{ label: "Software Developer", href: "/careers/software-developer/" }, { label: "Data Analyst", href: "/careers/data-analyst/" }, { label: "Take the assessment", href: "/assessment/" }] };
  }

  // 2b. Long-term, higher-paid roles that are harder to automate
  if (/(manage|lead|senior|long.?term|grow|money|high.?pay|well.?paid|earn more).*(ai|automat|replace)|(ai|automat).*(can.?t|cannot|won.?t|not) (replace|remove)|ai.?proof|future.?proof/.test(q)) {
    const lead = ["engineering-manager", "product-manager", "security-manager", "solutions-architect", "qa-manager", "operations-manager"].map((s) => careerBySlug(s)!).filter(Boolean);
    return { text: `No job is fully AI-proof, but roles built on judgement, accountability and leading people are among the hardest to automate, and they usually grow into senior, better-paid positions over time:\n${lead.map((c) => `• ${c.title}: ${c.oneLiner}`).join("\n")}\nMost of these are reached after a few years in a hands-on role, such as developer, tester, analyst or security analyst. Pay depends on the country and company, so check local sources for figures.`, links: lead.slice(0, 3).map((c) => ({ label: c.title, href: `/careers/${c.slug}/` })).concat([{ label: "Careers in the AI era", href: "/ai-era/" }]) };
  }

  // 3. AI replacing jobs
  if (/\bai\b.*(replace|take over|kill|future|safe)|replace.*\bai\b|automat/.test(q)) {
    if (careers.length) {
      const c = careers[0];
      return { text: `${c.title} and AI\n• Tasks AI already speeds up: ${c.ai.automatable.join("; ")}.\n• Still human work: ${c.ai.human.join("; ")}.\n• ${c.ai.change}\nNobody can promise how any job will change, but people who use AI well in their field are in a stronger position.`, links: [{ label: `${c.title} profile`, href: `/careers/${c.slug}/` }, { label: "Careers in the AI era", href: "/ai-era/" }] };
    }
    return { text: "AI changes tasks more than whole jobs: routine drafting, summarising and first-pass analysis get faster, while judgement, responsibility and working with people stay human. The Careers in the AI era page shows this for every career on the site. Nobody can promise how any job will change.", links: [{ label: "Careers in the AI era", href: "/ai-era/" }] };
  }

  // 4. Countries
  if (countries.length) {
    const text = countries.slice(0, 2).map((c) => countrySummary(c.code)).join("\n\n");
    const links: GuideLink[] = [{ label: "Where can I study?", href: "/where-to-study/" }];
    for (const c of countries.slice(0, 2)) if (c.guideCode) links.push({ label: `${c.name} visa & work guide`, href: `/study-abroad/${c.guideCode}/` });
    return { text: `${text}\n\n${DISCLAIMER}`, links };
  }

  // 5. Comparing careers, or one career
  if (careers.length >= 2) {
    return { text: `${careers.slice(0, 2).map(careerSummary).join("\n\n")}\n\nTake the assessment to see which one fits you better.`, links: [...careers.slice(0, 2).map((c) => ({ label: c.title, href: `/careers/${c.slug}/` })), { label: "Take the assessment", href: "/assessment/" }] };
  }
  if (careers.length === 1 && !/bachelor|master|degree|mba/.test(q)) {
    const c = careers[0];
    return { text: `${careerSummary(c)}\n• Typical progression: ${c.progression.join(" → ")}.\n• Abroad: ${c.international}`, links: [{ label: `${c.title} profile`, href: `/careers/${c.slug}/` }, { label: "6-month roadmap", href: `/roadmap/?career=${c.slug}` }] };
  }

  // 6. International opportunities / settling abroad
  if (/international|abroad|settle|\bpr\b|permanent residen|work visa|post.?study|stay after|stay and work|work after|countr(y|ies) (to|let|for)/.test(q)) {
    const best = [...STUDY_COUNTRIES].filter((c) => c.postStudyMonths).sort((a, b) => (b.postStudyMonths ?? 0) - (a.postStudyMonths ?? 0)).slice(0, 4);
    return { text: `Longest checked post-study work periods after a Master's on this site:\n${best.map((c) => `• ${c.name}: ${c.postStudyNote}`).join("\n")}\n\nCareers that travel well are those built on the same tools everywhere, such as cloud, software, data and security. Where can I study ranks 12 countries by your budget, language and plans to stay.\n\n${DISCLAIMER}`, links: [{ label: "Where can I study?", href: "/where-to-study/" }, { label: "Visa & work guides", href: "/study-abroad/" }] };
  }

  // 7. Scholarships
  if (/scholarship|funding|free (study|education|tuition)|cheap/.test(q)) {
    const low = STUDY_COUNTRIES.filter((c) => c.tierNonEU === 1).map((c) => c.name);
    return { text: `Scholarships change every year, so use the official sources:\n• Each country's official study portal (linked on Where can I study) lists government and university scholarships.\n• Many universities offer their own fee waivers for strong applicants.\nCountries on this site with low tuition for non-EU students at public universities: ${low.join(", ") || "see the country list"}. Always check the fees for your exact programme before applying.`, links: [{ label: "Where can I study?", href: "/where-to-study/" }, { label: "Master's finder", href: "/masters/" }] };
  }

  // 8. Bachelor's / Master's / degree choice
  if (/bachelor|undergrad|what (should i|to) study|which (degree|subject)|after (\+2|plus two|12|a.?levels|high school)/.test(q)) {
    const ranked = report ? rankFields(report).slice(0, 3).map((r) => r.field.name) : [];
    return { text: ranked.length ? `From your assessment, Bachelor's subjects that fit you best: ${ranked.join(", ")}. The Bachelor's guide explains what you study, where it leads and how to apply in 12 countries.` : `The Bachelor's guide covers ${BACHELOR_FIELDS.length} subjects, from computing to business and management: what you study, the careers each leads to, and how to apply in 12 countries. Take the assessment first and it ranks the subjects for you.`, links: [{ label: "Bachelor's guide", href: "/bachelors/" }, { label: "Take the assessment", href: "/assessment/" }] };
  }
  if (/master|mba|postgrad|msc|cloud computing or|information systems/.test(q)) {
    return { text: "Pick a Master's by the job you want after it, not the title. Check three things for each programme: the modules (do they teach the tools employers list?), the fees for international students, and the post-study work rules in that country. The Master's finder lists checked programmes with their source and date, and has an overview of management degrees and MBAs.", links: [{ label: "Master's finder", href: "/masters/" }, { label: "Management & MBA", href: "/masters/#management" }] };
  }

  // 9. Career change into IT
  if (/change|switch|move into|career change|non.?it|no (it|tech) background|from (my )?(current|another)/.test(q)) {
    const gentle = CAREERS.filter((c) => c.difficulty <= 2).map((c) => c.title);
    return { text: `Many people move into tech from other fields. The gentlest starting points here: ${gentle.join(", ")}. Your past experience counts: teaching, sales, finance or healthcare knowledge is valuable in analyst and project roles. Choose one direction, follow a 6-month roadmap and build 2–3 projects you can show.`, links: [{ label: "Take the assessment", href: "/assessment/" }, { label: "Roadmaps", href: "/roadmap/" }] };
  }

  // 10. Focus and motivation
  if (/focus|motivat|lazy|procrastinat|overwhelm|confused|lost|stress|give up/.test(q)) {
    return { text: "Feeling stuck is normal. Things that help most people:\n• Pick one direction for the next 6 weeks instead of many.\n• Plan small weekly tasks, like the roadmap on this site, and tick them off.\n• Study in short blocks (25–45 minutes) with your phone away.\n• Learn with a friend or online community and share your progress.\nIf stress is affecting your health or sleep, talk to someone you trust or a counsellor.", links: [{ label: "Start a roadmap", href: "/roadmap/" }, { label: "Take the assessment", href: "/assessment/" }] };
  }

  // 12. Salary
  if (/salary|pay|earn|money|income/.test(q)) {
    return { text: "Salaries depend heavily on the country, city, company and your experience, so I don't give numbers. Check official statistics or local job sites for the exact role and country you're considering. On the career pages you'll find the skills that typically lead to better-paid senior roles.", links: [{ label: "All careers", href: "/careers/" }] };
  }

  return {
    text: "I'm the NEXTSTEP Career Guide. I answer from this site's checked information, so I'm best at:\n• which careers suit you (after the assessment)\n• what a career involves and how AI changes it\n• comparing two careers\n• studying in one of 12 countries and post-study work\n• choosing a Bachelor's or Master's\nTry asking, for example, \"Data analyst or software developer?\" or \"Study in Canada\".",
    links: [{ label: "Take the assessment", href: "/assessment/" }, { label: "All careers", href: "/careers/" }],
  };
}

export const GUIDE_SUGGESTIONS = [
  "Which career suits me?",
  "Should I learn Python or Java?",
  "Is cybersecurity still worth studying?",
  "Will AI replace business analysts?",
  "Which countries let me stay and work after studying?",
  "What should I study for my Bachelor's?",
  "Data analyst or software developer?",
  "How can I change from my current job into IT?",
  "Which management jobs can AI not replace?",
  "Is QA software testing a good career?",
  "I keep losing focus. What should I do?",
  "Study in Canada",
];

export { careerBySlug };
