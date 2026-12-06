-- Prijsverhoging van € 5 per pakket. Alleen als de oude prijs er nog staat,
-- zodat een prijs die in het beheer al is aangepast blijft staan.
UPDATE "Variant" SET "priceCents" = 3495 WHERE "sku" = '1x' AND "priceCents" = 2995;
UPDATE "Variant" SET "priceCents" = 5995, "compareAtCents" = 6990 WHERE "sku" = '2x' AND "priceCents" = 5495;
UPDATE "Variant" SET "priceCents" = 7995, "compareAtCents" = 10485 WHERE "sku" = '3x' AND "priceCents" = 7495;
