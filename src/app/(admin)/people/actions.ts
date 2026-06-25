"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function addPerson(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();

  if (!name || !EMAIL_RE.test(email)) {
    redirect("/people?error=invalid");
  }

  try {
    await prisma.person.create({ data: { name, email } });
  } catch {
    redirect("/people?error=duplicate");
  }

  revalidatePath("/people");
  revalidatePath("/rooms");
}

export async function updatePerson(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();

  if (!id || !name || !EMAIL_RE.test(email)) {
    redirect("/people?error=invalid");
  }

  try {
    await prisma.person.update({ where: { id }, data: { name, email } });
  } catch {
    redirect("/people?error=duplicate");
  }

  revalidatePath("/people");
  revalidatePath("/rooms");
}

export async function deletePerson(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  await prisma.person.delete({ where: { id } });

  revalidatePath("/people");
  revalidatePath("/rooms");
}
