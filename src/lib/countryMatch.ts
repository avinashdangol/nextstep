import { STUDY_COUNTRIES, type StudyCountry, type TuitionTier } from "./data/studyOptions.ts";

export interface StudyPrefs {
  citizenship: "eu" | "non-eu";
  budget: TuitionTier; // the highest tuition tier the student can afford
  priority: "settle" | "cost" | "english";
  englishOnly: boolean; // prefers countries where daily life works in English
  preferred: string[]; // country names from the user's profile
}

export interface CountryMatch {
  country: StudyCountry;
  score: number; // 0-100
  tier: TuitionTier;
  reasons: string[];
  cautions: string[];
}

const ENGLISH_SPEAKING = new Set(["IE", "GB", "CA", "AU", "US", "NZ"]);

export function matchCountries(p: StudyPrefs, countries: StudyCountry[] = STUDY_COUNTRIES): CountryMatch[] {
  return countries
    .map((c) => {
      const tier = p.citizenship === "eu" && c.eu ? c.tierEU : c.tierNonEU;
      let score = 50;
      const reasons: string[] = [];
      const cautions: string[] = [];

      // Budget
      if (tier <= p.budget) {
        score += 15;
        reasons.push(tier === 1 ? "Low or no tuition at public universities for you." : "Tuition is within the budget you chose.");
      } else {
        score -= 20 * (tier - p.budget);
        cautions.push("Typical tuition is above your budget; look for scholarships or fee waivers.");
      }
      if (p.priority === "cost") score += (3 - tier) * 10;

      // Post-study work and settlement
      const months = c.postStudyMonths;
      if (months !== null) {
        const w = p.priority === "settle" ? 1 : 0.5;
        score += Math.min(36, months) * w * 0.8;
        if (months >= 18) reasons.push(`${months >= 24 ? `${months / 12} years` : `${months} months`} of post-study work rights.`);
      } else {
        cautions.push("Post-study work length isn't verified here; check the official source.");
      }
      if (c.code === "GB" && p.priority === "settle") {
        score -= 12;
        cautions.push("The UK is moving to a 10-year baseline for settlement, and Graduate route time doesn't count.");
      }
      if (c.code === "US") {
        if (p.priority === "settle") score -= 12;
        cautions.push("Staying long-term usually needs an employer-sponsored H-1B, which is decided by a yearly lottery.");
        if (months !== null) reasons.push("STEM graduates can work up to 3 years on OPT plus the STEM extension.");
      }
      if (c.code === "NZ" && p.priority === "settle") {
        reasons.push("A qualifying New Zealand Master's can give all 6 points for skilled residence, with a job at an accredited employer.");
      }
      if (c.code === "DE" && p.priority === "settle") {
        score += 8;
        reasons.push("German graduates can apply to settle after 2 years of skilled work.");
      }
      if (c.code === "FI" && p.priority === "settle") {
        score += 8;
        reasons.push("A Finnish Master's removes the minimum residence period for permanent residence.");
      }

      // Language
      if (ENGLISH_SPEAKING.has(c.code)) {
        if (p.englishOnly || p.priority === "english") {
          score += 12;
          reasons.push("Everyday life and work are in English.");
        }
      } else if (p.englishOnly || p.priority === "english") {
        score -= 8;
        cautions.push(`Learning ${c.localLanguage} will matter for jobs and daily life.`);
      }

      if (p.preferred.includes(c.name)) {
        score += 10;
        reasons.push("You listed it as a country you're considering.");
      }

      return { country: c, score: Math.max(0, Math.min(100, Math.round(score))), tier, reasons, cautions };
    })
    .sort((a, b) => b.score - a.score);
}
