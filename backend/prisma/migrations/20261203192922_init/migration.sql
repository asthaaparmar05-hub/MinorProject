-- CreateEnum
CREATE TYPE "SkillCategory" AS ENUM ('PROGRAMMING', 'FRONTEND', 'BACKEND', 'DATABASE', 'DATA_ENGINEERING', 'DATA_ANALYSIS', 'DATA_SCIENCE', 'MACHINE_LEARNING', 'CLOUD_DEVOPS', 'CS_FUNDAMENTALS', 'TOOLS', 'SOFT_SKILL');

-- CreateEnum
CREATE TYPE "SkillOrigin" AS ENUM ('RESUME', 'MANUAL');

-- CreateEnum
CREATE TYPE "StudentSkillStatus" AS ENUM ('PENDING', 'CONFIRMED', 'REJECTED');

-- CreateEnum
CREATE TYPE "ResumeStatus" AS ENUM ('PROCESSING', 'PROCESSED', 'FAILED');

-- CreateEnum
CREATE TYPE "Importance" AS ENUM ('HIGH', 'MEDIUM', 'LOW');

-- CreateEnum
CREATE TYPE "GapPriority" AS ENUM ('MET', 'IMPROVE', 'HIGH');

-- CreateEnum
CREATE TYPE "MatchStatus" AS ENUM ('MET', 'PARTIAL', 'MISSING');

-- CreateEnum
CREATE TYPE "CurrentState" AS ENUM ('CONFIRMED', 'DETECTED_UNCONFIRMED', 'NOT_IN_PROFILE');

-- CreateEnum
CREATE TYPE "TaskStatus" AS ENUM ('NOT_STARTED', 'IN_PROGRESS', 'COMPLETED');

-- CreateEnum
CREATE TYPE "Difficulty" AS ENUM ('BEGINNER', 'INTERMEDIATE', 'ADVANCED');

-- CreateEnum
CREATE TYPE "ResourceType" AS ENUM ('DOCUMENTATION', 'COURSE', 'TUTORIAL', 'BOOK', 'PRACTICE');

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "student_profiles" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "college" TEXT,
    "degree" TEXT,
    "branch" TEXT,
    "semester" INTEGER,
    "graduation_year" INTEGER,
    "bio" TEXT,
    "interests" TEXT[],
    "projects" JSONB NOT NULL DEFAULT '[]',
    "certifications" JSONB NOT NULL DEFAULT '[]',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "student_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "resumes" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "file_name" TEXT NOT NULL,
    "file_size_bytes" INTEGER NOT NULL,
    "page_count" INTEGER,
    "extracted_text" TEXT,
    "status" "ResumeStatus" NOT NULL DEFAULT 'PROCESSING',
    "error_message" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "resumes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "resume_skill_detections" (
    "id" UUID NOT NULL,
    "resume_id" UUID NOT NULL,
    "skill_id" UUID NOT NULL,
    "matched_term" TEXT NOT NULL,
    "snippet" TEXT,
    "occurrences" INTEGER NOT NULL DEFAULT 1,
    "confidence" DOUBLE PRECISION NOT NULL,
    "implied" BOOLEAN NOT NULL DEFAULT false,
    "implied_by" TEXT,

    CONSTRAINT "resume_skill_detections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "student_skills" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "skill_id" UUID NOT NULL,
    "proficiency" INTEGER,
    "origin" "SkillOrigin" NOT NULL,
    "status" "StudentSkillStatus" NOT NULL,
    "confidence" DOUBLE PRECISION,
    "evidence" TEXT,
    "confirmed_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "student_skills_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "skills" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" "SkillCategory" NOT NULL,
    "description" TEXT,
    "learning_focus" TEXT,
    "implies_skill_id" UUID,

    CONSTRAINT "skills_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "skill_aliases" (
    "id" UUID NOT NULL,
    "skill_id" UUID NOT NULL,
    "alias" TEXT NOT NULL,
    "normalized_alias" TEXT NOT NULL,
    "case_sensitive" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "skill_aliases_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "skill_prerequisites" (
    "skill_id" UUID NOT NULL,
    "prerequisite_id" UUID NOT NULL,

    CONSTRAINT "skill_prerequisites_pkey" PRIMARY KEY ("skill_id","prerequisite_id")
);

