// Bachelor's guide data. Rules and portals were checked on official sites on 2026-12-21.
// Degree lengths are the usual length for a full-time bachelor's in that country; individual programmes differ.
// Fields describe what you study and where it can lead. We don't give salary or job-demand numbers.

import type { Dimension, Report } from "../types";

export interface BachelorField {
  id: string;
  group: "tech" | "management" | "other";
  name: string;
  summary: string;
  youStudy: string[];
  careerSlugs: string[]; // careers with full pages on this site
  otherPaths: string[]; // other common directions (no page here)
  schoolSubjects: string;
  aiNote: string;
  suitsDims: Dimension[]; // assessment dimensions that fit this field
}

export const BACHELOR_FIELDS: BachelorField[] = [
  {
    id: "computer-science", group: "tech", name: "Computer Science",
    summary: "The broadest route into technology: how software, data and computers work, from theory to building real systems.",
    youStudy: ["Programming and algorithms", "Data structures and databases", "Operating systems and networks", "Maths for computing", "Electives such as AI, security or graphics"],
    careerSlugs: ["software-developer", "ai-engineer", "cloud-engineer", "data-engineer", "solutions-architect", "devops-engineer", "qa-tester", "test-automation-engineer", "engineering-manager"],
    otherPaths: ["Research and a Master's or PhD", "Game development", "Starting a tech company"],
    schoolSubjects: "Maths is the most important. Physics or computer science help but are rarely required.",
    aiNote: "AI tools now write routine code, so employers value graduates who understand systems deeply, can check AI output and can design whole solutions.",
    suitsDims: ["software", "ai", "analytical"],
  },
  {
    id: "software-engineering", group: "tech", name: "Software Engineering",
    summary: "Like Computer Science but focused on building reliable software in teams: design, testing, quality and project work.",
    youStudy: ["Programming in several languages", "Software design and architecture", "Testing and quality", "Team projects with real clients", "Requirements and project management"],
    careerSlugs: ["software-developer", "devops-engineer", "solutions-architect", "cloud-engineer", "test-automation-engineer", "qa-tester", "qa-manager", "engineering-manager"],
    otherPaths: ["Mobile and web product teams", "Freelancing"],
    schoolSubjects: "Maths matters most. Any experience of coding projects helps your application.",
    aiNote: "As AI writes more first drafts of code, skills in design, review, testing and working with users become more valuable.",
    suitsDims: ["software", "creativity"],
  },
  {
    id: "data-science", group: "tech", name: "Data Science and Statistics",
    summary: "Turning data into answers: statistics, programming and machine learning applied to real problems.",
    youStudy: ["Statistics and probability", "Python or R programming", "Machine learning", "Databases and data handling", "Communicating results"],
    careerSlugs: ["data-analyst", "data-engineer", "ai-engineer", "database-administrator"],
    otherPaths: ["Research and public-sector analysis", "Finance and insurance analytics"],
    schoolSubjects: "Strong maths is usually required. Statistics or economics help.",
    aiNote: "AI automates simple reports, so the value moves to framing the right questions, judging data quality and explaining results to people.",
    suitsDims: ["data", "analytical", "ai"],
  },
  {
    id: "cybersecurity", group: "tech", name: "Cybersecurity",
    summary: "Protecting systems and data: how attacks work, how to defend against them and how organisations manage risk.",
    youStudy: ["Networks and operating systems", "Security principles and cryptography", "Ethical hacking in labs", "Incident response", "Law, ethics and risk"],
    careerSlugs: ["cybersecurity-analyst", "cloud-engineer", "systems-analyst", "security-manager", "network-engineer"],
    otherPaths: ["Security consulting", "Digital forensics", "Public-sector security roles"],
    schoolSubjects: "Maths and computer science help. Curiosity about how things break matters a lot.",
    aiNote: "Attackers and defenders both use AI. People who understand systems and can investigate unusual incidents stay important.",
    suitsDims: ["security", "infrastructure"],
  },
  {
    id: "information-systems", group: "tech", name: "Information Systems / Business IT",
    summary: "The bridge between business and technology: how organisations choose, build and run IT to work better.",
    youStudy: ["Business processes and management", "Databases and programming basics", "Systems analysis and design", "Project management", "Data analysis for decisions"],
    careerSlugs: ["it-business-analyst", "systems-analyst", "it-project-manager", "product-owner", "technology-consultant", "it-support-specialist", "product-manager", "database-administrator", "ux-ui-designer"],
    otherPaths: ["ERP and CRM specialist roles"],
    schoolSubjects: "Maths and English help. Business or economics are useful but rarely required.",
    aiNote: "Many organisations need people who can decide where AI fits in their work and manage the change safely.",
    suitsDims: ["business", "people", "leadership"],
  },
  {
    id: "computer-engineering", group: "tech", name: "Electrical and Computer Engineering",
    summary: "Hardware and software together: electronics, chips, embedded devices, robotics and the systems that connect them.",
    youStudy: ["Circuits and electronics", "Embedded programming", "Signals and control systems", "Computer architecture", "Lab and design projects"],
    careerSlugs: ["software-developer", "cloud-engineer", "solutions-architect", "network-engineer", "it-support-specialist"],
    otherPaths: ["Embedded systems and IoT", "Robotics", "Energy and electrical engineering"],
    schoolSubjects: "Maths and physics are usually required.",
    aiNote: "AI runs on hardware and in devices, so engineers who understand both sides are useful. Physical design work is less exposed to automation.",
    suitsDims: ["infrastructure", "software", "analytical"],
  },
  {
    id: "mathematics", group: "tech", name: "Mathematics",
    summary: "Deep problem-solving and logic. A flexible degree that many employers and Master's programmes respect.",
    youStudy: ["Calculus and linear algebra", "Probability and statistics", "Proofs and abstract maths", "Modelling and computing", "Electives in finance, physics or computing"],
    careerSlugs: ["data-analyst", "ai-engineer"],
    otherPaths: ["Teaching", "Actuarial work and finance", "Research"],
    schoolSubjects: "Top grades in maths are essential.",
    aiNote: "Machine learning is built on maths, so maths graduates who also learn programming can move into AI and data work.",
    suitsDims: ["analytical", "data"],
  },
  {
    id: "business", group: "management", name: "Business Administration (BBA) / Management",
    summary: "A broad business degree: how organisations work, from strategy and marketing to finance, people and operations. Many students specialise in the final years.",
    youStudy: ["Management and strategy", "Accounting and finance basics", "Marketing", "Economics", "Team projects and often an internship"],
    careerSlugs: ["digital-marketing-specialist", "financial-analyst", "hr-specialist", "supply-chain-analyst", "product-owner", "it-project-manager", "operations-manager", "product-manager"],
    otherPaths: ["Sales and business development", "Management trainee programmes", "Starting your own business", "An MBA after some years of work"],
    schoolSubjects: "Usually no specific subjects. Maths and English help.",
    aiNote: "AI handles more routine office tasks. Leadership, judgement, customer understanding and using AI well are what stand out.",
    suitsDims: ["business", "leadership", "people"],
  },
  {
    id: "marketing", group: "management", name: "Marketing",
    summary: "Understanding customers and helping products and services reach them, through branding, content, digital channels and research.",
    youStudy: ["Consumer behaviour", "Brand management", "Digital and social media marketing", "Market research and analytics", "Advertising and communication"],
    careerSlugs: ["digital-marketing-specialist", "product-owner", "product-manager", "ux-ui-designer"],
    otherPaths: ["Brand or product marketing", "Advertising and media agencies", "Market research", "Sales"],
    schoolSubjects: "Usually no specific subjects. English, maths or business studies help.",
    aiNote: "AI writes first drafts of content, so marketers who understand people, test ideas and read data stand out.",
    suitsDims: ["creativity", "business", "people"],
  },
  {
    id: "accounting-finance", group: "management", name: "Accounting and Finance",
    summary: "How money is recorded, reported, managed and invested, with a path towards professional accounting qualifications.",
    youStudy: ["Financial and management accounting", "Corporate finance", "Tax and audit", "Financial markets", "Business law"],
    careerSlugs: ["accountant", "financial-analyst", "data-analyst"],
    otherPaths: ["Audit and tax firms", "Banking", "Investment and insurance", "Professional accounting qualifications"],
    schoolSubjects: "Maths is often required. Accounting or economics help.",
    aiNote: "Software automates bookkeeping, so the value moves to analysis, advice, audit judgement and understanding the rules.",
    suitsDims: ["analytical", "business", "data"],
  },
  {
    id: "hrm", group: "management", name: "Human Resource Management",
    summary: "How organisations hire, develop, pay and look after their people, including employment law and workplace psychology.",
    youStudy: ["Recruitment and selection", "Employment law", "Organisational behaviour", "Training and development", "Pay and performance"],
    careerSlugs: ["hr-specialist", "it-project-manager"],
    otherPaths: ["Recruitment agencies", "Learning and development", "Employee relations", "People analytics"],
    schoolSubjects: "Usually no specific subjects. English and psychology or business help.",
    aiNote: "AI takes over screening and admin, so fair judgement, sensitive conversations and checking AI tools for bias become the core of the job.",
    suitsDims: ["people", "leadership", "business"],
  },
  {
    id: "supply-chain", group: "management", name: "Supply Chain and Logistics Management",
    summary: "How goods and materials move around the world: buying, storing, transporting and planning so things arrive on time and at the right cost.",
    youStudy: ["Logistics and transport", "Procurement", "Inventory and operations", "Data and forecasting", "International trade"],
    careerSlugs: ["supply-chain-analyst", "data-analyst", "operations-manager"],
    otherPaths: ["Shipping and ports", "Retail and e-commerce operations", "Manufacturing planning", "Procurement"],
    schoolSubjects: "Maths helps. Usually no specific subjects are required.",
    aiNote: "Forecasting and tracking are increasingly automated, so people who handle disruptions, suppliers and process improvement are in a stronger position.",
    suitsDims: ["analytical", "business", "leadership"],
  },
  {
    id: "hospitality", group: "management", name: "Hospitality and Tourism Management",
    summary: "Running hotels, restaurants, travel and events, combining service, leadership and business skills. Most programmes include work placements.",
    youStudy: ["Hotel and restaurant operations", "Tourism and destination management", "Events management", "Revenue and cost control", "Service and leadership"],
    careerSlugs: ["hospitality-manager", "digital-marketing-specialist", "operations-manager"],
    otherPaths: ["Hotels and resorts", "Airlines and travel companies", "Events and conferences", "Starting a tourism business"],
    schoolSubjects: "Usually no specific subjects. English and other languages are a real advantage.",
    aiNote: "Bookings and admin are increasingly automated, so caring for guests and leading teams well remain the heart of the work.",
    suitsDims: ["people", "leadership", "creativity"],
  },
  {
    id: "international-business", group: "management", name: "International Business",
    summary: "Business across borders: trade, global markets, cultures and how companies expand internationally. Often includes languages and a semester abroad.",
    youStudy: ["International trade and markets", "Cross-cultural management", "Global strategy", "International marketing and finance", "A foreign language"],
    careerSlugs: ["supply-chain-analyst", "digital-marketing-specialist", "technology-consultant", "operations-manager"],
    otherPaths: ["Export and import companies", "Multinational graduate programmes", "International organisations"],
    schoolSubjects: "Usually no specific subjects. Languages help a lot.",
    aiNote: "Translation and research tools help, but understanding cultures, building relationships and negotiating stay human.",
    suitsDims: ["business", "people", "leadership"],
  },
  {
    id: "economics", group: "management", name: "Economics",
    summary: "How people, businesses and governments make decisions about money and resources, with a lot of data analysis.",
    youStudy: ["Micro- and macroeconomics", "Statistics and econometrics", "Policy and development", "Finance", "Research methods"],
    careerSlugs: ["financial-analyst", "data-analyst", "technology-consultant"],
    otherPaths: ["Banking and finance", "Government and international organisations", "Policy research"],
    schoolSubjects: "Maths is often required or strongly recommended.",
    aiNote: "Economists who can work with data and explain trade-offs remain valued; AI speeds up the number-crunching.",
    suitsDims: ["analytical", "business", "data"],
  },
  {
    id: "nursing", group: "other", name: "Nursing and Health Sciences",
    summary: "Caring for patients and working in health systems. Practical training in hospitals is part of the degree.",
    youStudy: ["Anatomy and physiology", "Patient care and clinical skills", "Pharmacology", "Placements in hospitals and clinics", "Health ethics and communication"],
    careerSlugs: [],
    otherPaths: ["Registered nurse", "Public health", "Health administration"],
    schoolSubjects: "Biology and chemistry are often required.",
    aiNote: "Hands-on care and human judgement are hard to automate. AI mainly supports records and diagnosis tools.",
    suitsDims: ["people"],
  },
  {
    id: "civil-mechanical", group: "other", name: "Civil and Mechanical Engineering",
    summary: "Designing buildings, bridges, machines, vehicles and energy systems.",
    youStudy: ["Mechanics and materials", "Design and CAD", "Thermodynamics or structures", "Maths and physics", "Lab and design projects"],
    careerSlugs: [],
    otherPaths: ["Construction and infrastructure", "Manufacturing", "Renewable energy", "Automotive and aerospace"],
    schoolSubjects: "Maths and physics are usually required.",
    aiNote: "AI helps with design and simulation, but engineers stay responsible for safety and decisions on site.",
    suitsDims: ["analytical", "creativity"],
  },
];

