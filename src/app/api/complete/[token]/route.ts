import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

function htmlPage(title: string, message: string): string {
  return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>${title}</title>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
  </head>
  <body style="font-family: -apple-system, Segoe UI, Roboto, sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; background: #f9fafb;">
    <div style="text-align: center; padding: 32px; background: white; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
      <h1 style="color: #111827; font-size: 22px;">${title}</h1>
      <p style="color: #4b5563; font-size: 15px;">${message}</p>
    </div>
  </body>
</html>`;
}

export async function GET(_req: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;

  const assignment = await prisma.assignment.findUnique({
    where: { token },
    include: { room: true },
  });

  if (!assignment) {
    return new NextResponse(htmlPage("Link not found", "This link doesn't match any chore assignment."), {
      status: 404,
      headers: { "Content-Type": "text/html" },
    });
  }

  if (assignment.status === "DONE") {
    return new NextResponse(
      htmlPage("Already marked done", `"${assignment.room.name}" was already marked as done. Thanks!`),
      { headers: { "Content-Type": "text/html" } },
    );
  }

  await prisma.assignment.update({
    where: { id: assignment.id },
    data: { status: "DONE", completedAt: new Date() },
  });

  return new NextResponse(
    htmlPage("Marked as done!", `"${assignment.room.name}" is now marked complete. Thanks for taking care of it.`),
    { headers: { "Content-Type": "text/html" } },
  );
}
