export type AccountType = "candidate" | "organization";

export type QuestionKind =
  | "single"
  | "multi"
  | "multi-max"
  | "profile"
  | "organization-details";

export interface OnboardingQuestion {
  id: string;
  field: string;
  title: string;
  subtitle?: string;
  kind: QuestionKind;
  options?: readonly string[];
  maxSelections?: number;
  required?: boolean;
  optional?: boolean;
}

export const CANDIDATE_QUESTIONS: readonly OnboardingQuestion[] = [
  {
    id: "profile",
    field: "profile",
    title: "Tell us your name",
    subtitle: "We'll use this to personalize your dashboard.",
    kind: "profile",
    required: true,
  },
  {
    id: "career-journey",
    field: "career_journey",
    title: "Where are you in your career journey?",
    kind: "single",
    required: true,
    options: [
      "Student / Recent graduate",
      "Early career (0–3 years)",
      "Mid-level (3–7 years)",
      "Senior professional",
      "Career switcher",
      "Returning to work",
      "Other",
    ],
  },
  {
    id: "opportunity-types",
    field: "opportunity_types",
    title: "What kind of opportunities are you looking for?",
    kind: "multi",
    required: true,
    options: [
      "Full-time",
      "Part-time",
      "Freelance / Contract",
      "Internship",
      "Remote work",
      "Open to all",
    ],
  },
  {
    id: "interested-industries",
    field: "interested_industries",
    title: "What industries are you interested in?",
    subtitle: "Select up to 3",
    kind: "multi-max",
    maxSelections: 3,
    required: true,
    options: [
      "Technology / SaaS",
      "Creative / Media / Design",
      "Hospitality / Travel",
      "Retail / E-commerce",
      "Finance / FinTech",
      "Healthcare / Wellness",
      "Education / EdTech",
      "NGO / Social Impact",
      "Open to all",
    ],
  },
  {
    id: "workplace-priorities",
    field: "workplace_priorities",
    title: "What matters most to you in a workplace?",
    subtitle: "Select up to 3",
    kind: "multi-max",
    maxSelections: 3,
    required: true,
    options: [
      "Feeling safe and respected",
      "Inclusive and diverse environment",
      "Work-life balance",
      "Career growth opportunities",
      "Fair pay and benefits",
      "Flexible working (remote/hybrid)",
      "Supportive leadership",
      "Mental health and wellbeing support",
    ],
  },
  {
    id: "recruitment-challenges",
    field: "recruitment_challenges",
    title: "Have you experienced any challenges in recruitment or at work?",
    subtitle: "Optional — select all that apply",
    kind: "multi",
    optional: true,
    options: [
      "Bias or discrimination",
      "Lack of confidence or imposter syndrome",
      "Not feeling represented",
      "Lack of opportunities",
      "Mental health challenges",
      "Unfair hiring processes",
      "I prefer not to say",
    ],
  },
  {
    id: "support-needs",
    field: "support_needs",
    title: "What would you like support with?",
    subtitle: "Select all that apply",
    kind: "multi",
    required: true,
    options: [
      "Finding job opportunities",
      "Building confidence",
      "Interview preparation",
      "Career direction",
      "Workplace wellbeing",
      "Leadership development",
      "Understanding inclusive workplaces",
    ],
  },
  {
    id: "privacy-comfort",
    field: "privacy_comfort_level",
    title: "How comfortable are you sharing personal information in job applications?",
    kind: "single",
    required: true,
    options: [
      "I prefer to stay anonymous until later stages",
      "I'm comfortable sharing some information",
      "I'm fully comfortable sharing my profile",
    ],
  },
  {
    id: "brought-to-proud",
    field: "brought_to_proud",
    title: "What brought you to Proud?",
    kind: "single",
    required: true,
    options: [
      "I want fair and bias-free job opportunities",
      "I want to work in an inclusive company",
      "I'm looking for career support and coaching",
      "I'm looking for ways to regulate my nervous system",
      "I heard about Proud from someone",
      "I'm just exploring",
    ],
  },
  {
    id: "coaching-interest",
    field: "coaching_interest",
    title: "Would you like access to coaching and support from Proud?",
    kind: "single",
    required: true,
    options: ["Yes, I'd love support", "Maybe later", "Not right now"],
  },
  {
    id: "identity-tags",
    field: "identity_tags",
    title: "Do you identify with any of the following?",
    subtitle: "Optional — helps us match you with inclusive employers (always private)",
    kind: "multi",
    optional: true,
    options: [
      "LGBTQIA+",
      "Refugee / Migrant",
      "Person with disability",
      "Ethnic / cultural minority",
      "Prefer not to say",
      "Other",
    ],
  },
] as const;

