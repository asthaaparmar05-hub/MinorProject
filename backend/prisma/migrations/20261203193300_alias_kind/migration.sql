-- CreateEnum
CREATE TYPE "AliasKind" AS ENUM ('ALIAS', 'RELATED_TERM');

-- AlterTable
ALTER TABLE "skill_aliases" ADD COLUMN     "kind" "AliasKind" NOT NULL DEFAULT 'ALIAS';
