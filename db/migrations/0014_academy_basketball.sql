-- Academy update requested by the club (December 2026):
--   * Only two active programmes: Basketball U16 and Basketball U18.
--     Every other programme is unpublished (kept, so it can be re-activated in the admin).
--   * Academy coaches: Kevin Kumbulla (U16) and Skerdi Jareci (U18).
--     Photos are attached with: npm run staff:photo -- "<name>" <image>
--   * Test programmes and test staff from `npm run demo:seed` are removed.

DELETE FROM academy_programs WHERE is_demo;
DELETE FROM academy_staff WHERE is_demo;

INSERT INTO academy_programs (discipline_id, slug, name_sq, name_en, description_sq, description_en, age_min, age_max, sort_order, is_published)
SELECT d.id, p.slug, p.name_sq, p.name_en, p.description_sq, p.description_en, p.age_min, p.age_max, p.sort_order, true
FROM (VALUES
  ('basketboll-u16', 'Basketboll U16', 'Basketball U16',
   'Programi i basketbollit për grupmoshën U16 në Akademinë e KS Tiranës, me trajner Kevin Kumbulla.',
   'The KS Tirana Academy basketball programme for the U16 age group, coached by Kevin Kumbulla.', 14, 15, 1),
  ('basketboll-u18', 'Basketboll U18', 'Basketball U18',
   'Programi i basketbollit për grupmoshën U18 në Akademinë e KS Tiranës, me trajner Skerdi Jareci.',
   'The KS Tirana Academy basketball programme for the U18 age group, coached by Skerdi Jareci.', 16, 17, 2)
) AS p (slug, name_sq, name_en, description_sq, description_en, age_min, age_max, sort_order)
JOIN disciplines d ON d.slug = 'basketboll-meshkuj'
ON CONFLICT (slug) DO NOTHING;

UPDATE academy_programs SET is_published = false
WHERE slug NOT IN ('basketboll-u16', 'basketboll-u18') AND is_published;

INSERT INTO academy_staff (full_name, role_sq, role_en, sort_order, is_published)
SELECT s.full_name, s.role_sq, s.role_en, s.sort_order, true
FROM (VALUES
  ('Kevin Kumbulla', 'Trajner i basketbollit U16', 'Basketball U16 coach', 1),
  ('Skerdi Jareci', 'Trajner i basketbollit U18', 'Basketball U18 coach', 2)
) AS s (full_name, role_sq, role_en, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM academy_staff a WHERE a.full_name = s.full_name);