export const COMPANY_QUESTIONS: readonly OnboardingQuestion[] = [
  {
    id: "contact-role",
    field: "contact_role",
    title: "What is your role in your company?",
    kind: "single",
    required: true,
    options: [
      "Founder / Co-founder",
      "CEO / Executive Leadership",
      "HR / People & Culture",
      "Talent Acquisition / Recruitment",
      "DEI / ESG Lead",
      "Manager / Team Lead",
      "Individual Contributor",
      "Other",
    ],
  },
  {
    id: "company-size",
    field: "company_size",
    title: "What is your company size?",
    kind: "single",
    required: true,
    options: [
      "1–10 employees",
      "11–50 employees",
      "51–200 employees",
      "201–500 employees",
      "500+ employees",
    ],
  },
  {
    id: "industry",
    field: "industry",
    title: "Which industry do you belong to?",
    kind: "single",
    required: true,
    options: [
      "Technology / SaaS",
      "Creative / Media / Design",
      "Hospitality / Travel",
      "Retail / E-commerce",
      "Finance / FinTech",
      "Healthcare / Wellness",
      "Education / EdTech",
      "NGO / Non-profit / Social Impact",
      "Government / Public Sector",
      "Other",
    ],
  },
  {
    id: "culture-gaps",
    field: "culture_gaps",
    title: "What do you feel is currently lacking in your company culture?",
    subtitle: "Select all that apply",
    kind: "multi",
    required: true,
    options: [
      "Diversity in hiring",
      "Inclusive workplace culture",
      "Sense of belonging for employees",
      "Psychological safety (people feel safe to speak up)",
      "Fair and unbiased hiring processes",
      "Leadership accountability",
      "Employee wellbeing support",
      "Clear communication and transparency",
      "Career growth opportunities",
      "We're not sure yet",
    ],
  },
  {
    id: "workplace-improvements",
    field: "workplace_improvements",
    title: "What would make your company a better place to work?",
    subtitle: "Select up to 3",
    kind: "multi-max",
    maxSelections: 3,
    required: true,
    options: [
      "More inclusive and empathetic leadership",
      "Better hiring and talent matching processes",
      "Stronger company culture and values",
      "Mental health and wellbeing support",
      "More diversity across teams",
      "Clearer career progression",
      "Better internal communication",
      "Training on DEI and leadership",
      "Data and insights to improve culture",
      "Other",
    ],
  },
  {
    id: "brought-to-proud",
    field: "brought_to_proud",
    title: "What brought you to Proud?",
    kind: "single",
    required: true,
    options: [
      "I want to improve my DEI knowledge and skills",
      "I want to become a more inclusive leader",
      "I want to build a workplace where people feel safe and valued",
      "I'm looking for better, bias-free hiring solutions",
      "I want tools to improve company culture and wellbeing",
      "I'm exploring new HR / people tools",
      "I'm just curious",
    ],
  },
  {
    id: "respect-importance",
    field: "respect_importance",
    title: "How important is it for you to build a workplace that respects everyone?",
    kind: "single",
    required: true,
    options: [
      "Extremely important – it's a core priority",
      "Very important – we're actively working on it",
      "Somewhat important – we're starting to think about it",
      "Not a priority right now",
    ],
  },
  {
    id: "referral-source",
    field: "referral_source",
    title: "How did you hear about Proud?",
    kind: "single",
    required: true,
    options: [
      "Social media",
      "Referral / Word of mouth",
      "Event / Workshop",
      "Accelerator / Incubator (e.g. SINGA, Euratech)",
      "Google / Online search",
      "Partner organisation / NGO",
      "Community / Network",
      "Other",
    ],
  },
  {
    id: "proud-support-interest",
    field: "proud_support_interest",
    title: "Would you like to explore how Proud can support your company?",
    kind: "single",
    required: true,
    options: [
      "Yes, I'd like a demo",
      "Yes, I'd like to run a pilot",
      "Maybe later",
      "Just exploring for now",
    ],
  },
  {
    id: "organization-details",
    field: "organization_details",
    title: "Create your organization profile",
    subtitle: "This information will be visible to your organization members.",
    kind: "organization-details",
    required: true,
  },
] as const;

export type CandidateAnswers = {
  first_name: string;
  last_name: string;
  career_journey: string;
  opportunity_types: string[];
  interested_industries: string[];
  workplace_priorities: string[];
  recruitment_challenges: string[];
  support_needs: string[];
  privacy_comfort_level: string;
  brought_to_proud: string;
  coaching_interest: string;
  identity_tags: string[];
};

export type CompanyAnswers = {
  contact_role: string;
  company_size: string;
  industry: string;
  culture_gaps: string[];
  workplace_improvements: string[];
  brought_to_proud: string;
  respect_importance: string;
  referral_source: string;
  proud_support_interest: string;
  company_name: string;
  website: string;
  contact_email: string;
};

export const EMPTY_CANDIDATE_ANSWERS: CandidateAnswers = {
  first_name: "",
  last_name: "",
  career_journey: "",
  opportunity_types: [],
  interested_industries: [],
  workplace_priorities: [],
  recruitment_challenges: [],
  support_needs: [],
  privacy_comfort_level: "",
  brought_to_proud: "",
  coaching_interest: "",
  identity_tags: [],
};

export const EMPTY_COMPANY_ANSWERS: CompanyAnswers = {
  contact_role: "",
  company_size: "",
  industry: "",
  culture_gaps: [],
  workplace_improvements: [],
  brought_to_proud: "",
  respect_importance: "",
  referral_source: "",
  proud_support_interest: "",
  company_name: "",
  website: "",
  contact_email: "",
};
