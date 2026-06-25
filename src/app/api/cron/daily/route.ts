import { NextRequest, NextResponse } from "next/server";
import { createWeekCycleAndNotify, getSettings, sendDueReminders } from "@/lib/assignments";
import { dayOfWeekInTimeZone } from "@/lib/rotation";

export const dynamic = "force-dynamic";

function isAuthorized(req: NextRequest): boolean {
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret) return false;
  const header = req.headers.get("authorization");
  return header === `Bearer ${cronSecret}`;
}

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();
  const settings = await getSettings();
  const today = dayOfWeekInTimeZone(now, settings.timeZone);

  let assignmentResult: Awaited<ReturnType<typeof createWeekCycleAndNotify>> | null = null;
  if (today === settings.sendDay) {
    assignmentResult = await createWeekCycleAndNotify(now);
  }

  const reminderResult = await sendDueReminders(now);

  return NextResponse.json({
    ranAt: now.toISOString(),
    isSendDay: today === settings.sendDay,
    assignmentResult,
    reminderResult,
  });
}
