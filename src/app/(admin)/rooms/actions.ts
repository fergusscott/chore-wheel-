"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";

export async function addRoom(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  if (!name) redirect("/rooms?error=invalid");

  await prisma.room.create({ data: { name } });
  revalidatePath("/rooms");
  revalidatePath("/combinations");
  revalidatePath("/");
}

export async function deleteRoom(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  await prisma.room.delete({ where: { id } });
  revalidatePath("/rooms");
  revalidatePath("/combinations");
  revalidatePath("/");
}
