/*
  Warnings:

  - You are about to drop the column `trip_id` on the `activities` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "activities" DROP CONSTRAINT "activities_trip_id_fkey";

-- DropIndex
DROP INDEX "activities_trip_id_idx";

-- AlterTable
ALTER TABLE "activities" DROP COLUMN "trip_id";
