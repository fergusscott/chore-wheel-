import { randomBytes } from "crypto";
import { prisma } from "@/lib/db";
import { assigneeForWeek, weekKeyFor, weekStartFor } from "@/lib/rotation";
import { sendReminderEmail, sendWeeklyAssignmentsEmail, type AssignmentEmailItem } from "@/lib/mail";
import { getBaseUrl } from "@/lib/url";

function generateToken(): string {
  return randomBytes(32).toString("base64url");
}

function completeUrlFor(token: string): string {
  return `${getBaseUrl()}/api/complete/${token}`;
}

/**
 * Creates this week's Assignment rows (idempotent per ISO week, guarded by the
 * unique WeekCycle.weekKey) and emails each person their full task list.
 * No-ops if this week's cycle already exists.
 */
export async function createWeekCycleAndNotify(now: Date = new Date()): Promise<{
  created: boolean;
  weekKey: string;
  assignmentCount: number;
}> {
  const weekKey = weekKeyFor(now);

  const existing = await prisma.weekCycle.findUnique({ where: { weekKey } });
  if (existing) {
    return { created: false, weekKey, assignmentCount: 0 };
  }

  const rooms = await prisma.room.findMany({
    include: {
      rotation: {
        orderBy: { position: "asc" },
        include: { person: true },
      },
    },
  });

  const weekCycle = await prisma.weekCycle.create({
    data: { weekKey, startDate: weekStartFor(now) },
  });

  const assignments: { roomName: string; personId: string; personName: string; personEmail: string; token: string }[] = [];

  for (const room of rooms) {
    const order = room.rotation.map((entry) => entry.person);
    const assignee = assigneeForWeek(order, now);
    if (!assignee) continue; // room has no one in its rotation yet

    const token = generateToken();
    await prisma.assignment.create({
      data: {
        weekCycleId: weekCycle.id,
        roomId: room.id,
        personId: assignee.id,
        token,
      },
    });

    assignments.push({
      roomName: room.name,
      personId: assignee.id,
      personName: assignee.name,
      personEmail: assignee.email,
      token,
    });
  }

  const byPerson = new Map<string, { name: string; email: string; items: AssignmentEmailItem[] }>();
  for (const a of assignments) {
    const entry = byPerson.get(a.personId) ?? { name: a.personName, email: a.personEmail, items: [] };
    entry.items.push({ roomName: a.roomName, completeUrl: completeUrlFor(a.token) });
    byPerson.set(a.personId, entry);
  }

  for (const { name, email, items } of byPerson.values()) {
    await sendWeeklyAssignmentsEmail({ to: email, name, weekKey, items });
  }

  return { created: true, weekKey, assignmentCount: assignments.length };
}

/**
 * Sends reminder emails for pending assignments in the current ISO week whose
 * last reminder (or creation) is older than Settings.reminderIntervalDays.
 * Reminders only ever cover the current week's cycle; once that week ends
 * and a new cycle is created, old pending assignments stop being nagged about.
 */
export async function sendDueReminders(now: Date = new Date()): Promise<{ remindersSent: number }> {
  const settings = await getSettings();
  const weekKey = weekKeyFor(now);

  const weekCycle = await prisma.weekCycle.findUnique({ where: { weekKey } });
  if (!weekCycle) return { remindersSent: 0 };

  const pending = await prisma.assignment.findMany({
    where: { weekCycleId: weekCycle.id, status: "PENDING" },
    include: { room: true, person: true },
  });

  const dueCutoffMs = settings.reminderIntervalDays * 24 * 60 * 60 * 1000;
  const byPerson = new Map<
    string,
    { name: string; email: string; items: AssignmentEmailItem[]; idsToStamp: string[]; anyDue: boolean }
  >();

  for (const a of pending) {
    const lastSent = a.lastReminderSentAt ?? a.createdAt;
    const isDue = now.getTime() - lastSent.getTime() >= dueCutoffMs;

    const entry = byPerson.get(a.personId) ?? {
      name: a.person.name,
      email: a.person.email,
      items: [],
      idsToStamp: [],
      anyDue: false,
    };
    entry.items.push({ roomName: a.room.name, completeUrl: completeUrlFor(a.token) });
    entry.idsToStamp.push(a.id);
    entry.anyDue = entry.anyDue || isDue;
    byPerson.set(a.personId, entry);
  }

  let remindersSent = 0;
  for (const { name, email, items, idsToStamp, anyDue } of byPerson.values()) {
    if (!anyDue || items.length === 0) continue;

    await sendReminderEmail({ to: email, name, weekKey, items });
    await prisma.assignment.updateMany({
      where: { id: { in: idsToStamp } },
      data: { lastReminderSentAt: now, remindersSentCount: { increment: 1 } },
    });
    remindersSent += 1;
  }

  return { remindersSent };
}

export async function getSettings() {
  const settings = await prisma.settings.findUnique({ where: { id: "settings" } });
  if (settings) return settings;
  return prisma.settings.create({ data: { id: "settings" } });
}
