-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "public"."Role" AS ENUM ('SUPERADMIN', 'COACH', 'REFEREE', 'HEAD_REFEREE', 'ORGANIZER', 'COMPETITOR');

-- CreateEnum
CREATE TYPE "public"."MartialArt" AS ENUM ('JUDO', 'KARATE', 'TAEKWONDO');

-- CreateEnum
CREATE TYPE "public"."GenderType" AS ENUM ('MALE', 'FEMALE', 'OTHER');

-- CreateEnum
CREATE TYPE "public"."BeltRank" AS ENUM ('WHITE', 'YELLOW', 'ORANGE', 'GREEN', 'BLUE', 'BROWN', 'BLACK', 'HIGHER');

-- CreateEnum
CREATE TYPE "public"."CompetitorStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'BANNED', 'SUSPENDED');

-- CreateEnum
CREATE TYPE "public"."RefereeLevel" AS ENUM ('REGIONAL', 'NATIONAL', 'INTERNATIONAL');

-- CreateTable "public"."users"
CREATE TABLE "public"."users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "firstName" TEXT,
    "lastName" TEXT,
    "phoneNumber" TEXT,
    "profileImage" TEXT,
    "role" "public"."Role" NOT NULL DEFAULT 'COMPETITOR',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateIndex: user filtering and search indexes
CREATE UNIQUE INDEX "users_email_key" ON "public"."users"("email");
CREATE UNIQUE INDEX "users_username_key" ON "public"."users"("username");
CREATE INDEX "users_role_idx" ON "public"."users"("role");
CREATE INDEX "users_isActive_idx" ON "public"."users"("isActive");
CREATE INDEX "users_isVerified_idx" ON "public"."users"("isVerified");
CREATE INDEX "users_createdAt_idx" ON "public"."users"("createdAt");
CREATE INDEX "users_updatedAt_idx" ON "public"."users"("updatedAt");

-- CreateTable "public"."refresh_tokens"
CREATE TABLE "public"."refresh_tokens" (
    "id" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "refresh_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateIndex: refresh token indexes
CREATE UNIQUE INDEX "refresh_tokens_token_key" ON "public"."refresh_tokens"("token");
CREATE INDEX "refresh_tokens_userId_idx" ON "public"."refresh_tokens"("userId");
CREATE INDEX "refresh_tokens_expiresAt_idx" ON "public"."refresh_tokens"("expiresAt");

-- CreateTable "public"."clubs"
CREATE TABLE "public"."clubs" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "owner_id" TEXT NOT NULL,
    "location" TEXT,
    "country" TEXT,
    "city" TEXT,
    "state" TEXT,
    "postalCode" TEXT,
    "address" TEXT,
    "phoneNumber" TEXT,
    "email" TEXT,
    "website" TEXT,
    "logo" TEXT,
    "banner" TEXT,
    "foundedYear" INTEGER,
    "registrationNumber" TEXT NOT NULL,
    "martialArts" "public"."MartialArt"[],
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "clubs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex: club filtering indexes
CREATE UNIQUE INDEX "clubs_registrationNumber_key" ON "public"."clubs"("registrationNumber");
CREATE INDEX "clubs_owner_id_idx" ON "public"."clubs"("owner_id");
CREATE INDEX "clubs_country_idx" ON "public"."clubs"("country");
CREATE INDEX "clubs_isVerified_idx" ON "public"."clubs"("isVerified");
CREATE INDEX "clubs_createdAt_idx" ON "public"."clubs"("createdAt");

-- CreateTable "public"."club_members"
CREATE TABLE "public"."club_members" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "clubId" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'MEMBER',
    "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',

    CONSTRAINT "club_members_pkey" PRIMARY KEY ("id")
);

-- CreateIndex: club member indexes
CREATE UNIQUE INDEX "club_members_userId_clubId_key" ON "public"."club_members"("userId", "clubId");
CREATE INDEX "club_members_userId_idx" ON "public"."club_members"("userId");
CREATE INDEX "club_members_clubId_idx" ON "public"."club_members"("clubId");
CREATE INDEX "club_members_status_idx" ON "public"."club_members"("status");

-- CreateTable "public"."facilities"
CREATE TABLE "public"."facilities" (
    "id" TEXT NOT NULL,
    "clubId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "type" TEXT NOT NULL,
    "capacity" INTEGER,
    "image" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "facilities_pkey" PRIMARY KEY ("id")
);

-- CreateIndex: facility indexes
CREATE INDEX "facilities_clubId_idx" ON "public"."facilities"("clubId");

-- CreateTable "public"."coach_profiles"
CREATE TABLE "public"."coach_profiles" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "clubId" TEXT,
    "bio" TEXT,
    "yearsExperience" INTEGER NOT NULL DEFAULT 0,
    "specializations" "public"."MartialArt"[],
    "certifications" TEXT,
    "beltRanks" TEXT,
    "bankAccountNumber" TEXT,
    "bankCode" TEXT,
    "taxId" TEXT,
    "profileComplete" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "coach_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateIndex: coach profile indexes
CREATE UNIQUE INDEX "coach_profiles_userId_key" ON "public"."coach_profiles"("userId");
CREATE INDEX "coach_profiles_userId_idx" ON "public"."coach_profiles"("userId");
CREATE INDEX "coach_profiles_clubId_idx" ON "public"."coach_profiles"("clubId");

-- CreateTable "public"."referee_profiles"
CREATE TABLE "public"."referee_profiles" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "licenseNumber" TEXT NOT NULL,
    "martialArts" "public"."MartialArt"[],
    "yearsExperience" INTEGER NOT NULL DEFAULT 0,
    "certifications" TEXT,
    "level" "public"."RefereeLevel" NOT NULL,
    "assignedRegion" TEXT,
    "country" TEXT,
    "bankAccountNumber" TEXT,
    "bankCode" TEXT,
    "taxId" TEXT,
    "profileComplete" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "referee_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateIndex: referee profile indexes
