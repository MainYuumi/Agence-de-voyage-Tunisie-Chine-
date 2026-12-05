-- Public lists (catalogue, experiences, journal) filter on `published` and sort on one more column.
CREATE INDEX "Tour_published_sortOrder_idx" ON "Tour"("published", "sortOrder");

CREATE INDEX "Experience_published_sortOrder_idx" ON "Experience"("published", "sortOrder");

CREATE INDEX "Article_published_publishedAt_idx" ON "Article"("published", "publishedAt");
