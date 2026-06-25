"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";

export async function updateSettings(formData: FormData) {
  const sendDay = Number(formData.get("sendDay"));
  const reminderIntervalDays = Number(formData.get("reminderIntervalDays"));
  const timeZone = String(formData.get("timeZone") ?? "").trim();

  if (
    !Number.isInteger(sendDay) ||
    sendDay < 0 ||
    sendDay > 6 ||
    !Number.isInteger(reminderIntervalDays) ||
    reminderIntervalDays < 1 ||
    !timeZone
  ) {
    redirect("/settings?error=invalid");
  }

  try {
    Intl.DateTimeFormat(undefined, { timeZone });
  } catch {
    redirect("/settings?error=timezone");
  }

  await prisma.settings.upsert({
    where: { id: "settings" },
    update: { sendDay, reminderIntervalDays, timeZone },
    create: { id: "settings", sendDay, reminderIntervalDays, timeZone },
  });

  revalidatePath("/settings");
  revalidatePath("/");
}
