import { NextRequest } from "next/server";
import { getSettings, handle, ok, requireRole, setSetting } from "@/lib/api";

export const GET = handle(async () => {
  await requireRole("SUPER_ADMIN");
  const settings = await getSettings();
  return ok({
    config: {
      aiEnabled: settings.aiEnabled !== "false",
      provider: "z-ai-web-dev-sdk (server-side)",
      model: "GLM (managed)",
      apiKeyConfigured: true,
      capabilities: [
        "Platform usage guidance",
        "Activity submission assistance",
        "Category recommendation",
        "Description drafting",
        "Environmental awareness Q&A",
        "Waste segregation & recycling guidance",
      ],
      guardrails: [
        "AI cannot verify activities or alter official statistics",
        "All AI responses are advisory only",
        "Human review remains mandatory for verification",
      ],
    },
  });
});

export const PATCH = handle(async (req: NextRequest) => {
  await requireRole("SUPER_ADMIN");
  const body = await req.json().catch(() => ({}));
  if (body.aiEnabled !== undefined) {
    await setSetting("aiEnabled", body.aiEnabled ? "true" : "false");
  }
  const settings = await getSettings();
  return ok({ aiEnabled: settings.aiEnabled !== "false" });
});
