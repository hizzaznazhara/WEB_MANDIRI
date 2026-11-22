-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "VillainCategory" AS ENUM ('Villain', 'Mastermind', 'Supervillain');

-- CreateTable
CREATE TABLE "villains" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(50) NOT NULL,
    "category" "VillainCategory" NOT NULL,
    "hp" INTEGER NOT NULL,
    "cards" VARCHAR(100) NOT NULL,
    "strategy" VARCHAR(220) NOT NULL,
    "isDefeated" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "villains_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "villains_name_key" ON "villains"("name");