-- CreateTable
CREATE TABLE "career_roles" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "source_notes" TEXT,
    "last_reviewed_at" DATE,

    CONSTRAINT "career_roles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "role_skills" (
    "id" UUID NOT NULL,
    "role_id" UUID NOT NULL,
    "skill_id" UUID NOT NULL,
    "importance" "Importance" NOT NULL,
    "minimum_level" INTEGER NOT NULL,
    "group_key" TEXT,
    "group_label" TEXT,
    "sort_order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "role_skills_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "learning_resources" (
    "id" UUID NOT NULL,
    "skill_id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "provider" TEXT,
    "type" "ResourceType" NOT NULL,
    "is_free" BOOLEAN NOT NULL DEFAULT true,
    "last_verified_at" TIMESTAMPTZ(3),

    CONSTRAINT "learning_resources_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "projects" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "difficulty" "Difficulty" NOT NULL,
    "prerequisites" TEXT[],
    "steps" TEXT[],
    "resource_title" TEXT,
    "resource_url" TEXT,
    "source_note" TEXT,

    CONSTRAINT "projects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project_skills" (
    "project_id" UUID NOT NULL,
    "skill_id" UUID NOT NULL,

    CONSTRAINT "project_skills_pkey" PRIMARY KEY ("project_id","skill_id")
);

-- CreateTable
CREATE TABLE "analyses" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "target_role_id" UUID NOT NULL,
    "target_chosen" BOOLEAN NOT NULL DEFAULT true,
    "target_fit_score" DOUBLE PRECISION NOT NULL,
    "formula_version" TEXT NOT NULL,
    "skills_considered" INTEGER NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "analyses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "analysis_role_matches" (
    "id" UUID NOT NULL,
    "analysis_id" UUID NOT NULL,
    "role_id" UUID NOT NULL,
    "role_name" TEXT NOT NULL,
    "fit_score" DOUBLE PRECISION NOT NULL,
    "proficiency_index" DOUBLE PRECISION NOT NULL,
    "rank" INTEGER NOT NULL,
    "met_count" INTEGER NOT NULL,
    "partial_count" INTEGER NOT NULL,
    "missing_count" INTEGER NOT NULL,
    "is_preferred" BOOLEAN NOT NULL DEFAULT false,
    "summary" TEXT NOT NULL,
    "explanation" JSONB NOT NULL,

    CONSTRAINT "analysis_role_matches_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "analysis_skill_results" (
    "id" UUID NOT NULL,
    "analysis_id" UUID NOT NULL,
    "role_id" UUID NOT NULL,
    "skill_id" UUID NOT NULL,
    "skill_name" TEXT NOT NULL,
    "category" "SkillCategory" NOT NULL,
    "importance" "Importance" NOT NULL,
    "weight" INTEGER NOT NULL,
    "required_level" INTEGER NOT NULL,
    "current_level" INTEGER NOT NULL,
    "current_state" "CurrentState" NOT NULL,
    "gap_level" INTEGER NOT NULL,
    "priority" "GapPriority" NOT NULL,
    "status" "MatchStatus" NOT NULL,
    "group_label" TEXT,
    "alternatives" TEXT[],
    "explanation" TEXT NOT NULL,
    "sort_order" INTEGER NOT NULL,

    CONSTRAINT "analysis_skill_results_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "roadmaps" (
    "id" UUID NOT NULL,
    "analysis_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "role_id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "roadmaps_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "roadmap_tasks" (
    "id" UUID NOT NULL,
    "roadmap_id" UUID NOT NULL,
    "skill_id" UUID NOT NULL,
    "sequence" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "current_level" INTEGER NOT NULL,
    "target_level" INTEGER NOT NULL,
    "priority" "GapPriority" NOT NULL,
    "importance" "Importance" NOT NULL,
    "order_reason" TEXT,
    "resource_title" TEXT,
    "resource_url" TEXT,
    "suggested_project_id" UUID,
    "status" "TaskStatus" NOT NULL DEFAULT 'NOT_STARTED',
    "completed_at" TIMESTAMPTZ(3),
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "roadmap_tasks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "roadmap_projects" (
    "roadmap_id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "score" DOUBLE PRECISION NOT NULL,
    "reason" TEXT NOT NULL,

    CONSTRAINT "roadmap_projects_pkey" PRIMARY KEY ("roadmap_id","project_id")
);

