-- AlterTable
ALTER TABLE "Tour" ADD COLUMN     "seasons" TEXT NOT NULL DEFAULT '';

-- AlterTable
ALTER TABLE "TourDay" ADD COLUMN     "lodgingId" TEXT;

-- CreateTable
CREATE TABLE "Lodging" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "region" TEXT NOT NULL,
    "kind" TEXT NOT NULL DEFAULT 'GUESTHOUSE',
    "website" TEXT,
    "sourceUrl" TEXT NOT NULL,
    "lat" DOUBLE PRECISION NOT NULL,
    "lng" DOUBLE PRECISION NOT NULL,
    "descriptionZh" TEXT NOT NULL,
    "descriptionFr" TEXT NOT NULL,
    "descriptionEn" TEXT NOT NULL,
    "published" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Lodging_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Lodging_slug_key" ON "Lodging"("slug");

-- CreateIndex
CREATE INDEX "Lodging_published_sortOrder_idx" ON "Lodging"("published", "sortOrder");

-- CreateIndex
CREATE INDEX "TourDay_lodgingId_idx" ON "TourDay"("lodgingId");

-- AddForeignKey
ALTER TABLE "TourDay" ADD CONSTRAINT "TourDay_lodgingId_fkey" FOREIGN KEY ("lodgingId") REFERENCES "Lodging"("id") ON DELETE SET NULL ON UPDATE CASCADE;
