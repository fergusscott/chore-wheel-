import { prisma } from "@/lib/db";
import { assigneeForWeek } from "@/lib/rotation";
import { addRoom, addToRotation, deleteRoom, moveRotationEntry, removeFromRotation } from "./actions";

export const dynamic = "force-dynamic";

export default async function RoomsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const [rooms, people] = await Promise.all([
    prisma.room.findMany({
      orderBy: { name: "asc" },
      include: { rotation: { orderBy: { position: "asc" }, include: { person: true } } },
    }),
    prisma.person.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Rooms</h1>
        <p className="mt-1 text-sm text-gray-500">
          Each room rotates through its own ordered list of people, one person per week. Reorder the
          list to set the pattern.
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

      <div className="space-y-6">
        {rooms.map((room) => {
          const inRotationIds = new Set(room.rotation.map((entry) => entry.personId));
          const available = people.filter((p) => !inRotationIds.has(p.id));
          const currentAssignee = assigneeForWeek(
            room.rotation.map((entry) => entry.person),
            new Date(),
          );

          return (
            <div key={room.id} className="rounded-md border border-gray-200 bg-white p-4">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold text-gray-900">{room.name}</h2>
                  {currentAssignee && (
                    <p className="text-xs text-gray-500">This week: {currentAssignee.name}</p>
                  )}
                </div>
                <form action={deleteRoom}>
                  <input type="hidden" name="id" value={room.id} />
                  <button type="submit" className="text-sm text-red-600 hover:text-red-800">
                    Remove room
                  </button>
                </form>
              </div>

              <ol className="mb-3 divide-y divide-gray-100 rounded-md border border-gray-100">
                {room.rotation.map((entry, index) => (
                  <li key={entry.id} className="flex items-center justify-between px-3 py-2 text-sm">
                    <span className="text-gray-800">
                      {index + 1}. {entry.person.name}
                    </span>
                    <div className="flex items-center gap-2">
                      <form action={moveRotationEntry}>
                        <input type="hidden" name="entryId" value={entry.id} />
                        <input type="hidden" name="roomId" value={room.id} />
                        <input type="hidden" name="direction" value="up" />
                        <button
                          type="submit"
                          disabled={index === 0}
                          className="rounded border border-gray-300 px-2 py-0.5 text-xs text-gray-600 hover:bg-gray-100 disabled:opacity-30"
                        >
                          ↑
                        </button>
                      </form>
                      <form action={moveRotationEntry}>
                        <input type="hidden" name="entryId" value={entry.id} />
                        <input type="hidden" name="roomId" value={room.id} />
                        <input type="hidden" name="direction" value="down" />
                        <button
                          type="submit"
                          disabled={index === room.rotation.length - 1}
                          className="rounded border border-gray-300 px-2 py-0.5 text-xs text-gray-600 hover:bg-gray-100 disabled:opacity-30"
                        >
                          ↓
                        </button>
                      </form>
                      <form action={removeFromRotation}>
                        <input type="hidden" name="entryId" value={entry.id} />
                        <input type="hidden" name="roomId" value={room.id} />
                        <button type="submit" className="text-xs text-red-600 hover:text-red-800">
                          Remove
                        </button>
                      </form>
                    </div>
                  </li>
                ))}
                {room.rotation.length === 0 && (
                  <li className="px-3 py-2 text-sm text-gray-400">No one in this room&apos;s rotation yet.</li>
                )}
              </ol>

              {available.length > 0 && (
                <form action={addToRotation} className="flex items-end gap-2">
                  <input type="hidden" name="roomId" value={room.id} />
                  <select name="personId" className="rounded-md border border-gray-300 px-2 py-1 text-sm">
                    {available.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    className="rounded-md border border-gray-300 px-3 py-1 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    Add to rotation
                  </button>
                </form>
              )}
            </div>
          );
        })}
        {rooms.length === 0 && (
          <p className="rounded-md border border-dashed border-gray-300 p-4 text-sm text-gray-500">
            No rooms yet. Add one above.
          </p>
        )}
      </div>
    </div>
  );
}
