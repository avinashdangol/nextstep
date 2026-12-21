// Inputs for the "Where can I study?" matcher.
// Tuition tiers and post-study work figures come from the official pages cited in countries.ts and
// programmes.ts (checked 2026-12-19). Where we haven't verified a figure, the value is null and the
// UI says so instead of guessing. University lists are starting points, not rankings.

export type TuitionTier = 1 | 2 | 3; // 1: under ~€3k/yr, 2: ~€3k–12k/yr, 3: over ~€12k/yr (typical public-university Master's)

export interface StudyCountry {
  code: string;
  name: string;
  eu: boolean; // EU/EEA member, so EU/EEA citizens usually get home-student fees
  tierNonEU: TuitionTier;
  tierEU: TuitionTier;
  tuitionNote: string;
  postStudyMonths: number | null; // master's graduates, verified; null = not verified here
  postStudyNote: string;
  settlement: string;
  settlementSources: { label: string; url: string }[];
  localLanguage: string;
  localLanguageHelps: string;
  portal: { label: string; url: string };
  guideCode?: string; // has a page under /study-abroad/
  universities: { name: string; city: string; url: string }[];
}

export const STUDY_COUNTRIES: StudyCountry[] = [
  {
    code: "DE", name: "Germany", eu: true, tierNonEU: 1, tierEU: 1,
    tuitionNote: "Most public universities charge little or no tuition, but Baden-Württemberg and TUM charge non-EU students. A semester contribution always applies.",
    postStudyMonths: 18, postStudyNote: "Up to 18 months to look for a job after graduating.",
    settlement: "Graduates of German universities can apply for a settlement permit after 2 years on a skilled-worker permit with 24 months of pension contributions. EU Blue Card holders: 27 months, or 21 months with German at B1.",
    settlementSources: [{ label: "Make it in Germany – settlement permit", url: "https://www.make-it-in-germany.com/en/visa/living-permanently-in-germany/settlement-permit" }],
    localLanguage: "German", localLanguageHelps: "Many Master's programmes are in English, but German makes everyday life and most jobs much easier.",
    portal: { label: "DAAD international programmes database", url: "https://www2.daad.de/deutschland/studienangebote/international-programmes/en/" },
    guideCode: "de",
    universities: [
      { name: "Technical University of Munich (TUM)", city: "Munich", url: "https://www.tum.de/en/" },
      { name: "RWTH Aachen University", city: "Aachen", url: "https://www.rwth-aachen.de" },
      { name: "Karlsruhe Institute of Technology (KIT)", city: "Karlsruhe", url: "https://www.kit.edu/english/" },
      { name: "Technische Universität Berlin", city: "Berlin", url: "https://www.tu.berlin" },
    ],
  },


  {
    code: "FI", name: "Finland", eu: true, tierNonEU: 3, tierEU: 1,
    tuitionNote: "Most English-taught Master's charge non-EU/EEA students (e.g. Aalto Computer Science: €17,000 per year), with fee waivers for top applicants.",
    postStudyMonths: 24, postStudyNote: "Up to 2 years to look for work or start a business.",
    settlement: "Since 8 January 2026 permanent residence normally needs 6 years of residence, but people who completed a Master's at a Finnish university need no minimum residence period (other conditions apply).",
    settlementSources: [{ label: "Migri – permanent residence changes 2026", url: "https://migri.fi/en/-/aliens-act-s-provisions-on-permanent-residence-permit-amended-as-of-8-january-2026" }],
    localLanguage: "Finnish/Swedish", localLanguageHelps: "Tech jobs often work in English; Finnish widens options a lot.",
    portal: { label: "Studyinfo.fi", url: "https://opintopolku.fi/konfo/en/" },
    guideCode: "fi",
    universities: [
      { name: "Aalto University", city: "Espoo", url: "https://www.aalto.fi/en" },
      { name: "University of Helsinki", city: "Helsinki", url: "https://www.helsinki.fi/en" },
      { name: "Tampere University", city: "Tampere", url: "https://www.tuni.fi/en" },
    ],
  },
  {
    code: "SE", name: "Sweden", eu: true, tierNonEU: 3, tierEU: 1,
    tuitionNote: "Non-EU/EEA/Swiss students pay tuition (KTH: most two-year Master's are SEK 385,000 in total) plus a SEK 900 application fee.",
    postStudyMonths: null, postStudyNote: "Graduates can apply for a permit to look for work after studies; check Migrationsverket for its length.",
    settlement: "Graduates who find a job can switch to a work permit. Check Migrationsverket for the current permit length and the route to permanent residence.",
    settlementSources: [{ label: "Migrationsverket – look for work after studies", url: "https://www.migrationsverket.se/en/you-want-to-apply/work/look-for-work/look-for-work-after-completing-your-studies-in-sweden.html" }],
    localLanguage: "Swedish", localLanguageHelps: "English is widely used at work in tech; Swedish helps long-term.",
    portal: { label: "University Admissions in Sweden", url: "https://www.universityadmissions.se" },
    universities: [
      { name: "KTH Royal Institute of Technology", city: "Stockholm", url: "https://www.kth.se/en" },
      { name: "Chalmers University of Technology", city: "Gothenburg", url: "https://www.chalmers.se" },
      { name: "Lund University", city: "Lund", url: "https://www.lunduniversity.lu.se" },
      { name: "Uppsala University", city: "Uppsala", url: "https://www.uu.se/en" },
    ],
  },
  {
    code: "NO", name: "Norway", eu: true, tierNonEU: 3, tierEU: 1,
    tuitionNote: "Most students from outside the EU/EEA and Switzerland pay tuition (University of Oslo Informatics: NOK 286,000 per year in 2025/26).",
    postStudyMonths: 12, postStudyNote: "Up to 1 year to look for skilled work after a Norwegian degree.",
    settlement: "The job-seeker permit after a Norwegian degree lasts up to 1 year and does not count towards permanent residence; skilled-worker permits can.",
    settlementSources: [{ label: "UDI – job seekers", url: "https://www.udi.no/en/want-to-apply/work-immigration/job-seekers" }],
    localLanguage: "Norwegian", localLanguageHelps: "Norwegian is expected in many workplaces outside tech.",
    portal: { label: "Study in Norway", url: "https://studyinnorway.no" },
    universities: [
      { name: "University of Oslo", city: "Oslo", url: "https://www.uio.no/english/" },
      { name: "NTNU", city: "Trondheim", url: "https://www.ntnu.edu" },
      { name: "University of Bergen", city: "Bergen", url: "https://www.uib.no/en" },
    ],
  },
  {
    code: "DK", name: "Denmark", eu: true, tierNonEU: 3, tierEU: 1,
    tuitionNote: "Non-EU/EEA/Swiss students pay tuition (DTU: €7,500 per term).",
    postStudyMonths: 12, postStudyNote: "From 1 Oct 2026, Master's graduates generally get a 1-year job-seeking permit.",
    settlement: "For applications from 1 October 2026, Master's graduates generally get a 1-year job-seeking permit (PhD graduates: 3 years). Skilled work permits can follow.",
    settlementSources: [{ label: "New in Denmark – job seeking after study", url: "https://nyidanmark.dk/en-GB/You-want-to-apply/Study/Study---job-seeking/Study---3-years-job-seeking" }],
    localLanguage: "Danish", localLanguageHelps: "English is common in tech; Danish helps for long-term careers.",
    portal: { label: "Study in Denmark", url: "https://studyindenmark.dk" },
    universities: [
      { name: "Technical University of Denmark (DTU)", city: "Kongens Lyngby", url: "https://www.dtu.dk/english" },
      { name: "University of Copenhagen", city: "Copenhagen", url: "https://www.ku.dk/english/" },
      { name: "Aarhus University", city: "Aarhus", url: "https://www.au.dk" },
      { name: "Aalborg University", city: "Aalborg", url: "https://www.aau.dk" },
    ],
  },
  {
    code: "NL", name: "Netherlands", eu: true, tierNonEU: 3, tierEU: 1,
    tuitionNote: "Non-EU students pay institutional fees set by each university; EU students pay the lower statutory fee.",
    postStudyMonths: 12, postStudyNote: "A 1-year orientation-year permit to work freely after graduating.",
    settlement: "After the orientation year, graduates can move to a highly skilled migrant permit, with a lower salary threshold for recent graduates.",
    settlementSources: [{ label: "IND – orientation year", url: "https://ind.nl/en/residence-permits/work/residence-permit-for-orientation-year" }],
    localLanguage: "Dutch", localLanguageHelps: "Many international employers work in English; Dutch helps outside big cities and companies.",
    portal: { label: "Study in NL", url: "https://www.studyinnl.org" },
    guideCode: "nl",
    universities: [
      { name: "Delft University of Technology", city: "Delft", url: "https://www.tudelft.nl/en/" },
      { name: "University of Amsterdam", city: "Amsterdam", url: "https://www.uva.nl/en" },
      { name: "Eindhoven University of Technology", city: "Eindhoven", url: "https://www.tue.nl/en/" },
      { name: "Utrecht University", city: "Utrecht", url: "https://www.uu.nl/en" },
    ],
  },
  {
    code: "IE", name: "Ireland", eu: true, tierNonEU: 3, tierEU: 2,
    tuitionNote: "Non-EU students pay international fees set by each institution.",
    postStudyMonths: 24, postStudyNote: "Master's graduates get 12 months, renewable for 12 more (Stamp 1G).",
    settlement: "After Stamp 1G, graduates usually need an employment permit (e.g. Critical Skills) to stay and build towards long-term residence.",
    settlementSources: [{ label: "Irish Immigration – graduate programme", url: "https://www.irishimmigration.ie/third-level-graduate-programme/" }],
    localLanguage: "English", localLanguageHelps: "English-speaking country.",
    portal: { label: "Irish Immigration – studying", url: "https://www.irishimmigration.ie" },
    guideCode: "ie",
    universities: [
      { name: "Trinity College Dublin", city: "Dublin", url: "https://www.tcd.ie" },
      { name: "University College Dublin", city: "Dublin", url: "https://www.ucd.ie" },
      { name: "University of Galway", city: "Galway", url: "https://www.universityofgalway.ie" },
    ],
  },
  {
    code: "GB", name: "United Kingdom", eu: false, tierNonEU: 3, tierEU: 3,
    tuitionNote: "International students (including EU students) pay overseas fees. Most taught Master's last only 1 year, which lowers the total cost.",
    postStudyMonths: 18, postStudyNote: "Graduate route: 2 years if you apply before 1 Jan 2027, then 18 months for master's graduates.",
    settlement: "The UK is moving to a 10-year baseline for settlement. Time on the Graduate route does not count; higher-earning Skilled Workers can qualify sooner.",
    settlementSources: [{ label: "GOV.UK – earned settlement response", url: "https://www.gov.uk/government/consultations/earned-settlement/outcome/a-fairer-pathway-to-settlement-government-response-to-the-consultation" }],
    localLanguage: "English", localLanguageHelps: "English-speaking country.",
    portal: { label: "UCAS postgraduate search", url: "https://www.ucas.com/postgraduate" },
    guideCode: "gb",
    universities: [
      { name: "University of Edinburgh", city: "Edinburgh", url: "https://www.ed.ac.uk" },
      { name: "University of Manchester", city: "Manchester", url: "https://www.manchester.ac.uk" },
      { name: "Imperial College London", city: "London", url: "https://www.imperial.ac.uk" },
      { name: "University College London (UCL)", city: "London", url: "https://www.ucl.ac.uk" },
    ],
  },
  {
    code: "CA", name: "Canada", eu: false, tierNonEU: 3, tierEU: 3,
    tuitionNote: "International students pay international fees set by each university and province.",
    postStudyMonths: 36, postStudyNote: "Master's graduates can apply for a 3-year Post-Graduation Work Permit if all rules are met.",
    settlement: "Canadian work experience gained on a PGWP can support permanent residence applications through Express Entry and provincial programs.",
    settlementSources: [{ label: "IRCC – about the PGWP", url: "https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/work/after-graduation/about.html" }],
    localLanguage: "English/French", localLanguageHelps: "English works almost everywhere; French matters in Quebec.",
    portal: { label: "EduCanada", url: "https://www.educanada.ca" },
    guideCode: "ca",
    universities: [
      { name: "University of Toronto", city: "Toronto", url: "https://www.utoronto.ca" },
      { name: "University of Waterloo", city: "Waterloo", url: "https://uwaterloo.ca" },
      { name: "University of British Columbia", city: "Vancouver", url: "https://www.ubc.ca" },
      { name: "McGill University", city: "Montreal", url: "https://www.mcgill.ca" },
    ],
  },
  {
    code: "AU", name: "Australia", eu: false, tierNonEU: 3, tierEU: 3,
    tuitionNote: "International students pay full fees (University of Melbourne Master of IT: AUD 64,000 indicative first-year fee for 2026).",
    postStudyMonths: null, postStudyNote: "The Temporary Graduate visa (485) lets eligible graduates work; the length depends on qualification and circumstances.",
    settlement: "Graduates may move from the Temporary Graduate visa to skilled or employer-sponsored visas, many of which lead to permanent residence.",
    settlementSources: [{ label: "Department of Home Affairs", url: "https://immi.homeaffairs.gov.au" }],
    localLanguage: "English", localLanguageHelps: "English-speaking country.",
    portal: { label: "Study Australia (official)", url: "https://www.studyaustralia.gov.au" },
    guideCode: "au",
    universities: [
      { name: "University of Melbourne", city: "Melbourne", url: "https://www.unimelb.edu.au" },
      { name: "University of Sydney", city: "Sydney", url: "https://www.sydney.edu.au" },
      { name: "UNSW Sydney", city: "Sydney", url: "https://www.unsw.edu.au" },
      { name: "Monash University", city: "Melbourne", url: "https://www.monash.edu" },
    ],
  },
  {
    code: "US", name: "United States", eu: false, tierNonEU: 3, tierEU: 3,
    tuitionNote: "International students pay full fees set by each university; costs vary widely between public and private universities and states.",
    postStudyMonths: 12, postStudyNote: "Up to 12 months of post-completion OPT. Graduates in eligible STEM fields can apply for a 24-month STEM OPT extension (up to 3 years in total).",
    settlement: "There is no direct post-study route to a green card. Most graduates need an employer to sponsor an H-1B work visa: the yearly cap is 65,000, plus 20,000 for US master's graduates, and selection is a lottery (weighted by wage level since February 2026). A September 2026 proclamation requires a $100,000 payment for some new H-1B petitions for workers outside the US; this is being challenged in court. Many people never get selected, so plan a backup.",
    settlementSources: [
      { label: "USCIS Policy Manual – practical training (OPT and STEM OPT)", url: "https://www.uscis.gov/policy-manual/volume-2-part-f-chapter-5" },
      { label: "Federal Register – H-1B weighted selection rule", url: "https://www.federalregister.gov/documents/2025/12/29/2025-23853/weighted-selection-process-for-registrants-and-petitioners-seeking-to-file-cap-subject-h-1b" },
      { label: "Federal Register – H-1B $100,000 payment proclamation", url: "https://www.federalregister.gov/documents/2026/09/23/2026-19554/restriction-on-entry-of-certain-nonimmigrant-workers" },
    ],
    localLanguage: "English", localLanguageHelps: "English-speaking country.",
    portal: { label: "EducationUSA (US State Department)", url: "https://educationusa.state.gov" },
    universities: [
      { name: "Massachusetts Institute of Technology (MIT)", city: "Cambridge, MA", url: "https://www.mit.edu" },
      { name: "Georgia Institute of Technology", city: "Atlanta, GA", url: "https://www.gatech.edu" },
      { name: "University of Illinois Urbana-Champaign", city: "Urbana-Champaign, IL", url: "https://illinois.edu" },
      { name: "Arizona State University", city: "Tempe, AZ", url: "https://www.asu.edu" },
    ],
  },
  {
    code: "NZ", name: "New Zealand", eu: false, tierNonEU: 3, tierEU: 3,
    tuitionNote: "International students pay international fees set by each university.",
    postStudyMonths: 36, postStudyNote: "A Master's with at least 30 weeks of full-time study in New Zealand can lead to a Post-Study Work Visa of up to 3 years (you can hold only one).",
    settlement: "The Skilled Migrant Category is points-based: you need 6 points and a skilled job or job offer with an accredited employer. A qualifying New Zealand Master's can give all 6 points. Other pathways need several years of work experience, including New Zealand experience.",
    settlementSources: [
      { label: "Immigration NZ – Post Study Work Visa", url: "https://www.immigration.govt.nz/visas/post-study-work-visa/" },
      { label: "Immigration NZ – Skilled Migrant Category", url: "https://www.immigration.govt.nz/visas/skilled-migrant-category-resident-visa/" },
    ],
    localLanguage: "English", localLanguageHelps: "English-speaking country.",
    portal: { label: "Study with New Zealand (official)", url: "https://www.studywithnewzealand.govt.nz" },
    universities: [
      { name: "University of Auckland", city: "Auckland", url: "https://www.auckland.ac.nz" },
      { name: "Victoria University of Wellington", city: "Wellington", url: "https://www.wgtn.ac.nz" },
      { name: "University of Canterbury", city: "Christchurch", url: "https://www.canterbury.ac.nz" },
      { name: "University of Otago", city: "Dunedin", url: "https://www.otago.ac.nz" },
    ],
  },
];

