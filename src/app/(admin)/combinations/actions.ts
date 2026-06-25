"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";

function revalidateAll() {
  revalidatePath("/combinations");
  revalidatePath("/");
}

async function resequence(personId: string) {
  const combos = await prisma.combination.findMany({
    where: { personId },
    orderBy: { position: "asc" },
  });
  await prisma.$transaction(
    combos.map((combo, index) =>
      prisma.combination.update({ where: { id: combo.id }, data: { position: index } }),
    ),
  );
}

export async function addCombination(formData: FormData) {
  const personId = String(formData.get("personId") ?? "");
  if (!personId) return;

  const count = await prisma.combination.count({ where: { personId } });
  await prisma.combination.create({ data: { personId, position: count } });
  revalidateAll();
}

export async function deleteCombination(formData: FormData) {
  const combinationId = String(formData.get("combinationId") ?? "");
  const personId = String(formData.get("personId") ?? "");
  if (!combinationId || !personId) return;

  await prisma.combination.delete({ where: { id: combinationId } });
  await resequence(personId);
  revalidateAll();
}

export async function moveCombination(formData: FormData) {
  const combinationId = String(formData.get("combinationId") ?? "");
  const personId = String(formData.get("personId") ?? "");
  const direction = String(formData.get("direction") ?? "");
  if (!combinationId || !personId) return;

  const combos = await prisma.combination.findMany({
    where: { personId },
    orderBy: { position: "asc" },
  });
  const index = combos.findIndex((c) => c.id === combinationId);
  if (index === -1) return;

  const swapWith = direction === "up" ? index - 1 : index + 1;
  if (swapWith < 0 || swapWith >= combos.length) return;

  [combos[index], combos[swapWith]] = [combos[swapWith], combos[index]];
  await prisma.$transaction(
    combos.map((combo, idx) =>
      prisma.combination.update({ where: { id: combo.id }, data: { position: idx } }),
    ),
  );
  revalidateAll();
}

export async function addRoomToCombination(formData: FormData) {
  const combinationId = String(formData.get("combinationId") ?? "");
  const roomId = String(formData.get("roomId") ?? "");
  if (!combinationId || !roomId) return;

  const existing = await prisma.combinationRoom.findFirst({ where: { combinationId, roomId } });
  if (existing) {
    revalidateAll();
    return;
  }

  await prisma.combinationRoom.create({ data: { combinationId, roomId } });
  revalidateAll();
}

export async function removeRoomFromCombination(formData: FormData) {
  const combinationRoomId = String(formData.get("combinationRoomId") ?? "");
  if (!combinationRoomId) return;

  await prisma.combinationRoom.delete({ where: { id: combinationRoomId } });
  revalidateAll();
}
