-- Google sign-in: accounts may have no password, and can be linked to one Google account.
ALTER TABLE "users" ALTER COLUMN "password_hash" DROP NOT NULL;

ALTER TABLE "users" ADD COLUMN "google_id" TEXT;
ALTER TABLE "users" ADD COLUMN "avatar_url" TEXT;

CREATE UNIQUE INDEX "users_google_id_key" ON "users"("google_id");
