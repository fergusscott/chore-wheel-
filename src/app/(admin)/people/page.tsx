import { prisma } from "@/lib/db";
import { addPerson, deletePerson, updatePerson } from "./actions";

export const dynamic = "force-dynamic";

const ERROR_MESSAGES: Record<string, string> = {
  invalid: "Please enter a name and a valid email address.",
  duplicate: "That email address is already in use by another person.",
};

export default async function PeoplePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const people = await prisma.person.findMany({ orderBy: { name: "asc" } });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">People</h1>
        <p className="mt-1 text-sm text-gray-500">
          Everyone who can be assigned chores. Add them here, then set their rotation order on the
          Rooms page.
        </p>
      </div>

      {error && ERROR_MESSAGES[error] && (
        <p className="rounded-md bg-red-50 px-4 py-2 text-sm text-red-700">{ERROR_MESSAGES[error]}</p>
      )}

      <form action={addPerson} className="flex flex-wrap items-end gap-3 rounded-md border border-gray-200 bg-white p-4">
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-700">Name</label>
          <input
            name="name"
            required
            className="rounded-md border border-gray-300 px-3 py-1.5 text-sm"
            placeholder="Jamie"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-700">Email</label>
          <input
            name="email"
            type="email"
            required
            className="rounded-md border border-gray-300 px-3 py-1.5 text-sm"
            placeholder="jamie@example.com"
          />
        </div>
        <button
          type="submit"
          className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
        >
          Add person
        </button>
      </form>

      <ul className="divide-y divide-gray-100 rounded-md border border-gray-200 bg-white">
        {people.map((person) => (
          <li key={person.id} className="flex flex-wrap items-end gap-3 p-4">
            <form action={updatePerson} className="flex flex-wrap items-end gap-3">
              <input type="hidden" name="id" value={person.id} />
              <input
                name="name"
                defaultValue={person.name}
                className="rounded-md border border-gray-300 px-3 py-1.5 text-sm"
              />
              <input
                name="email"
                type="email"
                defaultValue={person.email}
                className="rounded-md border border-gray-300 px-3 py-1.5 text-sm"
              />
              <button
                type="submit"
                className="rounded-md border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100"
              >
                Save
              </button>
            </form>
            <form action={deletePerson}>
              <input type="hidden" name="id" value={person.id} />
              <button type="submit" className="text-sm text-red-600 hover:text-red-800">
                Remove
              </button>
            </form>
          </li>
        ))}
        {people.length === 0 && <li className="p-4 text-sm text-gray-500">No people added yet.</li>}
      </ul>
    </div>
  );
}
