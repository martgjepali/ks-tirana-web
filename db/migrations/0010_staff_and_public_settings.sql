ALTER TABLE partners ADD COLUMN IF NOT EXISTS is_international boolean NOT NULL DEFAULT false;
CREATE INDEX IF NOT EXISTS form_submissions_log_created_idx ON form_submissions_log (created_at);

-- Keep existing staff and CLI-created bootstrap accounts as administrators.
ALTER TABLE "user" ADD COLUMN staff_role text NOT NULL DEFAULT 'administrator'
  CHECK (staff_role IN ('administrator', 'editor'));