-- CreateTable
CREATE TABLE "_PreferredRoles" (
    "A" UUID NOT NULL,
    "B" UUID NOT NULL,

    CONSTRAINT "_PreferredRoles_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "student_profiles_user_id_key" ON "student_profiles"("user_id");

-- CreateIndex
CREATE INDEX "resumes_user_id_created_at_idx" ON "resumes"("user_id", "created_at");

-- CreateIndex
CREATE INDEX "resume_skill_detections_skill_id_idx" ON "resume_skill_detections"("skill_id");

-- CreateIndex
CREATE UNIQUE INDEX "resume_skill_detections_resume_id_skill_id_key" ON "resume_skill_detections"("resume_id", "skill_id");

-- CreateIndex
CREATE INDEX "student_skills_skill_id_idx" ON "student_skills"("skill_id");

-- CreateIndex
CREATE UNIQUE INDEX "student_skills_user_id_skill_id_key" ON "student_skills"("user_id", "skill_id");

-- CreateIndex
CREATE UNIQUE INDEX "skills_slug_key" ON "skills"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "skills_name_key" ON "skills"("name");

-- CreateIndex
CREATE INDEX "skills_category_idx" ON "skills"("category");

-- CreateIndex
CREATE UNIQUE INDEX "skill_aliases_normalized_alias_key" ON "skill_aliases"("normalized_alias");

-- CreateIndex
CREATE INDEX "skill_aliases_skill_id_idx" ON "skill_aliases"("skill_id");

-- CreateIndex
CREATE UNIQUE INDEX "career_roles_slug_key" ON "career_roles"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "career_roles_name_key" ON "career_roles"("name");

-- CreateIndex
CREATE INDEX "role_skills_skill_id_idx" ON "role_skills"("skill_id");

-- CreateIndex
CREATE UNIQUE INDEX "role_skills_role_id_skill_id_key" ON "role_skills"("role_id", "skill_id");

-- CreateIndex
CREATE UNIQUE INDEX "learning_resources_skill_id_url_key" ON "learning_resources"("skill_id", "url");

-- CreateIndex
CREATE UNIQUE INDEX "projects_slug_key" ON "projects"("slug");

-- CreateIndex
CREATE INDEX "project_skills_skill_id_idx" ON "project_skills"("skill_id");

-- CreateIndex
CREATE INDEX "analyses_user_id_created_at_idx" ON "analyses"("user_id", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "analysis_role_matches_analysis_id_role_id_key" ON "analysis_role_matches"("analysis_id", "role_id");

-- CreateIndex
CREATE INDEX "analysis_skill_results_analysis_id_role_id_idx" ON "analysis_skill_results"("analysis_id", "role_id");

-- CreateIndex
CREATE UNIQUE INDEX "analysis_skill_results_analysis_id_role_id_skill_id_key" ON "analysis_skill_results"("analysis_id", "role_id", "skill_id");

-- CreateIndex
CREATE UNIQUE INDEX "roadmaps_analysis_id_key" ON "roadmaps"("analysis_id");

-- CreateIndex
CREATE INDEX "roadmaps_user_id_created_at_idx" ON "roadmaps"("user_id", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "roadmap_tasks_roadmap_id_sequence_key" ON "roadmap_tasks"("roadmap_id", "sequence");

-- CreateIndex
CREATE INDEX "_PreferredRoles_B_index" ON "_PreferredRoles"("B");

-- AddForeignKey
ALTER TABLE "student_profiles" ADD CONSTRAINT "student_profiles_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "resumes" ADD CONSTRAINT "resumes_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "resume_skill_detections" ADD CONSTRAINT "resume_skill_detections_resume_id_fkey" FOREIGN KEY ("resume_id") REFERENCES "resumes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "resume_skill_detections" ADD CONSTRAINT "resume_skill_detections_skill_id_fkey" FOREIGN KEY ("skill_id") REFERENCES "skills"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "student_skills" ADD CONSTRAINT "student_skills_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "student_skills" ADD CONSTRAINT "student_skills_skill_id_fkey" FOREIGN KEY ("skill_id") REFERENCES "skills"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "skills" ADD CONSTRAINT "skills_implies_skill_id_fkey" FOREIGN KEY ("implies_skill_id") REFERENCES "skills"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "skill_aliases" ADD CONSTRAINT "skill_aliases_skill_id_fkey" FOREIGN KEY ("skill_id") REFERENCES "skills"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "skill_prerequisites" ADD CONSTRAINT "skill_prerequisites_skill_id_fkey" FOREIGN KEY ("skill_id") REFERENCES "skills"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "skill_prerequisites" ADD CONSTRAINT "skill_prerequisites_prerequisite_id_fkey" FOREIGN KEY ("prerequisite_id") REFERENCES "skills"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "role_skills" ADD CONSTRAINT "role_skills_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "career_roles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "role_skills" ADD CONSTRAINT "role_skills_skill_id_fkey" FOREIGN KEY ("skill_id") REFERENCES "skills"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_resources" ADD CONSTRAINT "learning_resources_skill_id_fkey" FOREIGN KEY ("skill_id") REFERENCES "skills"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_skills" ADD CONSTRAINT "project_skills_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_skills" ADD CONSTRAINT "project_skills_skill_id_fkey" FOREIGN KEY ("skill_id") REFERENCES "skills"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "analyses" ADD CONSTRAINT "analyses_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "analyses" ADD CONSTRAINT "analyses_target_role_id_fkey" FOREIGN KEY ("target_role_id") REFERENCES "career_roles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "analysis_role_matches" ADD CONSTRAINT "analysis_role_matches_analysis_id_fkey" FOREIGN KEY ("analysis_id") REFERENCES "analyses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "analysis_role_matches" ADD CONSTRAINT "analysis_role_matches_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "career_roles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "analysis_skill_results" ADD CONSTRAINT "analysis_skill_results_analysis_id_fkey" FOREIGN KEY ("analysis_id") REFERENCES "analyses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "analysis_skill_results" ADD CONSTRAINT "analysis_skill_results_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "career_roles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "analysis_skill_results" ADD CONSTRAINT "analysis_skill_results_skill_id_fkey" FOREIGN KEY ("skill_id") REFERENCES "skills"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "roadmaps" ADD CONSTRAINT "roadmaps_analysis_id_fkey" FOREIGN KEY ("analysis_id") REFERENCES "analyses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "roadmaps" ADD CONSTRAINT "roadmaps_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "roadmaps" ADD CONSTRAINT "roadmaps_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "career_roles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "roadmap_tasks" ADD CONSTRAINT "roadmap_tasks_roadmap_id_fkey" FOREIGN KEY ("roadmap_id") REFERENCES "roadmaps"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "roadmap_tasks" ADD CONSTRAINT "roadmap_tasks_skill_id_fkey" FOREIGN KEY ("skill_id") REFERENCES "skills"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "roadmap_tasks" ADD CONSTRAINT "roadmap_tasks_suggested_project_id_fkey" FOREIGN KEY ("suggested_project_id") REFERENCES "projects"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "roadmap_projects" ADD CONSTRAINT "roadmap_projects_roadmap_id_fkey" FOREIGN KEY ("roadmap_id") REFERENCES "roadmaps"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "roadmap_projects" ADD CONSTRAINT "roadmap_projects_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_PreferredRoles" ADD CONSTRAINT "_PreferredRoles_A_fkey" FOREIGN KEY ("A") REFERENCES "career_roles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_PreferredRoles" ADD CONSTRAINT "_PreferredRoles_B_fkey" FOREIGN KEY ("B") REFERENCES "student_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
