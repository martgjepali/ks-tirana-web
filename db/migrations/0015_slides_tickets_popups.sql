-- Client requests, December 2026 (final design & functional updates):
--   * hero_slides: the home page slideshow, managed in /admin → Slideshow.
--   * fixtures: entry information (free / paid), opponent logo, per-match ticket booking with capacity,
--     or a link to an external ticketing system.
--   * ticket_bookings: reservations made on the calendar, seen in /admin → Rezervimet.
--   * promo_popups: the promotional pop-up on the home page, with a start and end time.

-- ------------------------------------------------------------------ slides
CREATE TABLE hero_slides (
  id             integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title_sq       text NOT NULL CHECK (btrim(title_sq) <> ''),
  title_en       text,
  subtitle_sq    text,
  subtitle_en    text,
  tagline_sq     text,
  tagline_en     text,
  body_sq        text,
  body_en        text,
  photo_id       uuid REFERENCES photos (id) ON DELETE SET NULL,
  cta1_label_sq  text,
  cta1_label_en  text,
  cta1_href      text,
  cta2_label_sq  text,
  cta2_label_en  text,
  cta2_href      text,
  sort_order     integer NOT NULL DEFAULT 0,
  is_published   boolean NOT NULL DEFAULT true,
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now()
);
CREATE TRIGGER set_updated_at BEFORE UPDATE ON hero_slides FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Starting slides: the current hero text over a wide photo of each of three disciplines.
INSERT INTO hero_slides (title_sq, title_en, subtitle_sq, subtitle_en, tagline_sq, tagline_en, body_sq, body_en,
                         photo_id, cta1_label_sq, cta1_label_en, cta1_href, cta2_label_sq, cta2_label_en, cta2_href, sort_order)
SELECT 'Ne jemi Tirona', 'We are Tirona', 'Shtëpia e Kampionëve', 'Home of Champions',
       'Një klub. Shumë disiplina. Një identitet.', 'One club. Multiple sports. One identity.',
       'Me rrënjë në traditë, KS Tirana bashkon sportistë, trajnerë dhe breza kampionësh në shumë disiplina sportive.',
       'Rooted in tradition and driven by ambition, KS Tirana brings together athletes, coaches and generations of champions across multiple sporting disciplines.',
       (SELECT ph.id FROM photos ph JOIN disciplines d ON d.id = ph.discipline_id
         WHERE d.slug = s.slug AND ph.width > ph.height * 1.2
         ORDER BY ph.is_featured DESC, ph.sort_order, ph.id LIMIT 1),
       'Zbulo disiplinat', 'Discover the disciplines', '/sportet',
       'Shiko kalendarin', 'See the calendar', '/kalendari', s.n
FROM (VALUES ('volejboll-femra', 1), ('basketboll-meshkuj', 2), ('atletike', 3)) AS s (slug, n)
WHERE EXISTS (SELECT 1 FROM photos ph JOIN disciplines d ON d.id = ph.discipline_id
              WHERE d.slug = s.slug AND ph.width > ph.height * 1.2);

-- ---------------------------------------------------------------- fixtures
CREATE TYPE fixture_entry AS ENUM ('free', 'paid');

ALTER TABLE fixtures
  ADD COLUMN opponent_logo_url text,
  ADD COLUMN entry            fixture_entry,
  ADD COLUMN entry_info_sq    text,
  ADD COLUMN entry_info_en    text,
  ADD COLUMN tickets_enabled  boolean NOT NULL DEFAULT false,
  ADD COLUMN ticket_capacity  integer CHECK (ticket_capacity > 0),
  ADD COLUMN ticket_max_per_booking smallint NOT NULL DEFAULT 4 CHECK (ticket_max_per_booking BETWEEN 1 AND 20),
  ADD COLUMN ticket_url       text;

-- ---------------------------------------------------------------- bookings
CREATE TYPE booking_status AS ENUM ('confirmed', 'used', 'cancelled');

CREATE TABLE ticket_bookings (
  id           integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  fixture_id   integer NOT NULL REFERENCES fixtures (id) ON DELETE CASCADE,
  code         text NOT NULL UNIQUE,
  name         text NOT NULL CHECK (btrim(name) <> ''),
  email        text NOT NULL,
  phone        text,
  quantity     smallint NOT NULL CHECK (quantity BETWEEN 1 AND 20),
  locale       text NOT NULL DEFAULT 'sq' CHECK (locale IN ('sq', 'en')),
  status       booking_status NOT NULL DEFAULT 'confirmed',
  staff_notes  text,
  handled_by   text REFERENCES "user" (id) ON DELETE SET NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ticket_bookings_fixture_idx ON ticket_bookings (fixture_id, status);
CREATE TRIGGER set_updated_at BEFORE UPDATE ON ticket_bookings FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ------------------------------------------------------------------ popups
CREATE TABLE promo_popups (
  id             integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title_sq       text NOT NULL CHECK (btrim(title_sq) <> ''),
  title_en       text,
  body_sq        text,
  body_en        text,
  image_url      text,
  fixture_id     integer REFERENCES fixtures (id) ON DELETE SET NULL,
  event_at       timestamptz,
  venue          text,
  cta_label_sq   text,
  cta_label_en   text,
  cta_href       text,
  starts_at      timestamptz,
  ends_at        timestamptz,
  is_published   boolean NOT NULL DEFAULT false,
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT promo_popups_period CHECK (ends_at IS NULL OR starts_at IS NULL OR ends_at > starts_at)
);
CREATE TRIGGER set_updated_at BEFORE UPDATE ON promo_popups FOR EACH ROW EXECUTE FUNCTION set_updated_at();
