import { getSettings } from "@/lib/assignments";
import { updateSettings } from "./actions";

export const dynamic = "force-dynamic";

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const ERROR_MESSAGES: Record<string, string> = {
  invalid: "Please fill in all fields with valid values.",
  timezone: "That doesn't look like a valid IANA timezone (e.g. America/New_York).",
};

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const settings = await getSettings();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Settings</h1>
        <p className="mt-1 text-sm text-gray-500">
          Controls when weekly assignment emails go out and how often reminders repeat.
        </p>
      </div>

      {error && ERROR_MESSAGES[error] && (
        <p className="rounded-md bg-red-50 px-4 py-2 text-sm text-red-700">{ERROR_MESSAGES[error]}</p>
      )}

      <form action={updateSettings} className="max-w-sm space-y-4 rounded-md border border-gray-200 bg-white p-4">
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-700">Send new assignments on</label>
          <select
            name="sendDay"
            defaultValue={settings.sendDay}
            className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm"
          >
            {DAY_NAMES.map((day, index) => (
              <option key={day} value={index}>
                {day}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-gray-700">
            Remind again every (days) if still pending
          </label>
          <input
            name="reminderIntervalDays"
            type="number"
            min={1}
            defaultValue={settings.reminderIntervalDays}
            className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-gray-700">Timezone (IANA name)</label>
          <input
            name="timeZone"
            defaultValue={settings.timeZone}
            placeholder="America/New_York"
            className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm"
          />
        </div>

        <button
          type="submit"
          className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
        >
          Save settings
        </button>
      </form>
    </div>
  );
}
