/*
  Warnings:

  - You are about to drop the column `value` on the `Score` table. All the data in the column will be lost.
  - Added the required column `score` to the `Score` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Score" DROP COLUMN "value",
ADD COLUMN     "score" INTEGER NOT NULL;
