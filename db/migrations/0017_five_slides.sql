-- Client request (21 December 2026): five slides in the home page slideshow.
-- Adds slides until there are five, each with the text of the first slide and a wide
-- photo from a sport not shown yet. Text, photos and order stay editable in
-- /admin → Karuseli kryesor.

WITH first AS (
  SELECT * FROM hero_slides ORDER BY sort_order, id LIMIT 1
),
missing AS (
  SELECT GREATEST(0, 5 - (SELECT count(*) FROM hero_slides))::int AS n
),
candidates AS (
  -- The best wide photo of each published discipline whose photos are not in a slide yet.
  SELECT DISTINCT ON (d.id) ph.id AS photo_id, d.sort_order AS d_order
  FROM photos ph JOIN disciplines d ON d.id = ph.discipline_id
  WHERE d.is_published AND ph.is_published AND ph.width > ph.height * 1.3
    AND NOT EXISTS (
      SELECT 1 FROM hero_slides s JOIN photos used ON used.id = s.photo_id WHERE used.discipline_id = d.id
    )
  ORDER BY d.id, ph.is_featured DESC, ph.sort_order, ph.id
),
picked AS (
  SELECT photo_id, row_number() OVER (ORDER BY d_order, photo_id) AS rn FROM candidates
)
INSERT INTO hero_slides (title_sq, title_en, subtitle_sq, subtitle_en, tagline_sq, tagline_en, body_sq, body_en,
                         photo_id, cta1_label_sq, cta1_label_en, cta1_href, cta2_label_sq, cta2_label_en, cta2_href,
                         sort_order, is_published)
SELECT f.title_sq, f.title_en, f.subtitle_sq, f.subtitle_en, f.tagline_sq, f.tagline_en, f.body_sq, f.body_en,
       p.photo_id, f.cta1_label_sq, f.cta1_label_en, f.cta1_href, f.cta2_label_sq, f.cta2_label_en, f.cta2_href,
       (SELECT coalesce(max(sort_order), 0) FROM hero_slides) + p.rn, true
FROM first f, picked p, missing m
WHERE p.rn <= m.n;