/** Master's subjects to search for, per career. */
export const CAREER_SUBJECTS: Record<string, string[]> = {
  "cloud-engineer": ["Computer Science", "Cloud Computing", "Distributed Systems"],
  "devops-engineer": ["Computer Science", "Software Engineering", "Distributed Systems"],
  "cybersecurity-analyst": ["Cybersecurity", "Information Security", "Computer Science"],
  "software-developer": ["Computer Science", "Software Engineering", "Informatics"],
  "ai-engineer": ["Artificial Intelligence", "Machine Learning", "Data Science"],
  "data-analyst": ["Data Science", "Business Analytics", "Statistics"],
  "data-engineer": ["Data Science", "Data Engineering", "Computer Science"],
  "it-business-analyst": ["Information Systems", "Business Informatics", "Business Analytics"],
  "systems-analyst": ["Information Systems", "Computer Science", "Business Informatics"],
  "it-project-manager": ["IT Management", "Project Management", "Information Systems"],
  "product-owner": ["Information Systems", "Technology Management", "Innovation Management"],
  "technology-consultant": ["Information Systems", "Technology Management", "Business Informatics"],
  "solutions-architect": ["Computer Science", "Software Engineering", "Information Systems"],
  "digital-marketing-specialist": ["Marketing", "Digital Marketing", "Management"],
  "financial-analyst": ["Finance", "Accounting and Finance", "Economics"],
  "accountant": ["Accounting", "Accounting and Finance", "Auditing"],
  "hr-specialist": ["Human Resource Management", "Organisational Psychology", "Management"],
  "supply-chain-analyst": ["Supply Chain Management", "Logistics", "Operations Management"],
  "hospitality-manager": ["Hospitality Management", "Tourism Management", "Events Management"],
  "qa-tester": ["Software Engineering", "Computer Science", "Information Systems"],
  "test-automation-engineer": ["Software Engineering", "Computer Science", "Software Quality"],
  "qa-manager": ["Software Engineering", "IT Management", "Information Systems"],
  "it-support-specialist": ["Information Technology", "Computer Networks", "Information Systems"],
  "network-engineer": ["Computer Networks", "Telecommunications", "Computer Science"],
  "ux-ui-designer": ["Human-Computer Interaction", "Interaction Design", "Digital Media"],
  "database-administrator": ["Computer Science", "Data Engineering", "Information Systems"],
  "engineering-manager": ["IT Management", "Engineering Management", "MBA"],
  "product-manager": ["Innovation Management", "Technology Management", "MBA"],
  "security-manager": ["Cybersecurity", "Information Security Management", "IT Management"],
  "operations-manager": ["Operations Management", "Supply Chain Management", "MBA"],
};
