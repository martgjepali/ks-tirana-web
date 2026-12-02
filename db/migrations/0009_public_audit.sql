-- Keep sample issues and stories available to staff as drafts.
UPDATE magazine_issues SET is_published = false WHERE cover_url = '/images/demo/revista-cover.png';
UPDATE news SET published_at = NULL WHERE slug LIKE 'shembull-%' OR body_sq LIKE '%Ky është një artikull shembull për prezantimin e faqes.%';

ALTER TABLE magazine_issues ADD COLUMN pdf_url text;
ALTER TABLE academy_programs ADD COLUMN venue text;
ALTER TYPE news_category ADD VALUE 'nderkombetare';

-- Matches and individual events share the calendar and the staff editor.
ALTER TABLE fixtures
  ADD COLUMN event_name text,
  ALTER COLUMN opponent DROP NOT NULL,
  DROP CONSTRAINT fixtures_finished_has_score,
  ADD CONSTRAINT fixtures_match_or_event CHECK (
    (opponent IS NOT NULL AND event_name IS NULL)
    OR (opponent IS NULL AND btrim(event_name) <> '' AND event_name IS NOT NULL AND score_for IS NULL)
  ),
  ADD CONSTRAINT fixtures_finished_has_score CHECK (event_name IS NOT NULL OR status <> 'finished' OR score_for IS NOT NULL);
