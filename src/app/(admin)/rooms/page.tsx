import { prisma } from "@/lib/db";
import { addRoom, deleteRoom } from "./actions";

export const dynamic = "force-dynamic";

export default async function RoomsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const rooms = await prisma.room.findMany({ orderBy: { name: "asc" } });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Rooms</h1>
        <p className="mt-1 text-sm text-gray-500">
          The rooms / chores that exist. Group them into combinations and assign those to people on
          the Combinations page.
        </p>
      </div>

      {error && (
        <p className="rounded-md bg-red-50 px-4 py-2 text-sm text-red-700">Please enter a room name.</p>
      )}

      <form action={addRoom} className="flex items-end gap-3 rounded-md border border-gray-200 bg-white p-4">
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-700">Room / chore name</label>
          <input
            name="name"
            required
            className="rounded-md border border-gray-300 px-3 py-1.5 text-sm"
            placeholder="Kitchen"
          />
        </div>
        <button
          type="submit"
          className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
        >
          Add room
        </button>
      </form>

      <ul className="divide-y divide-gray-100 rounded-md border border-gray-200 bg-white">
        {rooms.map((room) => (
          <li key={room.id} className="flex items-center justify-between p-4">
            <span className="text-sm text-gray-800">{room.name}</span>
            <form action={deleteRoom}>
              <input type="hidden" name="id" value={room.id} />
              <button type="submit" className="text-sm text-red-600 hover:text-red-800">
                Remove
              </button>
            </form>
          </li>
        ))}
        {rooms.length === 0 && <li className="p-4 text-sm text-gray-500">No rooms yet. Add one above.</li>}
      </ul>
    </div>
  );
}
