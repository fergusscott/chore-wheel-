"use server";

import { revalidatePath } from "next/cache";
import { createWeekCycleAndNotify, sendDueReminders } from "@/lib/assignments";

export async function runCreateWeekNow(): Promise<void> {
  await createWeekCycleAndNotify();
  revalidatePath("/");
}

export async function runSendRemindersNow(): Promise<void> {
  await sendDueReminders();
  revalidatePath("/");
}
