-- RenameTable: align with requirement "table tasks"
ALTER TABLE "Task" RENAME TO "tasks";

-- RenameIndex (Prisma may expect index names; optional - Prisma typically recreates indexes by name)
-- Drop old indexes and create new ones on "tasks"
DROP INDEX IF EXISTS "Task_status_idx";
DROP INDEX IF EXISTS "Task_created_at_idx";
CREATE INDEX "tasks_status_idx" ON "tasks"("status");
CREATE INDEX "tasks_created_at_idx" ON "tasks"("created_at");
