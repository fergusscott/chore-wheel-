import { prisma } from "@/lib/db";
import { getSettings } from "@/lib/assignments";
import { weekKeyFor } from "@/lib/rotation";
import { runCreateWeekNow, runSendRemindersNow } from "./dashboard-actions";

export const dynamic = "force-dynamic";

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default async function DashboardPage() {
  const settings = await getSettings();
  const weekKey = weekKeyFor(new Date());

  const weekCycle = await prisma.weekCycle.findUnique({
    where: { weekKey },
    include: {
      assignments: {
        include: { room: true, person: true },
        orderBy: { room: { name: "asc" } },
      },
    },
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">This week — {weekKey}</h1>
        <p className="mt-1 text-sm text-gray-500">
          New assignments go out every {DAY_NAMES[settings.sendDay]}. Reminders for anything still
          pending go out every {settings.reminderIntervalDays} day(s).
        </p>
      </div>

      <div className="flex gap-3">
        <form action={runCreateWeekNow}>
          <button
            type="submit"
            className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
          >
            Create this week&apos;s assignments now
          </button>
        </form>
        <form action={runSendRemindersNow}>
          <button
            type="submit"
            className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
          >
            Send due reminders now
          </button>
        </form>
      </div>

      {!weekCycle && (
        <p className="rounded-md border border-dashed border-gray-300 p-4 text-sm text-gray-500">
          No assignments created yet for this week. They&apos;ll be created automatically on{" "}
          {DAY_NAMES[settings.sendDay]}, or use the button above to create them right now.
        </p>
      )}

      {weekCycle && weekCycle.assignments.length === 0 && (
        <p className="rounded-md border border-dashed border-gray-300 p-4 text-sm text-gray-500">
          This week&apos;s cycle was created, but no rooms have anyone in their rotation yet. Add
          people to a room&apos;s rotation on the Rooms page.
        </p>
      )}

      {weekCycle && weekCycle.assignments.length > 0 && (
        <table className="w-full overflow-hidden rounded-md border border-gray-200 bg-white text-sm">
          <thead className="bg-gray-50 text-left text-xs uppercase text-gray-500">
            <tr>
              <th className="px-4 py-2">Room</th>
              <th className="px-4 py-2">Assigned to</th>
              <th className="px-4 py-2">Status</th>
              <th className="px-4 py-2">Reminders sent</th>
            </tr>
          </thead>
          <tbody>
            {weekCycle.assignments.map((a) => (
              <tr key={a.id} className="border-t border-gray-100">
                <td className="px-4 py-2 text-gray-900">{a.room.name}</td>
                <td className="px-4 py-2 text-gray-700">{a.person.name}</td>
                <td className="px-4 py-2">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      a.status === "DONE" ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {a.status}
                  </span>
                </td>
                <td className="px-4 py-2 text-gray-500">{a.remindersSentCount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
