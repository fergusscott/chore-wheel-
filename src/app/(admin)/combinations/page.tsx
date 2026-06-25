import { prisma } from "@/lib/db";
import { assigneeForWeek } from "@/lib/rotation";
import {
  addCombination,
  addRoomToCombination,
  deleteCombination,
  moveCombination,
  removeRoomFromCombination,
} from "./actions";

export const dynamic = "force-dynamic";

export default async function CombinationsPage() {
  const [people, rooms] = await Promise.all([
    prisma.person.findMany({
      orderBy: { name: "asc" },
      include: {
        combinations: {
          orderBy: { position: "asc" },
          include: { rooms: { include: { room: true } } },
        },
      },
    }),
    prisma.room.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Combinations</h1>
        <p className="mt-1 text-sm text-gray-500">
          Each person has their own ordered list of room combinations. Every week they get every room
          in their next combination — no need to assign rooms by hand.
        </p>
      </div>

      <div className="space-y-8">
        {people.map((person) => {
          const activeCombo = assigneeForWeek(person.combinations, new Date());
          const activeRoomNames = activeCombo?.rooms.map((cr) => cr.room.name).join(", ");

          return (
            <div key={person.id} className="rounded-md border border-gray-200 bg-white p-4">
              <div className="mb-3">
                <h2 className="text-base font-semibold text-gray-900">{person.name}</h2>
                <p className="text-xs text-gray-500">
                  This week: {activeRoomNames || "nothing configured"}
                </p>
              </div>

              <div className="space-y-3">
                {person.combinations.map((combo, index) => {
                  const inComboIds = new Set(combo.rooms.map((cr) => cr.roomId));
                  const available = rooms.filter((r) => !inComboIds.has(r.id));

                  return (
                    <div key={combo.id} className="rounded-md border border-gray-100 bg-gray-50 p-3">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-xs font-medium text-gray-500">Combination {index + 1}</span>
                        <div className="flex items-center gap-2">
                          <form action={moveCombination}>
                            <input type="hidden" name="combinationId" value={combo.id} />
                            <input type="hidden" name="personId" value={person.id} />
                            <input type="hidden" name="direction" value="up" />
                            <button
                              type="submit"
                              disabled={index === 0}
                              className="rounded border border-gray-300 px-2 py-0.5 text-xs text-gray-600 hover:bg-gray-100 disabled:opacity-30"
                            >
                              ↑
                            </button>
                          </form>
                          <form action={moveCombination}>
                            <input type="hidden" name="combinationId" value={combo.id} />
                            <input type="hidden" name="personId" value={person.id} />
                            <input type="hidden" name="direction" value="down" />
                            <button
                              type="submit"
                              disabled={index === person.combinations.length - 1}
                              className="rounded border border-gray-300 px-2 py-0.5 text-xs text-gray-600 hover:bg-gray-100 disabled:opacity-30"
                            >
                              ↓
                            </button>
                          </form>
                          <form action={deleteCombination}>
                            <input type="hidden" name="combinationId" value={combo.id} />
                            <input type="hidden" name="personId" value={person.id} />
                            <button type="submit" className="text-xs text-red-600 hover:text-red-800">
                              Delete combination
                            </button>
                          </form>
                        </div>
                      </div>

                      <div className="mb-2 flex flex-wrap gap-2">
                        {combo.rooms.map((cr) => (
                          <form
                            key={cr.id}
                            action={removeRoomFromCombination}
                            className="flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs text-gray-700 ring-1 ring-gray-200"
                          >
                            <input type="hidden" name="combinationRoomId" value={cr.id} />
                            {cr.room.name}
                            <button type="submit" className="text-gray-400 hover:text-red-600">
                              ×
                            </button>
                          </form>
                        ))}
                        {combo.rooms.length === 0 && (
                          <span className="text-xs text-gray-400">No rooms in this combination yet.</span>
                        )}
                      </div>

                      {available.length > 0 && (
                        <form action={addRoomToCombination} className="flex items-end gap-2">
                          <input type="hidden" name="combinationId" value={combo.id} />
                          <select name="roomId" className="rounded-md border border-gray-300 px-2 py-1 text-xs">
                            {available.map((r) => (
                              <option key={r.id} value={r.id}>
                                {r.name}
                              </option>
                            ))}
                          </select>
                          <button
                            type="submit"
                            className="rounded-md border border-gray-300 px-3 py-1 text-xs text-gray-700 hover:bg-gray-100"
                          >
                            Add room
                          </button>
                        </form>
                      )}
                    </div>
                  );
                })}
                {person.combinations.length === 0 && (
                  <p className="text-sm text-gray-400">No combinations yet for {person.name}.</p>
                )}
              </div>

              <form action={addCombination} className="mt-3">
                <input type="hidden" name="personId" value={person.id} />
                <button
                  type="submit"
                  className="rounded-md border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100"
                >
                  + Add combination
                </button>
              </form>
            </div>
          );
        })}
        {people.length === 0 && (
          <p className="rounded-md border border-dashed border-gray-300 p-4 text-sm text-gray-500">
            Add people on the People page first.
          </p>
        )}
      </div>
    </div>
  );
}
