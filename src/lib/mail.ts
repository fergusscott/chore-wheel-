import nodemailer from "nodemailer";

export type AssignmentEmailItem = {
  roomName: string;
  completeUrl: string;
};

let cachedTransporter: nodemailer.Transporter | undefined;

function getTransporter() {
  if (cachedTransporter) return cachedTransporter;

  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  if (!user || !pass) {
    throw new Error("GMAIL_USER and GMAIL_APP_PASSWORD environment variables must be set");
  }

  cachedTransporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
  });
  return cachedTransporter;
}

function renderTaskList(items: AssignmentEmailItem[]): string {
  return items
    .map(
      (item) => `
      <tr>
        <td style="padding: 12px 16px; border-bottom: 1px solid #e5e7eb; font-size: 15px; color: #111827;">
          ${escapeHtml(item.roomName)}
        </td>
        <td style="padding: 12px 16px; border-bottom: 1px solid #e5e7eb; text-align: right;">
          <a href="${item.completeUrl}" style="display: inline-block; background: #16a34a; color: #ffffff; text-decoration: none; padding: 8px 16px; border-radius: 6px; font-size: 14px; font-weight: 600;">
            Mark as done
          </a>
        </td>
      </tr>`,
    )
    .join("");
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function baseTemplate(heading: string, intro: string, items: AssignmentEmailItem[]): string {
  return `
  <div style="font-family: -apple-system, Segoe UI, Roboto, sans-serif; max-width: 480px; margin: 0 auto;">
    <h2 style="color: #111827;">${escapeHtml(heading)}</h2>
    <p style="color: #374151; font-size: 15px;">${escapeHtml(intro)}</p>
    <table style="width: 100%; border-collapse: collapse; margin-top: 16px;">
      ${renderTaskList(items)}
    </table>
  </div>`;
}

export async function sendWeeklyAssignmentsEmail(params: {
  to: string;
  name: string;
  weekKey: string;
  items: AssignmentEmailItem[];
}) {
  const html = baseTemplate(
    `Your chores for week ${params.weekKey}`,
    `Hi ${params.name}, here are your chores for this week. Click "Mark as done" on each once you've finished it.`,
    params.items,
  );

  await getTransporter().sendMail({
    from: process.env.GMAIL_USER,
    to: params.to,
    subject: `Chore Wheel: your tasks for week ${params.weekKey}`,
    html,
  });
}

export async function sendReminderEmail(params: {
  to: string;
  name: string;
  weekKey: string;
  items: AssignmentEmailItem[];
}) {
  const html = baseTemplate(
    `Reminder: chores still pending`,
    `Hi ${params.name}, this is a reminder that you still have unfinished chores for week ${params.weekKey}.`,
    params.items,
  );

  await getTransporter().sendMail({
    from: process.env.GMAIL_USER,
    to: params.to,
    subject: `Reminder: pending chores for week ${params.weekKey}`,
    html,
  });
}