CREATE UNIQUE INDEX "referee_profiles_userId_key" ON "public"."referee_profiles"("userId");
CREATE UNIQUE INDEX "referee_profiles_licenseNumber_key" ON "public"."referee_profiles"("licenseNumber");
CREATE INDEX "referee_profiles_userId_idx" ON "public"."referee_profiles"("userId");
CREATE INDEX "referee_profiles_level_idx" ON "public"."referee_profiles"("level");
CREATE INDEX "referee_profiles_country_idx" ON "public"."referee_profiles"("country");

-- CreateTable "public"."head_referee_profiles"
CREATE TABLE "public"."head_referee_profiles" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "licenseNumber" TEXT NOT NULL,
    "martialArts" "public"."MartialArt"[],
    "yearsExperience" INTEGER NOT NULL DEFAULT 0,
    "certifications" TEXT,
    "assignedRegion" TEXT,
    "country" TEXT,
    "bankAccountNumber" TEXT,
    "bankCode" TEXT,
    "taxId" TEXT,
    "profileComplete" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "head_referee_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateIndex: head referee profile indexes
CREATE UNIQUE INDEX "head_referee_profiles_userId_key" ON "public"."head_referee_profiles"("userId");
CREATE UNIQUE INDEX "head_referee_profiles_licenseNumber_key" ON "public"."head_referee_profiles"("licenseNumber");
CREATE INDEX "head_referee_profiles_userId_idx" ON "public"."head_referee_profiles"("userId");
CREATE INDEX "head_referee_profiles_country_idx" ON "public"."head_referee_profiles"("country");

-- CreateTable "public"."competitor_profiles"
CREATE TABLE "public"."competitor_profiles" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "clubId" TEXT,
    "coachId" TEXT,
    "gender" "public"."GenderType" NOT NULL,
    "dateOfBirth" TIMESTAMP(3),
    "nationality" TEXT,
    "country" TEXT,
    "state" TEXT,
    "city" TEXT,
    "height" DOUBLE PRECISION,
    "weight" DOUBLE PRECISION,
    "bloodType" TEXT,
    "emergencyContact" TEXT,
    "emergencyPhone" TEXT,
    "martialArts" "public"."MartialArt"[],
    "beltRanks" TEXT,
    "skillLevel" TEXT,
    "achievements" TEXT,
    "registrationNumber" TEXT NOT NULL,
    "status" "public"."CompetitorStatus" NOT NULL DEFAULT 'ACTIVE',
    "isIndependent" BOOLEAN NOT NULL DEFAULT false,
    "profileComplete" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "competitor_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateIndex: competitor profile indexes
CREATE UNIQUE INDEX "competitor_profiles_registrationNumber_key" ON "public"."competitor_profiles"("registrationNumber");
CREATE UNIQUE INDEX "competitor_profiles_userId_key" ON "public"."competitor_profiles"("userId");
CREATE INDEX "competitor_profiles_userId_idx" ON "public"."competitor_profiles"("userId");
CREATE INDEX "competitor_profiles_clubId_idx" ON "public"."competitor_profiles"("clubId");
CREATE INDEX "competitor_profiles_coachId_idx" ON "public"."competitor_profiles"("coachId");
CREATE INDEX "competitor_profiles_country_idx" ON "public"."competitor_profiles"("country");
CREATE INDEX "competitor_profiles_status_idx" ON "public"."competitor_profiles"("status");

-- AddForeignKey: refresh_tokens -> users
ALTER TABLE "public"."refresh_tokens" ADD CONSTRAINT "refresh_tokens_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey: clubs -> users (owner)
ALTER TABLE "public"."clubs" ADD CONSTRAINT "clubs_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey: club_members -> users
ALTER TABLE "public"."club_members" ADD CONSTRAINT "club_members_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey: club_members -> clubs
ALTER TABLE "public"."club_members" ADD CONSTRAINT "club_members_clubId_fkey" FOREIGN KEY ("clubId") REFERENCES "public"."clubs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey: facilities -> clubs
ALTER TABLE "public"."facilities" ADD CONSTRAINT "facilities_clubId_fkey" FOREIGN KEY ("clubId") REFERENCES "public"."clubs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey: coach_profiles -> users
ALTER TABLE "public"."coach_profiles" ADD CONSTRAINT "coach_profiles_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey: coach_profiles -> clubs
ALTER TABLE "public"."coach_profiles" ADD CONSTRAINT "coach_profiles_clubId_fkey" FOREIGN KEY ("clubId") REFERENCES "public"."clubs"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey: referee_profiles -> users
ALTER TABLE "public"."referee_profiles" ADD CONSTRAINT "referee_profiles_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey: head_referee_profiles -> users
ALTER TABLE "public"."head_referee_profiles" ADD CONSTRAINT "head_referee_profiles_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey: competitor_profiles -> users
ALTER TABLE "public"."competitor_profiles" ADD CONSTRAINT "competitor_profiles_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey: competitor_profiles -> clubs
ALTER TABLE "public"."competitor_profiles" ADD CONSTRAINT "competitor_profiles_clubId_fkey" FOREIGN KEY ("clubId") REFERENCES "public"."clubs"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey: competitor_profiles -> coach_profiles
ALTER TABLE "public"."competitor_profiles" ADD CONSTRAINT "competitor_profiles_coachId_fkey" FOREIGN KEY ("coachId") REFERENCES "public"."coach_profiles"("id") ON DELETE SET NULL ON UPDATE CASCADE;
