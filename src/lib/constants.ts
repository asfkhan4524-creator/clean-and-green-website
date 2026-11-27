// Shared constants & types used by both API and frontend

export const ROLE_LABELS: Record<string, string> = {
  SUPER_ADMIN: "Super Admin",
  DISTRICT_ADMIN: "District Administrator",
  COORDINATOR: "Local Coordinator",
  VOLUNTEER: "Community Volunteer",
};

export const ACTIVITY_STATUSES = ["DRAFT", "SUBMITTED", "UNDER_REVIEW", "VERIFIED", "REJECTED", "CORRECTION"] as const;
export type ActivityStatus = (typeof ACTIVITY_STATUSES)[number];

export const STATUS_LABELS: Record<string, string> = {
  DRAFT: "Draft",
  SUBMITTED: "Submitted",
  UNDER_REVIEW: "Under Review",
  VERIFIED: "Verified",
  REJECTED: "Rejected",
  CORRECTION: "Requires Correction",
};

export const STATUS_COLORS: Record<string, string> = {
  DRAFT: "bg-slate-100 text-slate-700 border-slate-200",
  SUBMITTED: "bg-amber-50 text-amber-800 border-amber-200",
  UNDER_REVIEW: "bg-sky-50 text-sky-800 border-sky-200",
  VERIFIED: "bg-emerald-50 text-emerald-800 border-emerald-200",
  REJECTED: "bg-red-50 text-red-800 border-red-200",
  CORRECTION: "bg-orange-50 text-orange-800 border-orange-200",
};

export const VOLUNTEER_CATEGORIES = [
  "Student Volunteer",
  "Community Volunteer",
  "Community Worker",
  "Teacher",
  "Social Worker",
  "Environmental Activist",
  "Organization Representative",
  "Other",
];

export interface MeasurementFieldDef {
  key: string;
  label: string;
  type: "int" | "float";
  suffix?: string;
}

export const MEASUREMENT_FIELDS: MeasurementFieldDef[] = [
  { key: "treesPlanted", label: "Trees planted", type: "int", suffix: "trees" },
  { key: "treesSurviving", label: "Surviving trees (follow-up)", type: "int", suffix: "trees" },
  { key: "wasteCollectedKg", label: "Waste collected", type: "float", suffix: "kg" },
  { key: "wasteRecycledKg", label: "Waste recycled", type: "float", suffix: "kg" },
  { key: "locationsCleaned", label: "Locations cleaned", type: "int", suffix: "spots" },
  { key: "participants", label: "Participants", type: "int", suffix: "people" },
  { key: "areaCleanedSqm", label: "Area cleaned", type: "float", suffix: "m²" },
  { key: "awarenessSessions", label: "Awareness sessions", type: "int", suffix: "sessions" },
  { key: "volunteerHours", label: "Volunteer hours", type: "float", suffix: "hours" },
];

export const IMPACT_FIELD_LABELS: Record<string, string> = {
  treesPlanted: "Trees planted",
  treesSurviving: "Surviving trees",
  wasteCollectedKg: "Waste collected (kg)",
  wasteRecycledKg: "Waste recycled (kg)",
  locationsCleaned: "Locations cleaned",
  areaCleanedSqm: "Area cleaned (m²)",
  awarenessSessions: "Awareness sessions",
  volunteerHours: "Volunteer hours",
};

export interface BadgeDef {
  key: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  requirement: string;
}

export const BADGES: BadgeDef[] = [
  { key: "GREEN_CHAMPION", title: "Green Champion", description: "Earned by sustained environmental contribution across the platform.", icon: "award", color: "#087F5B", requirement: "20+ verified activities" },
  { key: "CLEANLINESS_HERO", title: "Cleanliness Hero", description: "Dedicated to community cleanliness and sanitation drives.", icon: "sparkles", color: "#0A5C44", requirement: "10+ verified cleanliness activities" },
  { key: "PLANTATION_AMBASSADOR", title: "Plantation Ambassador", description: "Champion of tree plantation and green cover.", icon: "tree", color: "#3E8E5F", requirement: "300+ trees planted in verified activities" },
  { key: "RECYCLING_CHAMPION", title: "Recycling Champion", description: "Leader in recycling and waste segregation.", icon: "recycle", color: "#B98A1F", requirement: "200+ kg recycled in verified activities" },
  { key: "COMMUNITY_LEADER", title: "Community Leader", description: "Exceptional community mobilization with large participation.", icon: "users", color: "#D8B34A", requirement: "200+ total participants mobilized" },
  { key: "ENVIRONMENTAL_GUARDIAN", title: "Environmental Guardian", description: "Six consecutive months of verified contributions.", icon: "shield", color: "#12708F", requirement: "Verified activities in 6 different months" },
];

// Public fields of an activity photo
export interface PhotoDTO {
  id: string;
  type: string;
  caption: string | null;
  width?: number;
}

export const REPORT_TYPES = [
  { key: "daily", label: "Daily Activity Report" },
  { key: "weekly", label: "Weekly Activity Report" },
  { key: "monthly", label: "Monthly Activity Report" },
  { key: "quarterly", label: "Quarterly Report" },
  { key: "annual", label: "Annual Environmental Performance" },
  { key: "district", label: "District-wise Report" },
  { key: "tehsil", label: "Tehsil-wise Report" },
  { key: "locality", label: "Locality-wise Report" },
  { key: "volunteer", label: "Volunteer Contribution Report" },
  { key: "plantation", label: "Plantation Report" },
  { key: "waste", label: "Waste Management Report" },
];

export const ADMIN_KEYS = [
  "platformName",
  "tagline",
  "commissionerLine",
  "supervisionLine",
  "visionText",
  "missionText",
  "contactEmail",
  "contactPhone",
  "contactAddress",
  "footerNote",
];
