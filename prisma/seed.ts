/**
 * Clean & Green Malakand — Database Seed Script
 *
 * Seeds: administrative geography of Malakand Division, environmental pillars,
 * activity categories, demo users (all fictional), demo activities (clearly
 * fictional records with generated illustration placeholders — NOT real
 * photographs of actual activities), campaigns, notifications and settings.
 *
 * Run: bun prisma/seed.ts
 */
import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcryptjs";

const db = new PrismaClient();

// Deterministic PRNG so demo data is stable across reseeds
function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(20250601);
const pick = <T,>(arr: T[]): T => arr[Math.floor(rand() * arr.length)];
const ri = (min: number, max: number) => Math.floor(min + rand() * (max - min + 1));
const rf = (min: number, max: number, dp = 1) =>
  Math.round((min + rand() * (max - min)) * 10 ** dp) / 10 ** dp;

// ---------- Demo photo generator (illustrative placeholders, marked DEMO) ----------
function svgPhoto(title: string, subtitle: string, c1: string, c2: string, motif: string): { mime: string; data: string; size: number } {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420" viewBox="0 0 640 420">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/>
  </linearGradient></defs>
  <rect width="640" height="420" fill="url(#g)"/>
  <circle cx="540" cy="80" r="120" fill="#ffffff" opacity="0.08"/>
  <circle cx="90" cy="360" r="150" fill="#ffffff" opacity="0.06"/>
  <g transform="translate(288,96)" opacity="0.95">${motif}</g>
  <text x="320" y="270" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="26" font-weight="700" fill="#ffffff">${title}</text>
  <text x="320" y="304" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="15" fill="#ffffff" opacity="0.85">${subtitle}</text>
  <rect x="240" y="330" width="160" height="26" rx="13" fill="#000000" opacity="0.25"/>
  <text x="320" y="348" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="600" fill="#ffffff">DEMO ILLUSTRATION — FICTIONAL RECORD</text>
</svg>`;
  return { mime: "image/svg+xml", data: Buffer.from(svg).toString("base64"), size: Buffer.byteLength(svg) };
}

const MOTIFS = {
  tree: `<path d="M32 0 L58 34 L46 34 L64 58 L0 58 L18 34 L6 34 Z" fill="#ffffff" opacity="0.9"/><rect x="27" y="58" width="10" height="14" rx="2" fill="#ffffff" opacity="0.9"/>`,
  bin: `<rect x="14" y="14" width="36" height="50" rx="6" fill="#ffffff" opacity="0.9"/><rect x="10" y="8" width="44" height="8" rx="4" fill="#ffffff" opacity="0.9"/><path d="M24 28 v22 M32 28 v22 M40 28 v22" stroke="#063B2B" stroke-width="3" opacity="0.35"/>`,
  recycle: `<g fill="none" stroke="#ffffff" stroke-width="5" opacity="0.9"><path d="M32 8 L48 36 L38 36"/><path d="M56 52 L40 52 L45 43"/><path d="M8 52 L24 24 L29 33"/><path d="M8 52 L16 52"/><path d="M32 8 L24 8"/></g>`,
  drop: `<path d="M32 4 C32 4 12 30 12 42 a20 20 0 0 0 40 0 C52 30 32 4 32 4 Z" fill="#ffffff" opacity="0.9"/>`,
  people: `<g fill="#ffffff" opacity="0.9"><circle cx="20" cy="18" r="10"/><rect x="8" y="32" width="24" height="30" rx="8"/><circle cx="46" cy="18" r="10"/><rect x="34" y="32" width="24" height="30" rx="8"/></g>`,
  flower: `<g fill="#ffffff" opacity="0.9"><circle cx="32" cy="14" r="9"/><circle cx="14" cy="28" r="9"/><circle cx="50" cy="28" r="9"/><circle cx="20" cy="46" r="9"/><circle cx="44" cy="46" r="9"/><circle cx="32" cy="30" r="8" fill="#063B2B" opacity="0.4"/><rect x="29" y="52" width="6" height="16" rx="3"/></g>`,
};

const PHOTO_SETS: Record<string, { motif: string; c1: string; c2: string; label: string }[]> = {
  cleanliness: [
    { motif: MOTIFS.bin, c1: "#087F5B", c2: "#063B2B", label: "Cleanliness drive" },
    { motif: MOTIFS.people, c1: "#0A6B4D", c2: "#032A1F", label: "Community cleanup" },
    { motif: MOTIFS.recycle, c1: "#12986B", c2: "#064433", label: "Waste collection" },
  ],
  waste: [
    { motif: MOTIFS.recycle, c1: "#B98A1F", c2: "#6B5210", label: "Waste management" },
    { motif: MOTIFS.bin, c1: "#D8B34A", c2: "#8A6D1E", label: "Segregation point" },
    { motif: MOTIFS.recycle, c1: "#C79A2E", c2: "#5C4A12", label: "Recycling activity" },
  ],
  plantation: [
    { motif: MOTIFS.tree, c1: "#0E8A5F", c2: "#053B29", label: "Plantation drive" },
    { motif: MOTIFS.tree, c1: "#12986B", c2: "#064A34", label: "Sapling plantation" },
    { motif: MOTIFS.flower, c1: "#0A7A54", c2: "#04331F", label: "Green space care" },
  ],
  awareness: [
    { motif: MOTIFS.people, c1: "#0F7358", c2: "#072E23", label: "Awareness session" },
    { motif: MOTIFS.people, c1: "#12805F", c2: "#053A2C", label: "School activity" },
    { motif: MOTIFS.drop, c1: "#12695B", c2: "#06302A", label: "Environment education" },
  ],
};

function photosFor(categoryKey: string, title: string, locality: string) {
  const set = PHOTO_SETS[categoryKey] ?? PHOTO_SETS.awareness;
  const types = ["BEFORE", "DURING", "AFTER"];
  const n = ri(2, 3);
  const out: { type: string; mime: string; data: string; size: number; caption: string }[] = [];
  const shuffled = [...set].sort(() => rand() - 0.5);
  for (let i = 0; i < n; i++) {
    const s = shuffled[i % shuffled.length];
    const ph = svgPhoto(title.slice(0, 34), `${locality} • ${s.label}`, s.c1, s.c2, s.motif);
    out.push({ type: types[i], ...ph, caption: `${s.label} (${types[i].toLowerCase()} — demo image)` });
  }
  return out;
}

// ---------- Geography ----------
const GEO: { name: string; code: string; lat: number; lng: number; tehsils: { name: string; ucs: { name: string; villages: string[] }[] }[] }[] = [
  {
    name: "Swat", code: "SW", lat: 34.77, lng: 72.36,
    tehsils: [
      { name: "Mingora", ucs: [{ name: "UC Mingora City", villages: ["Mingora Bazaar", "Shah Dheri", "Banbore"] }, { name: "UC Roringar", villages: ["Qambar", "Kokarai"] }, { name: "UC Charbagh", villages: ["Charbagh", "Seri"] }] },
      { name: "Saidu Sharif", ucs: [{ name: "UC Saidu Sharif", villages: ["Saidu Sharif", "Kanju"] }, { name: "UC Dewana", villages: ["Dewana", "Gul Abad"] }] },
      { name: "Kabal", ucs: [{ name: "UC Kabal", villages: ["Kabal", "Deolai"] }, { name: "UC Bashigram", villages: ["Bashigram", "Manglor"] }] },
      { name: "Matta", ucs: [{ name: "UC Matta", villages: ["Matta", "Saba"], }, { name: "UC Balegram", villages: ["Balegram", "Charbagh Konay"] }] },
      { name: "Khwazakhela", ucs: [{ name: "UC Khwazakhela", villages: ["Khwazakhela", "Asharret"] }] },
    ],
  },
  {
    name: "Lower Dir", code: "LD", lat: 34.91, lng: 72.06,
    tehsils: [
      { name: "Timergara", ucs: [{ name: "UC Timergara Urban", villages: ["Timergara Bazaar", "Sor Kamar"] }, { name: "UC Khadagzai", villages: ["Khadagzai", "Zai Dheri"] }] },
      { name: "Chakdara", ucs: [{ name: "UC Chakdara", villages: ["Chakdara", "Damkot"] }, { name: "UC Talash", villages: ["Talash", "Mayar"] }] },
      { name: "Balambat", ucs: [{ name: "UC Balambat", villages: ["Balambat", "Rabat"] }] },
      { name: "Adenzai", ucs: [{ name: "UC Oaland", villages: ["Oaland", "Saroo"] }] },
    ],
  },
  {
    name: "Upper Dir", code: "UD", lat: 35.21, lng: 71.88,
    tehsils: [
      { name: "Dir", ucs: [{ name: "UC Dir Proper", villages: ["Dir Bazaar", "Gawaheri"] }, { name: "UC Sheringal", villages: ["Sheringal", "Patrak"] }] },
      { name: "Wari", ucs: [{ name: "UC Wari", villages: ["Wari", "Barikot Upper"] }] },
    ],
  },
  {
    name: "Buner", code: "BN", lat: 34.51, lng: 72.35,
    tehsils: [
      { name: "Daggar", ucs: [{ name: "UC Daggar", villages: ["Daggar", "Nansair"] }, { name: "UC Rega", villages: ["Rega", "Chinglai"] }] },
      { name: "Totalai", ucs: [{ name: "UC Totalai", villages: ["Totalai", "Bargam"] }] },
    ],
  },
  {
    name: "Shangla", code: "SH", lat: 34.94, lng: 72.62,
    tehsils: [
      { name: "Alpuri", ucs: [{ name: "UC Alpuri", villages: ["Alpuri", "Shangla Kandao"] }, { name: "UC Shahpur", villages: ["Shahpur", "Chakesar"] }] },
      { name: "Besham", ucs: [{ name: "UC Besham", villages: ["Besham", "Kuzao"] }] },
    ],
  },
  {
    name: "Malakand", code: "MK", lat: 34.55, lng: 72.05,
    tehsils: [
      { name: "Batkhela", ucs: [{ name: "UC Batkhela", villages: ["Batkhela Bazaar", "Alladand Dheri"] }] },
      { name: "Dargai", ucs: [{ name: "UC Dargai", villages: ["Dargai", "Kharakai"] }] },
      { name: "Thana", ucs: [{ name: "UC Thana", villages: ["Thana", "Bijligram"] }] },
    ],
  },
];

// ---------- Pillars & categories ----------
const PILLARS = [
  {
    key: "CLEAN_GREEN", title: "Clean & Green Malakand", titleUr: "صاف و سبز مالاکند", titlePs: "پاک او شين مالاکند",
    description: "Community cleanliness, solid-waste management, recycling, composting, tree plantation, beautification and development of green spaces across Malakand Division.",
    icon: "leaf", color: "#087F5B", sortOrder: 1,
    categories: [
      { name: "Community Cleanliness", nameUr: "کمیونیٹی صفائی", namePs: "د ټولنې پاکي", key: "cleanliness", icon: "brush", color: "#087F5B", fields: ["wasteCollectedKg", "locationsCleaned", "areaCleanedSqm", "volunteerHours"] },
      { name: "Waste Collection", nameUr: "کچرا جمع کرنا", namePs: "د کچرا راټولول", key: "waste", icon: "trash", color: "#8A6D1E", fields: ["wasteCollectedKg", "wasteRecycledKg", "volunteerHours"] },
      { name: "Waste Segregation", nameUr: "کچرے کی علیحدگی", namePs: "د کچرا جلا کول", key: "waste", icon: "split", color: "#B98A1F", fields: ["wasteCollectedKg", "wasteRecycledKg", "volunteerHours"] },
      { name: "Recycling", nameUr: "ری سائیکلنگ", namePs: "بیا کارول", key: "waste", icon: "recycle", color: "#D8B34A", fields: ["wasteRecycledKg", "volunteerHours"] },
      { name: "Composting", nameUr: "کھاد بنانا", namePs: "سرې جوړول", key: "waste", icon: "sprout", color: "#6BA368", fields: ["wasteCollectedKg", "volunteerHours"] },
      { name: "Tree Plantation", nameUr: "درخت کاری", namePs: "د ونو کېنول", key: "plantation", icon: "tree", color: "#0A5C44", fields: ["treesPlanted", "treesSurviving", "volunteerHours"] },
      { name: "Tree Maintenance", nameUr: "درختوں کی نگہداشت", namePs: "د ونو پاملرنه", key: "plantation", icon: "leaf", color: "#3E8E5F", fields: ["treesSurviving", "volunteerHours"] },
      { name: "Public-Space Beautification", nameUr: "عوامی جگہوں کی خوبصورتی", namePs: "د عامه ځایونو ښکلا", key: "plantation", icon: "paintbrush", color: "#4C9A6B", fields: ["areaCleanedSqm", "volunteerHours"] },
      { name: "Park & Green-Space Development", nameUr: "پارک اور سبز جگہیں", namePs: "پارک او شين ځایونه", key: "plantation", icon: "park", color: "#2E7D5B", fields: ["treesPlanted", "areaCleanedSqm", "volunteerHours"] },
      { name: "Awareness Campaigns", nameUr: "شعور مہمات", namePs: "پوهاوی کمپاین", key: "awareness", icon: "megaphone", color: "#0F7358", fields: ["awarenessSessions", "volunteerHours"] },
      { name: "School Environmental Activities", nameUr: "اسکول ماحولیاتی سرگرمیاں", namePs: "د ښوونځي چاپیریال فعالیت", key: "awareness", icon: "school", color: "#12805F", fields: ["awarenessSessions", "volunteerHours"] },
      { name: "Other Environmental Activities", nameUr: "دیگر ماحولیاتی سرگرمیاں", namePs: "نور چاپیریال فعالیتونه", key: "awareness", icon: "more", color: "#5C6B62", fields: ["volunteerHours"] },
    ],
  },
  {
    key: "WATER_HARVESTING", title: "Water Harvesting & Check Dams", titleUr: "بارانی پانی اور چیک ڈیم", titlePs: "د اوبو راټولول او چک ډیم",
    description: "Rainwater harvesting, mountain check dams, watershed management, soil & water conservation and groundwater recharge for a water-secure Malakand.",
    icon: "droplets", color: "#12708F", sortOrder: 2,
    categories: [
      { name: "Rainwater Harvesting", nameUr: "بارانی پانی ذخیرہ", namePs: "د باران اوبه ذخیره", key: "awareness", icon: "droplets", color: "#12708F", fields: ["awarenessSessions", "volunteerHours"] },
      { name: "Check Dams", nameUr: "چیک ڈیم", namePs: "چک ډیمونه", key: "awareness", icon: "dam", color: "#0F5E7A", fields: ["awarenessSessions", "volunteerHours"] },
      { name: "Watershed Management", nameUr: "واٹر شیڈ مینجمنٹ", namePs: "د اوبو حوض مدیریت", key: "awareness", icon: "mountain", color: "#147A8F", fields: ["awarenessSessions", "volunteerHours"] },
      { name: "Soil & Water Conservation", nameUr: "مٹی و پانی کا تحفظ", namePs: "د خاورې او اوبو ساتنه", key: "awareness", icon: "shield", color: "#0E6A80", fields: ["awarenessSessions", "volunteerHours"] },
      { name: "Groundwater Recharge", nameUr: "زیر زمین پانی", namePs: "د ځمکې لاندې اوبه", key: "awareness", icon: "waves", color: "#127F9B", fields: ["awarenessSessions", "volunteerHours"] },
    ],
  },
  {
    key: "CARBON_ECOSYSTEM", title: "Carbon Credits & Ecosystem Restoration", titleUr: "کاربن کریڈٹ اور ماحولیاتی بحالی", titlePs: "کاربن کرېډټ او ایکوسیسټم بحالي",
    description: "Forest conservation and restoration, tree-based interventions, nature-based solutions and carbon finance for a sustainable green economy.",
    icon: "forest", color: "#3E6B34", sortOrder: 3,
    categories: [
      { name: "Forest Conservation", nameUr: "جنگلات کا تحفظ", namePs: "د ځنګلونو ساتنه", key: "plantation", icon: "forest", color: "#3E6B34", fields: ["treesSurviving", "areaCleanedSqm", "volunteerHours"] },
      { name: "Forest Restoration", nameUr: "جنگلات کی بحالی", namePs: "د ځنګل بیا رغونه", key: "plantation", icon: "tree", color: "#4A7A3E", fields: ["treesPlanted", "treesSurviving", "volunteerHours"] },
      { name: "Nature-Based Solutions", nameUr: "فطرت پر مبنی حل", namePs: "د طبیعت پر بنسټ حل", key: "awareness", icon: "globe", color: "#557A46", fields: ["awarenessSessions", "volunteerHours"] },
      { name: "Carbon Finance Awareness", nameUr: "کاربن فنانس شعور", namePs: "د کاربن مالي پوهاوی", key: "awareness", icon: "coins", color: "#5F7A3C", fields: ["awarenessSessions", "volunteerHours"] },
    ],
  },
];

// ---------- Activity title templates ----------
const TITLES: Record<string, string[]> = {
  cleanliness: ["Community Cleanup Drive", "Street Cleanliness Campaign", "Village Sanitation Drive", "Water-Channel Cleaning Day"],
  waste: ["Household Waste Segregation Drive", "Recycling Collection Point Activity", "Composting Demonstration Session", "Plastic Waste Collection Drive"],
  plantation: ["Tree Plantation Drive", "Monsoon Sapling Plantation", "School Tree Plantation Day", "Park Green-Space Development", "Surviving-Sapling Care Visit"],
  awareness: ["Environmental Awareness Session", "School Cleanliness & Environment Day", "Anti-Littering Awareness Walk", "Waste Segregation Awareness Camp"],
};

async function main() {
  console.log("Clearing existing data…");
  await db.auditLog.deleteMany();
  await db.achievement.deleteMany();
  await db.notification.deleteMany();
  await db.campaignRegistration.deleteMany();
  await db.activityVerification.deleteMany();
  await db.activityPhoto.deleteMany();
  await db.activity.deleteMany();
  await db.campaign.deleteMany();
  await db.activityCategory.deleteMany();
  await db.pillar.deleteMany();
  await db.locality.deleteMany();
  await db.unionCouncil.deleteMany();
  await db.tehsil.deleteMany();
  await db.district.deleteMany();
  await db.user.deleteMany();
  await db.platformSetting.deleteMany();

  // ---------- Settings ----------
  const settings: [string, string][] = [
    ["platformName", "Clean & Green Malakand"],
    ["tagline", "Together for a Cleaner, Greener and Climate-Resilient Malakand"],
    ["commissionerLine", "Directions of Mr. Iqbal Hussain Bacha, Commissioner Malakand"],
    ["supervisionLine", "Under the supervision of Mr. Fakhir-e-Alam"],
    ["visionText", "To transform Malakand Division into a cleaner, greener and climate-resilient region through collective responsibility, sustainable resource management and nature-based solutions."],
    ["missionText", "To mobilize universities, government departments, local administrations, communities, civil society and the private sector for practical action, technical innovation, awareness, research and partnerships."],
    ["contactEmail", "info@gcm-malakand.example.pk"],
    ["contactPhone", "+92-000-0000000"],
    ["contactAddress", "Commissioner Office, Malakand Division, Khyber Pakhtunkhwa, Pakistan"],
    ["leaderboardEnabled", "true"],
    ["registrationMode", "AUTO_APPROVE"], // or REQUIRE_APPROVAL
    ["aiEnabled", "true"],
    ["footerNote", "Demonstration platform — all activity records in this deployment are fictional demo data."],
  ];
  for (const [key, value] of settings) {
    await db.platformSetting.create({ data: { key, value } });
  }
  console.log("Settings seeded:", settings.length);

  // ---------- Geography ----------
  const dMap = new Map<string, any>();
  const tMap = new Map<string, any>();
  const uMap = new Map<string, any>();
  for (const [di, d] of GEO.entries()) {
    const district = await db.district.create({ data: { name: d.name, code: d.code, lat: d.lat, lng: d.lng, sortOrder: di } });
    dMap.set(d.name, district);
    for (const [ti, t] of d.tehsils.entries()) {
      const tehsil = await db.tehsil.create({ data: { districtId: district.id, name: t.name, sortOrder: ti } });
      tMap.set(`${d.name}/${t.name}`, tehsil);
      for (const [ui, u] of t.ucs.entries()) {
        const uc = await db.unionCouncil.create({ data: { tehsilId: tehsil.id, name: u.name, sortOrder: ui } });
        uMap.set(`${d.name}/${t.name}/${u.name}`, uc);
        for (const v of u.villages) {
          await db.locality.create({
            data: { unionCouncilId: uc.id, name: v, lat: d.lat + rf(-0.25, 0.25, 3), lng: d.lng + rf(-0.25, 0.25, 3) },
          });
        }
      }
    }
  }
  console.log("Geography seeded:", dMap.size, "districts,", tMap.size, "tehsils,", uMap.size, "UCs");

  // ---------- Pillars & categories ----------
  const catMap = new Map<string, any>();
  for (const p of PILLARS) {
    const pillar = await db.pillar.create({
      data: { key: p.key, title: p.title, titleUr: p.titleUr, titlePs: p.titlePs, description: p.description, icon: p.icon, color: p.color, sortOrder: p.sortOrder },
    });
    for (const [ci, c] of p.categories.entries()) {
      const cat = await db.activityCategory.create({
        data: { pillarId: pillar.id, name: c.name, nameUr: c.nameUr, namePs: c.namePs, icon: c.icon, color: c.color, measurementFields: JSON.stringify(c.fields), sortOrder: ci },
      });
      catMap.set(c.name, cat);
    }
  }
  const cats = Array.from(catMap.values());
  console.log("Pillars:", PILLARS.length, "Categories:", cats.length);

  // ---------- Users ----------
  const pwAdmin = await bcrypt.hash("Admin@123", 10);
  const pwCoord = await bcrypt.hash("Coord@123", 10);
  const pwVol = await bcrypt.hash("Vol@123", 10);

  async function mkUser(o: {
    fullName: string; email?: string; phone?: string; pw: string; role: string; status?: string;
    where?: { district?: string; tehsil?: string; uc?: string; village?: string };
    assigned?: { district?: string; tehsil?: string; uc?: string };
    category?: string; skills?: string; canVerify?: boolean; code?: string;
  }) {
    const wd = o.where?.district ? dMap.get(o.where.district) : null;
    const wt = o.where?.tehsil ? tMap.get(`${o.where.district}/${o.where.tehsil}`) : null;
    const wu = o.where?.uc ? uMap.get(`${o.where.district}/${o.where.tehsil}/${o.where.uc}`) : null;
    const ad = o.assigned?.district ? dMap.get(o.assigned.district) : null;
    const at = o.assigned?.tehsil ? tMap.get(`${o.assigned.district}/${o.assigned.tehsil}`) : null;
    const au = o.assigned?.uc ? uMap.get(`${o.assigned.district}/${o.assigned.tehsil}/${o.assigned.uc}`) : null;
    return db.user.create({
      data: {
        fullName: o.fullName, email: o.email ?? null, phone: o.phone ?? null, passwordHash: o.pw,
        role: o.role, status: o.status ?? "ACTIVE", volunteerCode: o.code ?? null,
        districtId: wd?.id ?? null, tehsilId: wt?.id ?? null, unionCouncilId: wu?.id ?? null,
        village: o.where?.village ?? null, category: o.category ?? null, skills: o.skills ?? null,
        assignedDistrictId: ad?.id ?? null, assignedTehsilId: at?.id ?? null, assignedUcId: au?.id ?? null,
        canVerify: o.canVerify ?? false,
      },
    });
  }

  const superAdmin = await mkUser({ fullName: "Platform Super Admin", email: "superadmin@gcm.org.pk", phone: "+92000000001", pw: pwAdmin, role: "SUPER_ADMIN", code: "GCM-SUP-0001" });
  const dAdminSwat = await mkUser({ fullName: "District Administrator — Swat", email: "swat.admin@gcm.org.pk", pw: pwAdmin, role: "DISTRICT_ADMIN", assigned: { district: "Swat" }, code: "GCM-DIS-0001" });
  const dAdminLD = await mkUser({ fullName: "District Administrator — Lower Dir", email: "lowerdir.admin@gcm.org.pk", pw: pwAdmin, role: "DISTRICT_ADMIN", assigned: { district: "Lower Dir" }, code: "GCM-DIS-0002" });

  const coordSwat = await mkUser({
    fullName: "Zubair Ahmad (Coordinator)", email: "coordinator@gcm.org.pk", pw: pwCoord, role: "COORDINATOR", canVerify: true,
    where: { district: "Swat", tehsil: "Mingora", uc: "UC Mingora City" },
    assigned: { district: "Swat", tehsil: "Mingora" }, code: "GCM-COR-0001",
  });
  const coordLD = await mkUser({
    fullName: "Farhan Zeb (Coordinator)", email: "dir.coordinator@gcm.org.pk", pw: pwCoord, role: "COORDINATOR", canVerify: true,
    where: { district: "Lower Dir", tehsil: "Timergara", uc: "UC Timergara Urban" },
    assigned: { district: "Lower Dir", tehsil: "Timergara" }, code: "GCM-COR-0002",
  });
  const coordBN = await mkUser({
    fullName: "Sana Gul (Coordinator)", email: "buner.coordinator@gcm.org.pk", pw: pwCoord, role: "COORDINATOR", canVerify: true,
    where: { district: "Buner", tehsil: "Daggar", uc: "UC Daggar" },
    assigned: { district: "Buner", tehsil: "Daggar" }, code: "GCM-COR-0003",
  });

  const VOL_SEED: { name: string; email?: string; d: string; t: string; u: string; v: string; cat: string; skills: string; pw?: string }[] = [
    { name: "Ahmed Khan", email: "volunteer@gcm.org.pk", d: "Swat", t: "Mingora", u: "UC Mingora City", v: "Mingora Bazaar", cat: "Community Volunteer", skills: "Plantation, waste segregation", pw: pwVol },
    { name: "Bilal Shah", d: "Swat", t: "Mingora", u: "UC Roringar", v: "Qambar", cat: "Student Volunteer", skills: "Awareness campaigns" },
    { name: "Mehwish Noor", d: "Swat", t: "Saidu Sharif", u: "UC Saidu Sharif", v: "Saidu Sharif", cat: "Teacher", skills: "School activities, recycling" },
    { name: "Ihsan Ullah", d: "Swat", t: "Kabal", u: "UC Kabal", v: "Kabal", cat: "Community Worker", skills: "Cleanliness drives" },
    { name: "Gulalai Afridi", d: "Swat", t: "Matta", u: "UC Matta", v: "Matta", cat: "Social Worker", skills: "Community mobilization" },
    { name: "Rashid Ali", d: "Lower Dir", t: "Timergara", u: "UC Timergara Urban", v: "Timergara Bazaar", cat: "Environmental Activist", skills: "Waste management" },
    { name: "Kamran Bacha", d: "Lower Dir", t: "Chakdara", u: "UC Chakdara", v: "Chakdara", cat: "Student Volunteer", skills: "Plantation" },
    { name: "Hina Sultana", d: "Lower Dir", t: "Balambat", u: "UC Balambat", v: "Balambat", cat: "Community Volunteer", skills: "Composting" },
    { name: "Wisal Khan", d: "Upper Dir", t: "Dir", u: "UC Dir Proper", v: "Dir Bazaar", cat: "Community Worker", skills: "Forest conservation" },
    { name: "Laiqa Bano", d: "Buner", t: "Daggar", u: "UC Daggar", v: "Daggar", cat: "Teacher", skills: "School green clubs" },
    { name: "Adnan Yousaf", d: "Buner", t: "Totalai", u: "UC Totalai", v: "Totalai", cat: "Organization Representative", skills: "Recycling drives" },
    { name: "Shakeel Ahmad", d: "Shangla", t: "Alpuri", u: "UC Alpuri", v: "Alpuri", cat: "Community Volunteer", skills: "Tree maintenance" },
    { name: "Nadia Bibi", d: "Malakand", t: "Batkhela", u: "UC Batkhela", v: "Batkhela Bazaar", cat: "Social Worker", skills: "Awareness, cleanliness" },
    { name: " Junaid Iqbal", d: "Malakand", t: "Dargai", u: "UC Dargai", v: "Dargai", cat: "Student Volunteer", skills: "Plantation, recycling" },
  ];

  const volunteers: any[] = [];
  for (const [i, v] of VOL_SEED.entries()) {
    const u = await mkUser({
      fullName: v.name.trim(), email: v.email, phone: `+9200000${String(10 + i).padStart(4, "0")}`,
      pw: v.pw ?? pwVol, role: "VOLUNTEER", where: { district: v.d, tehsil: v.t, uc: v.u, village: v.v },
      category: v.cat, skills: v.skills, code: `GCM-VOL-${String(i + 1).padStart(4, "0")}`,
    });
    volunteers.push(u);
  }
  const ahmed = volunteers[0];
  console.log("Users seeded:", volunteers.length + 6);

  // ---------- Campaigns ----------
  const now = new Date();
  const mkCamp = async (o: { title: string; desc: string; obj: string; catName: string; start: Date; end: Date; loc: string; target: number; coord: any; status: string }) => {
    return db.campaign.create({
      data: {
        title: o.title, description: o.desc, objectives: o.obj,
        categoryId: catMap.get(o.catName)?.id, pillarId: catMap.get(o.catName)?.pillarId,
        startDate: o.start, endDate: o.end, location: o.loc, targetParticipants: o.target,
        coordinatorId: o.coord?.id ?? null, status: o.status,
      },
    });
  };
  const camp1 = await mkCamp({
    title: "Monsoon Plantation Drive 2025", catName: "Tree Plantation",
    desc: "Division-wide plantation campaign to plant 50,000 native saplings during the monsoon season with schools, communities and government departments. (Demo campaign)",
    obj: "Plant 50,000 trees; achieve 80% first-season survival; engage 200 schools.",
    start: new Date(now.getFullYear(), 6, 15), end: new Date(now.getFullYear(), 8, 30),
    loc: "All districts, Malakand Division", target: 5000, coord: coordSwat, status: "ACTIVE",
  });
  const camp2 = await mkCamp({
    title: "Swat River Cleanliness Week", catName: "Community Cleanliness",
    desc: "A focused week of cleanliness activities along public banks and tourist points of the Swat river corridor. (Demo campaign)",
    obj: "Clean 20 public points; remove 8 tons of litter; engage 1,000 volunteers.",
    start: new Date(now.getFullYear(), 3, 7), end: new Date(now.getFullYear(), 3, 14),
    loc: "Mingora to Kalam corridor, Swat", target: 1000, coord: coordSwat, status: "COMPLETED",
  });
  const camp3 = await mkCamp({
    title: "School Green Campaign", catName: "School Environmental Activities",
    desc: "Green clubs in government schools: waste segregation corners, kitchen composting and courtyard plantations. (Demo campaign)",
    obj: "Form 100 school green clubs; install segregation corners in 60 schools.",
    start: new Date(now.getFullYear(), 0, 20), end: new Date(now.getFullYear() + 1, 0, 20),
    loc: "Government schools across the Division", target: 3000, coord: coordLD, status: "ACTIVE",
  });
  const camp4 = await mkCamp({
    title: "Plastic-Free Batkhela Market Campaign", catName: "Awareness Campaigns",
    desc: "Market engagement campaign to reduce single-use plastic bags and promote cloth alternatives among shopkeepers. (Demo campaign)",
    obj: "Register 500 shops as plastic-light; distribute 10,000 cloth bags.",
    start: new Date(now.getFullYear(), 9, 1), end: new Date(now.getFullYear(), 11, 31),
    loc: "Batkhela Main Bazaar, Malakand", target: 800, coord: coordBN, status: "PLANNED",
  });

  for (const v of volunteers.slice(0, 8)) {
    await db.campaignRegistration.create({ data: { campaignId: pick([camp1.id, camp3.id, camp2.id]), userId: v.id } });
  }
  await db.campaignRegistration.create({ data: { campaignId: camp1.id, userId: ahmed.id } });
  console.log("Campaigns seeded: 4");

  // ---------- Activities ----------
  const cleanGreenPillarId = (await db.pillar.findUnique({ where: { key: "CLEAN_GREEN" } }))!.id;
  const CATS_P1 = cats.filter((c) => c.pillarId === cleanGreenPillarId);
  let codeN = 0;
  const nextCode = () => `GCM-${now.getFullYear()}-${String(++codeN).padStart(5, "0")}`;

  const catKeyFor = (name: string): string => {
    if (name.includes("Cleanliness")) return "cleanliness";
    if (["Waste Collection", "Waste Segregation", "Recycling", "Composting"].includes(name)) return "waste";
    if (["Tree Plantation", "Tree Maintenance", "Public-Space Beautification", "Park & Green-Space Development"].includes(name)) return "plantation";
    return "awareness";
  };

  const impactFor = (catName: string) => {
    const key = catKeyFor(catName);
    if (key === "cleanliness") return { wasteCollectedKg: rf(40, 900), locationsCleaned: ri(1, 6), areaCleanedSqm: rf(100, 2500, 0), volunteerHours: rf(6, 90) };
    if (key === "waste") return { wasteCollectedKg: rf(30, 600), wasteRecycledKg: rf(10, 300), volunteerHours: rf(4, 60) };
    if (key === "plantation") return { treesPlanted: ri(20, 500), treesSurviving: ri(15, 450), volunteerHours: rf(5, 70) };
    return { awarenessSessions: ri(1, 5), volunteerHours: rf(3, 40) };
  };

  const ORGANIZERS = ["Community Green Club", "Local Youth Organization", "School Environment Club", "Village Development Committee", "Individual Volunteer Initiative"];
  const descriptions = [
    "Volunteers gathered early morning and carried out a structured cleanup of public spaces, collecting segregated waste and transporting it to the designated disposal point. Community members were briefed on keeping collection points clean.",
    "A plantation activity was conducted with local school students. Native saplings were planted with protective fencing and watering responsibility assigned to student green club members for the coming months.",
    "An awareness session was arranged at the community level covering waste segregation at source, safe disposal practices and the importance of maintaining green cover. Pamphlets were distributed among households.",
    "Youth volunteers installed segregation bins at the main bazaar and monitored waste disposal for the day. Shopkeepers were engaged on plastic reduction and recyclables were handed over to the local recycler.",
    "Follow-up visit to the previous plantation site; survival counts recorded, damaged saplings replaced and fencing repaired with community support.",
  ];

  const reviewerByDistrict = new Map<string, any>([
    ["Swat", coordSwat], ["Lower Dir", coordLD], ["Buner", coordBN],
  ]);

  const TOTAL = 78;
  let created = 0;
  for (let i = 0; i < TOTAL; i++) {
    const vol = pick(volunteers);
    const cat = pick(CATS_P1);
    const catName = cat.name;
    const geoU = uMap.get(`${VOL_SEED[volunteers.indexOf(vol)].d}/${VOL_SEED[volunteers.indexOf(vol)].t}/${VOL_SEED[volunteers.indexOf(vol)].u}`) ?? pick(Array.from(uMap.values()));
    const geoT = tMap.get(`${VOL_SEED[volunteers.indexOf(vol)].d}/${VOL_SEED[volunteers.indexOf(vol)].t}`) ?? geoU.tehsilId;
    const geoD = dMap.get(VOL_SEED[volunteers.indexOf(vol)].d) ?? (await db.district.findUnique({ where: { id: (geoU as any).tehsilId ? undefined : undefined } }) ?? null);
    const tehsil = await db.tehsil.findUnique({ where: { id: typeof geoT === "string" ? geoT : (geoU as any).tehsilId } });
    const district = await db.district.findUnique({ where: { id: tehsil!.districtId } });
    const village = pick(VOL_SEED[volunteers.indexOf(vol)].v ? [VOL_SEED[volunteers.indexOf(vol)].v] : ["Main Bazaar"]);

    const daysAgo = ri(3, 280);
    const date = new Date(now.getTime() - daysAgo * 86400000);
    const title = pick(TITLES[catKeyFor(catName)]);
    const impact = impactFor(catName);
    const districtCenter = district!;
    const lat = (districtCenter.lat ?? 34.6) + rf(-0.2, 0.2, 4);
    const lng = (districtCenter.lng ?? 72.2) + rf(-0.2, 0.2, 4);

    // status distribution: ~72% verified, 8% submitted, 6% under review, 7% rejected, 7% correction
    const r = rand();
    let status = "VERIFIED";
    if (r > 0.72 && r <= 0.80) status = "SUBMITTED";
    else if (r > 0.80 && r <= 0.86) status = "UNDER_REVIEW";
    else if (r > 0.86 && r <= 0.93) status = "REJECTED";
    else if (r > 0.93) status = "CORRECTION";

    const reviewer = reviewerByDistrict.get(district!.name) ?? coordSwat;
    const isVerified = status === "VERIFIED";
    const withCampaign = rand() > 0.7 ? pick([camp1.id, camp2.id, camp3.id]) : null;

    const startH = ri(7, 15);
    const startTime = `${String(startH).padStart(2, "0")}:${pick(["00", "15", "30", "45"])}`;
    const endTime = `${String(Math.min(startH + ri(1, 4), 21)).padStart(2, "0")}:${pick(["00", "30"])}`;

    const activity = await db.activity.create({
      data: {
        code: nextCode(), title, categoryId: cat.id, description: pick(descriptions),
        userId: vol.id, date,
        startTime, endTime, durationHours: rf(1.5, 6, 1),
        districtId: district!.id, tehsilId: tehsil!.id, unionCouncilId: geoU.id,
        village, locationDetails: pick(["Near main bazaar", "Along the water channel", "School courtyard", "Village square", "Roadside public land", "Community park"]),
        lat, lng,
        participants: ri(4, 60), organizer: pick(ORGANIZERS),
        status,
        ...impact,
        campaignId: withCampaign,
        isPublic: true,
        verifiedAt: isVerified ? new Date(date.getTime() + ri(1, 5) * 86400000) : null,
        verifiedById: isVerified ? reviewer.id : null,
        reviewNotes: isVerified ? "Photographs and location check completed. Record approved." : null,
        rejectionReason: status === "REJECTED" ? pick([
          "Photographs do not clearly show the described activity. Please resubmit with clearer before/after photos.",
          "Impact figures appear inconsistent with participant count. Please correct the numbers.",
          "Location details are incomplete — please specify the exact public location.",
        ]) : null,
        correctionNote: status === "CORRECTION" ? "Please add the number of surviving saplings for the plantation site." : null,
        resubmissions: status === "CORRECTION" ? 0 : ri(0, 1),
      },
    });

    // verification trail
    await db.activityVerification.create({
      data: { activityId: activity.id, reviewerId: vol.id, action: "SUBMITTED", comment: "Activity submitted for review.", createdAt: date },
    });
    if (isVerified) {
      await db.activityVerification.create({
        data: { activityId: activity.id, reviewerId: reviewer.id, action: "APPROVED", comment: "Verified after review of photographs and measurements.", createdAt: activity.verifiedAt! },
      });
    } else if (status === "REJECTED") {
      await db.activityVerification.create({
        data: { activityId: activity.id, reviewerId: reviewer.id, action: "REJECTED", comment: activity.rejectionReason, createdAt: new Date(date.getTime() + 86400000) },
      });
    } else if (status === "CORRECTION") {
      await db.activityVerification.create({
        data: { activityId: activity.id, reviewerId: reviewer.id, action: "REQUEST_CORRECTION", comment: activity.correctionNote, createdAt: new Date(date.getTime() + 86400000) },
      });
    }

    // demo illustration photos
    for (const ph of photosFor(catKeyFor(catName), title, village)) {
      await db.activityPhoto.create({ data: { activityId: activity.id, type: ph.type, mime: ph.mime, size: ph.size, data: ph.data, caption: ph.caption } });
    }
    created++;
  }
  console.log("Activities seeded:", created);

  // ---------- Notifications ----------
  const notifs = [
    { u: ahmed.id, type: "WELCOME", title: "Welcome to Clean & Green Malakand", body: "Your volunteer account is active. Start by submitting your first environmental activity.", link: "submit-activity" },
    { u: ahmed.id, type: "ACTIVITY_VERIFIED", title: "Activity verified", body: "One of your submitted activities has been verified and added to official statistics.", link: "my-activities" },
    { u: ahmed.id, type: "CAMPAIGN_ANNOUNCED", title: "New campaign: Monsoon Plantation Drive 2025", body: "Registrations are open. Join the drive and log your plantation activities under this campaign.", link: "campaigns" },
  ];
  for (const n of notifs) await db.notification.create({ data: { userId: n.u, type: n.type, title: n.title, body: n.body, link: n.link } });

  // ---------- Achievements ----------
  const ach = [
    { userId: ahmed.id, badge: "CLEANLINESS_HERO", note: "10+ verified cleanliness activities" },
    { userId: ahmed.id, badge: "PLANTATION_AMBASSADOR", note: "500+ trees planted in verified activities" },
    { userId: volunteers[1].id, badge: "GREEN_CHAMPION", note: "Most active volunteer of the season" },
    { userId: volunteers[2].id, badge: "COMMUNITY_LEADER", note: "Mobilized 100+ participants" },
    { userId: volunteers[5].id, badge: "RECYCLING_CHAMPION", note: "Highest recycled quantity in Lower Dir" },
    { userId: volunteers[3].id, badge: "ENVIRONMENTAL_GUARDIAN", note: "Sustained contributions across 6 months" },
  ];
  for (const a of ach) await db.achievement.create({ data: a });

  // ---------- Audit logs ----------
  await db.auditLog.createMany({
    data: [
      { actorId: superAdmin.id, actorName: superAdmin.fullName, action: "SYSTEM_INIT", entity: "Platform", details: "Platform initialized and demo data seeded (fictional records)." },
      { actorId: superAdmin.id, actorName: superAdmin.fullName, action: "USER_APPROVED", entity: "User", entityId: volunteers[0].id, details: `Approved volunteer ${volunteers[0].fullName}` },
      { actorId: coordSwat.id, actorName: coordSwat.fullName, action: "ACTIVITY_VERIFIED", entity: "Activity", details: "Verified a cleanliness drive activity (demo)." },
    ],
  });

  console.log("Seed complete.");
  console.log("Logins → superadmin@gcm.org.pk / Admin@123 | swat.admin@gcm.org.pk / Admin@123 | coordinator@gcm.org.pk / Coord@123 | volunteer@gcm.org.pk / Vol@123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
