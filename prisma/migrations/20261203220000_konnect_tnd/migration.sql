-- Phase 5: prices also stored in Tunisian dinars (millimes), Konnect payments.
-- Existing rows are converted at the fixed rate of lib/pricing.ts (TND_PER_EUR = 3.4), rounded to the dinar.

-- CreateEnum
CREATE TYPE "PaymentProvider" AS ENUM ('SIMULATED', 'KONNECT');

-- Tours
ALTER TABLE "Tour" ADD COLUMN "priceTnd" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "singleSupplementTnd" INTEGER NOT NULL DEFAULT 0;
UPDATE "Tour" SET "priceTnd" = ROUND("priceEur" * 34 / 10.0) * 1000,
                  "singleSupplementTnd" = ROUND("singleSupplementEur" * 34 / 10.0) * 1000;
ALTER TABLE "Tour" ALTER COLUMN "priceTnd" DROP DEFAULT, ALTER COLUMN "singleSupplementTnd" DROP DEFAULT;

-- Booking options
ALTER TABLE "BookingOption" ADD COLUMN "unitTnd" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "totalTnd" INTEGER NOT NULL DEFAULT 0;
UPDATE "BookingOption" SET "unitTnd" = ROUND("unitEur" * 34 / 10.0) * 1000;
UPDATE "BookingOption" SET "totalTnd" = "unitTnd" * "quantity";
ALTER TABLE "BookingOption" ALTER COLUMN "unitTnd" DROP DEFAULT, ALTER COLUMN "totalTnd" DROP DEFAULT;

-- Bookings
ALTER TABLE "Booking" ADD COLUMN "baseTnd" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "optionsTnd" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "totalTnd" INTEGER NOT NULL DEFAULT 0;
UPDATE "Booking" b SET "baseTnd" = t."priceTnd" * b."travelers" FROM "Tour" t WHERE t."id" = b."tourId";
UPDATE "Booking" b SET "optionsTnd" = COALESCE((SELECT SUM(o."totalTnd") FROM "BookingOption" o WHERE o."bookingId" = b."id"), 0);
UPDATE "Booking" SET "totalTnd" = "baseTnd" + "optionsTnd";
ALTER TABLE "Booking" ALTER COLUMN "baseTnd" DROP DEFAULT, ALTER COLUMN "optionsTnd" DROP DEFAULT, ALTER COLUMN "totalTnd" DROP DEFAULT;

-- Payments
ALTER TABLE "Payment" ADD COLUMN "provider" "PaymentProvider",
ADD COLUMN "amountTnd" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "providerRef" TEXT,
ADD COLUMN "payUrl" TEXT,
ADD COLUMN "providerExpiresAt" TIMESTAMP(3),
ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
UPDATE "Payment" p SET "amountTnd" = b."totalTnd" FROM "Booking" b WHERE b."id" = p."bookingId";
UPDATE "Payment" SET "provider" = 'SIMULATED' WHERE "transactionId" LIKE 'SIM-%';
ALTER TABLE "Payment" ALTER COLUMN "amountTnd" DROP DEFAULT, ALTER COLUMN "updatedAt" DROP DEFAULT;

-- CreateIndex
CREATE UNIQUE INDEX "Payment_providerRef_key" ON "Payment"("providerRef");