export const FIELD_GROUPS: { id: BachelorField["group"]; label: string }[] = [
  { id: "tech", label: "Technology and data" },
  { id: "management", label: "Business and management" },
  { id: "other", label: "Health and engineering" },
];

export interface BachelorCountry {
  code: string; // matches STUDY_COUNTRIES
  length: string;
  apply: { label: string; url: string };
  entry: string;
  language: string;
  afterStudy: string; // post-study work for bachelor's graduates; verified or says to check
  sources: { label: string; url: string }[];
}

export const BACHELOR_COUNTRIES: BachelorCountry[] = [
  {
    code: "DE", length: "Usually 3 to 3.5 years",
    apply: { label: "uni-assist or the university directly", url: "https://www.uni-assist.de/en/" },
    entry: "Your school certificate must count as university entrance in Germany. Many certificates from outside the EU don't, and students first take a Studienkolleg (usually 2 semesters, mostly in German) and pass the Feststellungsprüfung exam. Check your certificate in the DAAD admission database.",
    language: "Most bachelor's programmes are taught in German. English-taught bachelor's exist but are fewer.",
    afterStudy: "German university graduates can stay up to 18 months to look for a job.",
    sources: [{ label: "DAAD – Studienkollegs", url: "https://www.daad.de/en/studying-in-germany/requirements/studienkollegs/" }, { label: "Make it in Germany – settlement permit", url: "https://www.make-it-in-germany.com/en/visa/living-permanently-in-germany/settlement-permit" }],
  },
  {
    code: "FI", length: "Usually 3 years at universities, 3.5 to 4 at universities of applied sciences",
    apply: { label: "Studyinfo.fi (joint application, mainly in January)", url: "https://opintopolku.fi/konfo/en/" },
    entry: "A school diploma that qualifies you for university in your home country, plus programme requirements such as an entrance exam and an English test. Non-EU/EEA applicants pay a €100 application fee.",
    language: "A good number of English-taught bachelor's programmes, mostly at universities of applied sciences.",
    afterStudy: "Graduates can apply for a permit to look for work for up to 2 years.",
    sources: [{ label: "Study in Finland – admissions", url: "https://www.studyinfinland.fi/admissions/bachelors-and-masters-admissions" }],
  },
  {
    code: "SE", length: "Usually 3 years",
    apply: { label: "University Admissions in Sweden", url: "https://www.universityadmissions.se" },
    entry: "Completed upper secondary school with English at the required level, plus subject requirements for each programme.",
    language: "Most bachelor's programmes are in Swedish; English-taught ones are fewer than at Master's level.",
    afterStudy: "Graduates can apply for a permit to look for work; check Migrationsverket for its length.",
    sources: [{ label: "Migrationsverket – look for work after studies", url: "https://www.migrationsverket.se/en/you-want-to-apply/work/look-for-work/look-for-work-after-completing-your-studies-in-sweden.html" }],
  },
  {
    code: "NO", length: "Usually 3 years",
    apply: { label: "Study in Norway (official)", url: "https://www.studyinnorway.no" },
    entry: "Upper secondary education that meets Norway's general entry requirements for your country, plus language requirements.",
    language: "Most bachelor's programmes are in Norwegian.",
    afterStudy: "Up to 1 year to look for skilled work after a Norwegian degree.",
    sources: [{ label: "UDI – job seekers", url: "https://www.udi.no/en/want-to-apply/work-immigration/job-seekers" }],
  },
  {
    code: "DK", length: "Usually 3 years (academy profession degrees are shorter)",
    apply: { label: "Optagelse.dk", url: "https://optagelse.dk" },
    entry: "An upper secondary qualification comparable to the Danish one, plus programme-specific subjects and English.",
    language: "Most bachelor's programmes are in Danish; some English-taught options exist.",
    afterStudy: "Check the Danish authorities for the job-seeking rules that apply to bachelor's graduates.",
    sources: [{ label: "New to Denmark", url: "https://www.nyidanmark.dk/en-GB" }],
  },
  {
    code: "NL", length: "3 years at research universities, 4 at universities of applied sciences",
    apply: { label: "Studielink", url: "https://www.studielink.nl/" },
    entry: "A school diploma comparable to Dutch pre-university (VWO) or higher general (HAVO) level, depending on the university type, plus English. Some programmes have limited places with selection.",
    language: "Many English-taught bachelor's programmes.",
    afterStudy: "Graduates can apply for a 1-year orientation year to find work.",
    sources: [{ label: "Study in NL – how to apply", url: "https://www.studyinnl.org/plan-your-stay/how-to-apply" }],
  },
  {
    code: "IE", length: "Usually 3 to 4 years",
    apply: { label: "Apply directly to the university (EU applicants use CAO)", url: "https://www.educationinireland.com/en/plan-your-study-abroad/the-application-process" },
    entry: "Each university sets its own requirements for international school qualifications, plus English.",
    language: "English.",
    afterStudy: "Ireland's Stamp 1G lets graduates stay to look for work; the length depends on your qualification level, so check the official page.",
    sources: [{ label: "Education in Ireland – application process", url: "https://www.educationinireland.com/en/plan-your-study-abroad/the-application-process" }],
  },
  {
    code: "GB", length: "Usually 3 years (4 in Scotland)",
    apply: { label: "UCAS", url: "https://www.ucas.com/undergraduate/applying-university/international-and-eu-students/support-international-students/tips-international-applications" },
    entry: "Each university lists the grades it accepts from your school system. Some students first take a one-year foundation course.",
    language: "English.",
    afterStudy: "The Graduate visa is 2 years if you apply by 31 December 2026, and 18 months if you apply from 1 January 2027.",
    sources: [{ label: "GOV.UK – Graduate visa", url: "https://www.gov.uk/graduate-visa" }],
  },
  {
    code: "CA", length: "Usually 4 years",
    apply: { label: "Each university or province (e.g. OUAC for Ontario)", url: "https://www.educanada.ca" },
    entry: "Each university sets requirements for international high-school diplomas, plus English or French.",
    language: "English, or French in Quebec.",
    afterStudy: "A Post-Graduation Work Permit can last from 8 months to 3 years, depending on the length of your programme in Canada.",
    sources: [{ label: "IRCC – PGWP", url: "https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/work/after-graduation/about.html" }],
  },
  {
    code: "AU", length: "Usually 3 years",
    apply: { label: "Apply directly to the university", url: "https://www.studyaustralia.gov.au" },
    entry: "Each university sets requirements for international school results. Some students take a foundation year first.",
    language: "English.",
    afterStudy: "The Temporary Graduate visa (485) lets eligible graduates work; the length depends on qualification and circumstances.",
    sources: [{ label: "Department of Home Affairs", url: "https://immi.homeaffairs.gov.au" }],
  },
  {
    code: "US", length: "Usually 4 years (or 2 years at a community college, then transfer)",
    apply: { label: "EducationUSA advising (many universities use the Common App)", url: "https://educationusa.state.gov" },
    entry: "A completed secondary school diploma, transcripts, English test and essays. Some universities also ask for SAT or ACT scores.",
    language: "English.",
    afterStudy: "Up to 12 months of OPT, plus 24 more months for eligible STEM degrees. Staying longer usually needs an H-1B, which is decided by a lottery.",
    sources: [{ label: "USCIS – practical training", url: "https://www.uscis.gov/policy-manual/volume-2-part-f-chapter-5" }],
  },
  {
    code: "NZ", length: "Usually 3 years",
    apply: { label: "Apply directly to the university", url: "https://www.studywithnewzealand.govt.nz" },
    entry: "Each university sets requirements for international school results, plus English.",
    language: "English.",
    afterStudy: "The Post-Study Work Visa matches the time you studied the degree in New Zealand, up to 3 years (at least 30 weeks of study needed).",
    sources: [{ label: "Immigration NZ – Post Study Work Visa", url: "https://www.immigration.govt.nz/visas/post-study-work-visa/" }],
  },
];

/** Ranks fields for a finished assessment: overlap with top dimensions and top career matches. */
export function rankFields(report: Report | null | undefined, fields: BachelorField[] = BACHELOR_FIELDS): { field: BachelorField; score: number; why: string[] }[] {
  if (!report) return fields.map((field) => ({ field, score: 0, why: [] }));
  const topDims = report.topDimensions.slice(0, 3);
  const topCareers = report.matches.slice(0, 3);
  return fields
    .map((field) => {
      const why: string[] = [];
      let score = 0;
      topDims.forEach((d, i) => {
        if (field.suitsDims.includes(d.dim)) {
          score += 3 - i;
          why.push(`Matches your interest in ${d.label.toLowerCase()}.`);
        }
      });
      topCareers.forEach((c, i) => {
        if (field.careerSlugs.includes(c.slug)) {
          score += 4 - i;
          why.push(`Leads to ${c.title}, one of your top career matches.`);
        }
      });
      return { field, score, why };
    })
    .sort((a, b) => b.score - a.score);
}
