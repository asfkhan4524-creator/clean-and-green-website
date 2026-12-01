import { NextRequest } from "next/server";
import { assertSameOrigin, getIp, getSettings, handle, logAudit, ok, requireRole, setSetting } from "@/lib/api";

export const GET = handle(async () => {
  const settings = await getSettings();
  return ok({ settings });
});

export const PATCH = handle(async (req: NextRequest) => {
  assertSameOrigin(req);
  const user = await requireRole("SUPER_ADMIN");
  const body = await req.json();
  const updates: string[] = [];
  for (const [k, v] of Object.entries(body)) {
    if (typeof v !== "string") continue;
    await setSetting(k, v.slice(0, 4000));
    updates.push(k);
  }
  await logAudit({ actor: user, action: "SETTINGS_UPDATED", entity: "PlatformSetting", details: updates.join(", "), ip: getIp(req) });
  const settings = await getSettings();
  return ok({ settings });
});
