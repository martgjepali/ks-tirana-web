-- Admin-managed images (December 2026):
--   * page_heroes: the main photo of every page and of the photo bands inside pages,
--     chosen in /admin → Fotot kryesore. Pages without a row keep their automatic photo.
--   * home_gallery: the photo carousel next to the club history on the home page,
--     managed in /admin → Karuseli i historisë. Empty: the automatic photos stay.

CREATE TABLE page_heroes (
  page        text PRIMARY KEY CHECK (page ~ '^[a-z][a-z0-9-]{1,40}$'),
  photo_id    uuid NOT NULL REFERENCES photos (id) ON DELETE CASCADE,
  position    text NOT NULL DEFAULT 'center' CHECK (position IN ('top', 'center', 'bottom')),
  updated_by  text REFERENCES "user" (id) ON DELETE SET NULL,
  updated_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE home_gallery (
  id            integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  photo_id      uuid REFERENCES photos (id) ON DELETE SET NULL,
  caption_sq    text,
  caption_en    text,
  sort_order    integer NOT NULL DEFAULT 0,
  is_published  boolean NOT NULL DEFAULT true,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);
CREATE TRIGGER set_updated_at BEFORE UPDATE ON home_gallery FOR EACH ROW EXECUTE FUNCTION set_updated_at();
