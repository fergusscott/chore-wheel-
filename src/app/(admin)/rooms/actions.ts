"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";

async function resequence(roomId: string) {
  const entries = await prisma.roomRotationEntry.findMany({
    where: { roomId },
    orderBy: { position: "asc" },
  });
  await prisma.$transaction(
    entries.map((entry, index) =>
      prisma.roomRotationEntry.update({ where: { id: entry.id }, data: { position: index } }),
    ),
  );
}

export async function addRoom(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  if (!name) redirect("/rooms?error=invalid");

  await prisma.room.create({ data: { name } });
  revalidatePath("/rooms");
  revalidatePath("/");
}

export async function deleteRoom(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  await prisma.room.delete({ where: { id } });
  revalidatePath("/rooms");
  revalidatePath("/");
}

export async function addToRotation(formData: FormData) {
  const roomId = String(formData.get("roomId") ?? "");
  const personId = String(formData.get("personId") ?? "");
  if (!roomId || !personId) return;

  const existing = await prisma.roomRotationEntry.findFirst({ where: { roomId, personId } });
  if (existing) {
    revalidatePath("/rooms");
    return;
  }

  const count = await prisma.roomRotationEntry.count({ where: { roomId } });
  await prisma.roomRotationEntry.create({ data: { roomId, personId, position: count } });
  revalidatePath("/rooms");
  revalidatePath("/");
}

export async function removeFromRotation(formData: FormData) {
  const entryId = String(formData.get("entryId") ?? "");
  const roomId = String(formData.get("roomId") ?? "");
  if (!entryId || !roomId) return;

  await prisma.roomRotationEntry.delete({ where: { id: entryId } });
  await resequence(roomId);
  revalidatePath("/rooms");
  revalidatePath("/");
}

export async function moveRotationEntry(formData: FormData) {
  const entryId = String(formData.get("entryId") ?? "");
  const roomId = String(formData.get("roomId") ?? "");
  const direction = String(formData.get("direction") ?? "");
  if (!entryId || !roomId) return;

  const entries = await prisma.roomRotationEntry.findMany({
    where: { roomId },
    orderBy: { position: "asc" },
  });
  const index = entries.findIndex((e) => e.id === entryId);
  if (index === -1) return;

  const swapWith = direction === "up" ? index - 1 : index + 1;
  if (swapWith < 0 || swapWith >= entries.length) return;

  [entries[index], entries[swapWith]] = [entries[swapWith], entries[index]];
  await prisma.$transaction(
    entries.map((entry, idx) =>
      prisma.roomRotationEntry.update({ where: { id: entry.id }, data: { position: idx } }),
    ),
  );
  revalidatePath("/rooms");
  revalidatePath("/");
}
