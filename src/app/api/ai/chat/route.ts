import { NextRequest } from "next/server";
import { getSettings, handle, ok, rateLimit, requireUser } from "@/lib/api";
import { getSessionUser } from "@/lib/auth";

interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

const FALLBACK_TOPICS: { match: RegExp; reply: string }[] = [
  { match: /submit|log|record|report/i, reply: "To submit an activity: go to the Submit Activity page, choose the category that best matches your work (cleanliness, plantation, waste, awareness…), fill in the details, attach before/during/after photographs, and press Submit. A coordinator will verify it, and verified activities count toward official statistics." },
  { match: /categor|which type|what kind/i, reply: "Common categories include: Community Cleanliness, Waste Collection, Waste Segregation, Recycling, Composting, Tree Plantation, Tree Maintenance, Public-Space Beautification, Park & Green-Space Development, Awareness Campaigns, and School Environmental Activities. If your work involves planting trees, choose Tree Plantation; if it involves collecting litter, choose Community Cleanliness or Waste Collection." },
  { match: /photo|image|upload|picture/i, reply: "Photographs are required as evidence. Upload a Before photo (site before work), During (activity in progress) and After (completed work) if possible. Images are compressed automatically in your browser. Only approved, verified photos are shown publicly." },
  { match: /verif|approve|status|pending/i, reply: "After submission your activity enters the verification queue. A local coordinator or administrator reviews the description, photos and measurements, then verifies it, requests corrections, or rejects it with a reason. You cannot verify your own submissions. Track statuses in My Activities." },
  { match: /waste|segregat|recycl|compost/i, reply: "Waste segregation means separating waste at source: keep wet/organic waste (food scraps, leaves) separate from dry recyclables (paper, plastic, metal, glass) and hazardous items. Organic waste can be composted into fertilizer. Clean and dry recyclables fetch better value at recycling points." },
  { match: /plant|tree|sapling|forest/i, reply: "For plantation: choose native species suited to the local climate, plant during the monsoon season when possible, dig pits about twice the root size, water immediately after planting and protect saplings with fencing. Record a follow-up activity to count surviving trees after a few months." },
  { match: /badge|achievement|leaderboard|rank|point/i, reply: "Badges like Green Champion, Cleanliness Hero and Plantation Ambassador are awarded automatically from your VERIFIED activities only — unverified or duplicate submissions never count. Leaderboards (if enabled) rank volunteers by verified contributions each month." },
  { match: /campaign|event|drive/i, reply: "Campaigns are time-bound initiatives like plantation drives or cleanliness weeks. Visit the Campaigns page to see active ones and press Join to register. When submitting an activity you can link it to a campaign you joined." },
  { match: /water|check dam|harvest|conserv/i, reply: "Water harvesting captures rainwater for recharge and storage: rooftop gutters into covered tanks, recharge pits in open ground, and small mountain check dams that slow runoff, reduce erosion and let water soak into the soil. Keep structures clear of silt before monsoon." },
  { match: /login|password|account|register|sign/i, reply: "Register from the Join as Volunteer page with your name, mobile or email, and your locality (district, tehsil, union council, village). Sign in with your email, mobile or volunteer ID (e.g. GCM-VOL-0001) and password. You can change your password anytime from Profile." },
];

function fallbackReply(message: string): string {
  const hit = FALLBACK_TOPICS.find((t) => t.match.test(message));
  if (hit) return hit.reply;
  return "I'm the Clean & Green Malakand assistant. I can help with: submitting activities, choosing the right category, photographing evidence, verification status, waste segregation, composting, plantation guidance, campaigns and achievements. Ask me about any of these. (Offline fallback mode — full AI assistance requires the AI service.)";
}

/** POST /api/ai/chat — platform assistant. AI via SDK with rule-based graceful fallback. */
export const POST = handle(async (req: NextRequest) => {
  rateLimit(req, "ai-chat", 12, 60_000);
  const user = await requireUser();
  const body = await req.json();
  const message = String(body.message || "").trim().slice(0, 1500);
  const history: ChatMessage[] = Array.isArray(body.history)
    ? body.history.slice(-6).map((m: any) => ({ role: m.role === "assistant" ? "assistant" : "user", content: String(m.content || "").slice(0, 1000) }))
    : [];
  if (!message) return ok({ reply: "Please type a question.", source: "fallback" });

  const settings = await getSettings();
  if (settings.aiEnabled === "false") {
    return ok({ reply: fallbackReply(message), source: "fallback" });
  }

  const session = await getSessionUser();
  const role = session?.role ?? "VOLUNTEER";

  const systemPrompt = `You are the official assistant of "Clean & Green Malakand", an environmental platform for Malakand Division, Khyber Pakhtunkhwa, Pakistan. Tagline: "Together for a Cleaner, Greener and Climate-Resilient Malakand."

Your job (advisory only — you NEVER verify activities or modify statistics):
- Explain how to use the platform: registration, dashboards, submitting activities with before/during/after photos, verification workflow (coordinator reviews, cannot self-verify), statuses (Draft, Submitted, Under Review, Verified, Rejected, Requires Correction).
- Recommend suitable activity categories for described work.
- Help draft clear, honest activity descriptions.
- Answer environmental questions: waste segregation, recycling, composting, tree plantation, cleanliness, water harvesting, check dams, forest conservation.
- Explain badges/leaderboards (verified activities only) and campaigns.
- The current user's role is: ${role}. Address them helpfully.

Rules: be concise (under 180 words), friendly and practical; use simple English suitable for community workers; use short lists where helpful; never invent platform data or statistics; if asked something unrelated to the platform or environment, answer briefly and steer back to environmental action.`;

  try {
    const { default: ZAI } = await import("z-ai-web-dev-sdk");
    const zai = await ZAI.create();
    const completion = await zai.chat.completions.create({
      messages: [
        { role: "system", content: systemPrompt } as any,
        ...history.map((m) => ({ role: m.role, content: m.content })) as any,
        { role: "user", content: message } as any,
      ],
      thinking: { type: "disabled" },
    });
    const reply = completion.choices[0]?.message?.content?.trim();
    if (!reply) throw new Error("empty");
    return ok({ reply, source: "ai" });
  } catch (e) {
    console.error("[ai-chat] falling back:", (e as Error).message);
    return ok({ reply: fallbackReply(message), source: "fallback" });
  }
});
