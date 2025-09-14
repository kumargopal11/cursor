-- AlterTable
ALTER TABLE "JournalistProfile" ADD COLUMN "seniority" TEXT;

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_PRProfile" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "agency" TEXT,
    "verified" BOOLEAN NOT NULL DEFAULT false,
    "tier" TEXT NOT NULL DEFAULT 'free',
    "sector" TEXT,
    "spokespersonAvailable" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "PRProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_PRProfile" ("agency", "id", "tier", "userId", "verified") SELECT "agency", "id", "tier", "userId", "verified" FROM "PRProfile";
DROP TABLE "PRProfile";
ALTER TABLE "new_PRProfile" RENAME TO "PRProfile";
CREATE UNIQUE INDEX "PRProfile_userId_key" ON "PRProfile"("userId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
