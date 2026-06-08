// Inclusive sexuality options — Sapiosexual is featured
export const SEXUALITIES = [
  "Sapiosexual",
  "Lesbian",
  "Gay",
  "Bisexual",
  "Pansexual",
  "Queer",
  "Asexual",
  "Demisexual",
  "Omnisexual",
  "Polysexual",
  "Homoflexible",
  "Heteroflexible",
  "Questioning",
] as const

export const GENDER_OPTIONS: string[] = [
  "Woman",
  "Man",
  "Non-binary",
  "Trans woman",
  "Trans man",
  "Genderqueer",
  "Agender",
  "Genderfluid",
  "Two-spirit",
]

export const PRONOUN_OPTIONS: string[] = [
  "she/her",
  "he/him",
  "they/them",
  "ze/zir",
  "xe/xem",
  "any pronouns",
  "ask me",
]

export const LOOKING_FOR = [
  "Long-term",
  "Dating",
  "Casual / hookups",
  "Friends with benefits",
  "New friends",
  "Exploring",
]

export const VIBE_TAGS = [
  "Creative",
  "Intellectual",
  "Foodie",
  "Night owl",
  "Early bird",
  "Adventurous",
  "Homebody",
  "Techie",
  "Artist",
  "Athlete",
  "Bookworm",
  "Music lover",
]

export const COUNTRIES = [
  "United States",
  "Canada",
  "United Kingdom",
  "Australia",
  "Germany",
  "France",
  "Spain",
  "Brazil",
  "Mexico",
  "Japan",
  "South Korea",
  "India",
  "Netherlands",
  "Sweden",
  "South Africa",
  "Argentina",
  "Other",
]

// Classifieds categories + subcategories (inclusive, LGBT+ focused)
export const CLASSIFIED_CATEGORIES = {
  personals: {
    label: "Personals",
    subs: ["Casual Hookups", "Dates & Romance", "Friends & Platonic", "Queer Connections", "Other"],
  },
  housing: {
    label: "Housing / Roommates",
    subs: ["Room for Rent", "Roommates Wanted", "Sublet / Temporary", "Housing Wanted", "Other"],
  },
  forsale: {
    label: "For Sale",
    subs: ["Furniture & Home", "Electronics", "Clothing & Fashion", "Books & Media", "Adult / Toys", "Other"],
  },
  services: {
    label: "Services",
    subs: ["Massage & Wellness", "Photography & Creative", "Beauty & Grooming", "Moving & Labor", "Tutoring & Coaching", "Other"],
  },
  jobs: {
    label: "Jobs & Gigs",
    subs: ["Part-time & Seasonal", "Creative Gigs", "Service Industry", "Professional", "Volunteer", "Other"],
  },
  events: {
    label: "Events & Meetups",
    subs: ["Social Meetups", "Parties & Nights Out", "Pride & Community", "Workshops & Classes", "Other"],
  },
} as const

export type ClassifiedCategoryKey = keyof typeof CLASSIFIED_CATEGORIES
