-- Client requests of December 2026:
--   * Academy staff, managed in the admin ("Stafi i Akademisë"), shown on the Academy page.
--   * Club history (timeline, trophies, records, legends, archive photos), editable in the admin.
--   * International relations and projects, editable in the admin.
--   * is_demo marks test rows (npm run demo:seed) so `npm run demo:clear` removes them before launch.

-- ------------------------------------------------------------- academy staff
CREATE TABLE academy_staff (
  id             integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  full_name      text NOT NULL CHECK (btrim(full_name) <> ''),
  role_sq        text,                -- "Trajner i grupmoshës U12"
  role_en        text,
  discipline_id  integer REFERENCES disciplines (id) ON DELETE SET NULL,
  bio_sq         text,
  bio_en         text,
  photo_url      text,                -- uploaded image (/media/uploads/...)
  sort_order     integer NOT NULL DEFAULT 0,
  is_published   boolean NOT NULL DEFAULT false,
  is_demo        boolean NOT NULL DEFAULT false,
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX academy_staff_public_idx ON academy_staff (is_published, sort_order);

-- ------------------------------------------------------------------ history
CREATE TYPE history_kind AS ENUM ('milestone', 'trophy', 'record', 'legend', 'archive');

CREATE TABLE history_entries (
  id             integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  kind           history_kind NOT NULL DEFAULT 'milestone',
  year_label     text,                -- "1920", "1952–1963"
  sort_year      smallint CHECK (sort_year BETWEEN 1800 AND 2100),
  title_sq       text NOT NULL CHECK (btrim(title_sq) <> ''),
  title_en       text,
  body_sq        text,
  body_en        text,
  discipline_id  integer REFERENCES disciplines (id) ON DELETE SET NULL,
  image_url      text,                -- archive photo (uploaded image)
  source         text,                -- where the fact comes from
  sort_order     integer NOT NULL DEFAULT 0,
  is_published   boolean NOT NULL DEFAULT true,
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX history_entries_public_idx ON history_entries (kind, is_published, sort_year, sort_order);

-- --------------------------------------------------- international & projects
CREATE TYPE project_kind AS ENUM ('international', 'project');

CREATE TABLE projects (
  id             integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  kind           project_kind NOT NULL DEFAULT 'project',
  slug           slug NOT NULL UNIQUE,
  title_sq       text NOT NULL CHECK (btrim(title_sq) <> ''),
  title_en       text,
  partner        text,                -- partner organisation(s)
  country        text,
  period_sq      text,                -- "2025–2026"
  period_en      text,
  summary_sq     text,
  summary_en     text,
  body_sq        text,
  body_en        text,
  image_url      text,
  link_url       text,
  sort_order     integer NOT NULL DEFAULT 0,
  is_published   boolean NOT NULL DEFAULT false,
  is_demo        boolean NOT NULL DEFAULT false,
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER set_updated_at BEFORE UPDATE ON academy_staff   FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON history_entries FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON projects        FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ---------------------------------------------------------------- test rows
ALTER TABLE news             ADD COLUMN is_demo boolean NOT NULL DEFAULT false;
ALTER TABLE fixtures         ADD COLUMN is_demo boolean NOT NULL DEFAULT false;
ALTER TABLE academy_programs ADD COLUMN is_demo boolean NOT NULL DEFAULT false;

-- ------------------------------------------------- history from kstirana.al
-- Facts as stated on the club's previous website (www.kstirana.al/history/),
-- written as short entries the club can correct or extend in the admin.
INSERT INTO history_entries (kind, year_label, sort_year, title_sq, title_en, body_sq, body_en, source, sort_order) VALUES
('milestone', '1908', 1908,
 'Ndeshja e parë e dokumentuar',
 'The first documented match',
 'Në vitin 1908 u luajt një ndeshje futbolli mes Kamzës dhe Tiranës në çifligun e Refik Bej Toptanit, e pasqyruar në një gazetë turke të kohës.',
 'In 1908 a football match between Kamza and Tirana was played on the estate of Refik Bej Toptani and reported in a Turkish newspaper of the time.',
 'kstirana.al/history', 1),
('milestone', '15 gusht 1920', 1920,
 'Themelimi i klubit',
 'The club is founded',
 'Më 15 gusht 1920, në kafenenë "Kursal" në qendër të Tiranës, u themelua klubi nga një grup qytetarësh, mes tyre Bahri dhe Said Toptani, Stefan Shundi, Anastas Koja, Anastas Shundi, Irfan Gjinali, Reshat Tafalla dhe Jonuz Tafaj. Ngjyrat bardhe e blu të stemës e kanë zanafillën te flamuri i familjes Toptani.',
 'On 15 August 1920, at the "Kursal" café in central Tirana, the club was founded by a group of citizens including Bahri and Said Toptani, Stefan Shundi, Anastas Koja, Anastas Shundi, Irfan Gjinali, Reshat Tafalla and Jonuz Tafaj. The white and blue of the crest go back to the flag of the Toptani family.',
 'kstirana.al/history', 2),
('milestone', '1925', 1925,
 'Çiklistët në garën e parë të rrethit',
 'Cyclists in the first district race',
 'Ekipi i çiklizmit mori pjesë në garën e parë çiklistike të rrethit, të zhvilluar në vitin 1925.',
 'The cycling team took part in the first district cycling race, held in 1925.',
 'kstirana.al/history', 3),
('milestone', '23 gusht 1931', 1931,
 'Kampionati i parë i notit',
 'The first swimming championship',
 'Kampionati i parë i notit u zhvillua në mullirin e Durrësit. Tiranën e përfaqësoi notari Sul Toptani, i stërvitur nga Eqrem Stermasi.',
 'The first swimming championship was held at the Durrës mill. Tirana was represented by swimmer Sul Toptani, coached by Eqrem Stermasi.',
 'kstirana.al/history', 4),
('milestone', '21 gusht 1948', 1948,
 'Kampionati i parë kombëtar i mundjes',
 'The first national wrestling championship',
 'Kampionati i parë kombëtar i mundjes klasike (greko-romake) u zhvillua në Kukës, me pjesëmarrjen e ekipit të Tiranës.',
 'The first national championship of classical (Greco-Roman) wrestling was held in Kukës, with a Tirana team taking part.',
 'kstirana.al/history', 5),
('milestone', '1972', 1972,
 'Rekord olimpik në Mynih',
 'An Olympic record in Munich',
 'Në Lojërat Olimpike të Mynihut, peshëngritësi Ymer Pampuri theu dy herë rekordin olimpik në stilin e forcës dhe vendosi rekordin botëror prej 127,5 kg.',
 'At the Munich Olympic Games, weightlifter Ymer Pampuri broke the Olympic record twice in the press and set a world record of 127.5 kg.',
 'kstirana.al/history', 6),
('milestone', '1993–1994', 1993,
 'Fillimet e taekwondos',
 'The beginnings of taekwondo',
 'Taekwondo filloi të praktikohej në Tiranë nga fundi i vitit 1993 dhe fillimi i 1994, në dy shkolla: "Albanët" dhe "Alba Taekwondo Academy".',
 'Taekwondo was first practised in Tirana in late 1993 and early 1994, in two schools: "Albanët" and "Alba Taekwondo Academy".',
 'kstirana.al/history', 7),
('milestone', 'Mars 2007', 2007,
 'Taekwondo bëhet pjesë e klubit',
 'Taekwondo joins the club',
 'Në mars 2007 taekwondo u pranua në klubin shumësportësh, me trajnere Arjola Kasaj. Po atë vit, Tirana fitoi titullin kampion në kategorinë e fëmijëve.',
 'In March 2007 taekwondo joined the multi-sport club, with coach Arjola Kasaj. The same year Tirana won the national title in the children''s category.',
 'kstirana.al/history', 8),
('milestone', '2015', 2015,
 'Rikthimi i ekipit të mundjes',
 'The wrestling team returns',
 'Pas shpërbërjes në vitin 1991 për arsye financiare, ekipi i mundjes u riformua në vitin 2015.',
 'After it was dissolved in 1991 for financial reasons, the wrestling team was re-formed in 2015.',
 'kstirana.al/history', 9),
('milestone', '2016', 2016,
 'Themelohet "Judo Tirana"',
 '"Judo Tirana" is founded',
 'U themelua klubi "Judo Tirana", me trajner Shkurt Cullhaj dhe drejtues ekipi Xhelil Cibaku.',
 'The "Judo Tirana" club was founded, with coach Shkurt Cullhaj and team leader Xhelil Cibaku.',
 'kstirana.al/history', 10),
('milestone', '2019', 2019,
 'Viti më i mirë i xhudos',
 'Judo''s best year',
 'Ekipi i xhudos fitoi kampionatin kombëtar për kadetë dhe të rritur (24 shkurt), Tirana priti Kampionatin Ballkanik të të rriturve (30 mars) dhe në nëntor ekipi fitoi Kupën e Shqipërisë.',
 'The judo team won the national championship for cadets and seniors (24 February), Tirana hosted the Balkan senior championship (30 March), and in November the team won the Albanian Cup.',
 'kstirana.al/history', 11),
('milestone', '2020', 2020,
 '100 vjet KS Tirana',
 '100 years of KS Tirana',
 'Klubi shënoi njëqind vjet nga themelimi, me sportistë, trajnerë dhe disiplina që vazhdojnë traditën bardheblu.',
 'The club marked one hundred years since its founding, with athletes, coaches and disciplines carrying on the white-and-blue tradition.',
 'kstirana.al/history', 12),

('trophy', '1957–2019', 1957,
 'Mundje: 9 tituj kampion kombëtar për ekipe',
 'Wrestling: 9 national team titles',
 'Ekipi i mundjes greko-romake është shpallur kampion kombëtar në vitet 1957, 1968, 1983, 1985, 1986, 2016, 2017, 2018 dhe 2019.',
 'The Greco-Roman wrestling team won the national team title in 1957, 1968, 1983, 1985, 1986, 2016, 2017, 2018 and 2019.',
 'kstirana.al/history', 1),
('trophy', '2006–2020', 2006,
 'Not: 41 tituj kampion kombëtar',
 'Swimming: 41 national titles',
 'Nga viti 2006 deri në 2020, notarët e Tiranës fituan 41 tituj kampion kombëtar në tri grupmosha.',
 'From 2006 to 2020, Tirana swimmers won 41 national titles across three age groups.',
 'kstirana.al/history', 2),
('trophy', NULL, NULL,
 'Qitje: 36 kampionate dhe 35 Kupa të Shqipërisë',
 'Shooting: 36 championships and 35 Albanian Cups',
 'Ekipi i qitjes ka fituar 36 kampionate kombëtare, 35 Kupa të Shqipërisë dhe të gjitha gjashtë Spartakiadat kombëtare, me 38 mjeshtër sporti dhe pesë mjeshtër të merituar.',
 'The shooting team has won 36 national championships, 35 Albanian Cups and all six national Spartakiads, with 38 masters of sport and five merited masters.',
 'kstirana.al/history', 3),
('trophy', '2007–2020', 2007,
 'Taekwondo: kampion absolut 2017–2020',
 'Taekwondo: overall champion 2017–2020',
 'Kampion i fëmijëve në 2007, kampion kombëtar i të rinjve nga 2010 deri në 2016 dhe kampion absolut kombëtar nga 2017 deri në 2020.',
 'Children''s champion in 2007, national youth champion from 2010 to 2016 and overall national champion from 2017 to 2020.',
 'kstirana.al/history', 4),
('trophy', '2017–2020', 2017,
 'Xhudo: kampionë që në pjesëmarrjen e parë',
 'Judo: champions from the first appearance',
 'Dy medalje ari në kampionatin e parë kombëtar (2017), Kupa e Republikës për ekipe në 2018 (6 ari, 3 argjendi, 2 bronzi), Kupa e Shqipërisë në 2019 dhe titulli kombëtar më 29 shkurt 2020.',
 'Two gold medals at the first national championship (2017), the Republic Cup team title in 2018 (6 gold, 3 silver, 2 bronze), the Albanian Cup in 2019 and the national title on 29 February 2020.',
 'kstirana.al/history', 5),

('record', '1972', 1972,
 'Ymer Pampuri: 127,5 kg, rekord botëror',
 'Ymer Pampuri: 127.5 kg world record',
 'Në Mynih 1972, në stilin e forcës, theu dy herë rekordin olimpik brenda pesë minutash dhe vendosi rekordin botëror prej 127,5 kg, i cili mbeti i pathyer pasi stili i forcës u hoq nga peshëngritja.',
 'At Munich 1972, in the press, he broke the Olympic record twice within five minutes and set a 127.5 kg world record that was never beaten, as the press was later removed from weightlifting.',
 'kstirana.al/history', 1),
('record', '1952–1963', 1952,
 'Todi Janku: 12 tituj pa asnjë humbje',
 'Todi Janku: 12 titles without a defeat',
 'Boksieri fitoi 12 tituj kampion kombëtar pa pësuar asnjë humbje.',
 'The boxer won 12 national titles without suffering a single defeat.',
 'kstirana.al/history', 2),
('record', '1995–2001', 1995,
 'Besnik Musai: 7 fitore radhazi',
 'Besnik Musai: 7 wins in a row',
 'Çiklisti fitoi shtatë gara radhazi të rrethit, nga 1995 deri në 2001.',
 'The cyclist won seven district races in a row, from 1995 to 2001.',
 'kstirana.al/history', 3),
('record', '2018', 2018,
 'Juirdo Cani: kampion ballkanik',
 'Juirdo Cani: Balkan champion',
 'Fitoi medaljen e artë në Kampionatin Ballkanik të taekwondos dhe u shpall sportisti më i mirë teknik i kampionatit.',
 'He won gold at the Balkan taekwondo championship and was named the best technical athlete of the championship.',
 'kstirana.al/history', 4),

('legend', 'Boks', NULL,
 'Todi Janku',
 'Todi Janku',
 '"Boksieri i shekullit", Mjeshtër i Merituar i Sportit, 12 herë kampion kombëtar.',
 '"Boxer of the century", Merited Master of Sport, 12-time national champion.',
 'kstirana.al/history', 1),
('legend', 'Peshëngritje', NULL,
 'Ymer Pampuri',
 'Ymer Pampuri',
 'Mjeshtër i Merituar i Sportit, rekordmen olimpik dhe botëror në Mynih 1972.',
 'Merited Master of Sport, Olympic and world record holder at Munich 1972.',
 'kstirana.al/history', 2),
('legend', 'Qitje', NULL,
 'Ali Mata',
 'Ali Mata',
 'Mjeshtër i Merituar dhe Trajner Kombëtar, drejtoi ekipin e qitjes për më shumë se katër dekada. Familja Mata është shtylla e qitjes në klub.',
 'Merited Master and National Coach, he led the shooting team for more than four decades. The Mata family is the backbone of shooting at the club.',
 'kstirana.al/history', 3),
('legend', 'Not', NULL,
 'Makbule Llagami',
 'Makbule Llagami',
 'Mjeshtre Sporti, talent i madh i notit që hapi rrugën për vajzat e Tiranës në sport.',
 'Master of Sport, a great swimming talent who opened the way for Tirana''s girls in sport.',
 'kstirana.al/history', 4),
('legend', 'Themelues', NULL,
 'Prof. Dr. Shefqet Ndroqi',
 'Prof. Dr. Shefqet Ndroqi',
 'Me shoqërinë "Fryma e re" krijoi ekipin që u bë bërthama e kampionatit të parë shqiptar të futbollit. Qytetar Nderi i Tiranës.',
 'With the "Fryma e re" association he formed the team that became the core of the first Albanian football championship. Honorary Citizen of Tirana.',
 'kstirana.al/history', 5),
('legend', 'Çiklizëm', NULL,
 'Pirro Angjeli',
 'Pirro Angjeli',
 'Fitues i garave të rrethit në 1946 dhe 1949, ndër kampionët e parë pas Çlirimit.',
 'Winner of the district races in 1946 and 1949, among the first champions after the Liberation.',
 'kstirana.al/history', 6),
('legend', 'Xhudo', NULL,
 'Indrit Çullhaj',
 'Indrit Çullhaj',
 'Xhudisti i klubit që kualifikoi Shqipërinë për Lojërat Olimpike 2021.',
 'The club''s judoka who qualified Albania for the 2021 Olympic Games.',
 'kstirana.al/history', 7),
('legend', 'Not', NULL,
 'Eqrem Stermasi',
 'Eqrem Stermasi',
 'Trajneri i notit që përgatiti Sul Toptanin për kampionatin e parë të notit në 1931.',
 'The swimming coach who prepared Sul Toptani for the first swimming championship in 1931.',
 'kstirana.al/history', 8);
