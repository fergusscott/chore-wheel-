
-- DropForeignKey
ALTER TABLE "RoomRotationEntry" DROP CONSTRAINT "RoomRotationEntry_personId_fkey";

-- DropForeignKey
ALTER TABLE "RoomRotationEntry" DROP CONSTRAINT "RoomRotationEntry_roomId_fkey";

-- DropTable
DROP TABLE "RoomRotationEntry";

-- CreateTable
CREATE TABLE "Combination" (
    "id" TEXT NOT NULL,
    "personId" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Combination_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CombinationRoom" (
    "id" TEXT NOT NULL,
    "combinationId" TEXT NOT NULL,
    "roomId" TEXT NOT NULL,

    CONSTRAINT "CombinationRoom_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Combination_personId_idx" ON "Combination"("personId");

-- CreateIndex
CREATE INDEX "CombinationRoom_combinationId_idx" ON "CombinationRoom"("combinationId");

-- CreateIndex
CREATE INDEX "CombinationRoom_roomId_idx" ON "CombinationRoom"("roomId");

-- AddForeignKey
ALTER TABLE "Combination" ADD CONSTRAINT "Combination_personId_fkey" FOREIGN KEY ("personId") REFERENCES "Person"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CombinationRoom" ADD CONSTRAINT "CombinationRoom_combinationId_fkey" FOREIGN KEY ("combinationId") REFERENCES "Combination"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CombinationRoom" ADD CONSTRAINT "CombinationRoom_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "Room"("id") ON DELETE CASCADE ON UPDATE CASCADE;

