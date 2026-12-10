-- Follow-up to 0012 for disciplines named differently on some databases:
-- judo exists as "judo" or "xhudo", and shooting ("qitje") was added in the admin.
-- Text from www.kstirana.al/clubs/; only fills empty fields.

CREATE TEMP TABLE discipline_text (slug text, description_sq text, description_en text, achievements_sq text, achievements_en text) ON COMMIT DROP;

INSERT INTO discipline_text VALUES
('judo',
 'Klubi "Judo Tirana" u themelua në vitin 2016, me trajner Shkurt Çullhaj dhe përgjegjës ekipi Xhelil Cibaku. Një vit pas hapjes, ekipi mori pjesë për herë të parë në kampionatin kombëtar dhe fitoi dy medalje ari. Në vitin 2018 Indrit Çullhaj fitoi medaljen e artë në Maqedoni dhe kualifikoi Shqipërinë për Lojërat Olimpike 2021. Viti 2019 ishte më i miri në historinë e ekipit.',
 'The "Judo Tirana" club was founded in 2016, with coach Shkurt Çullhaj and team leader Xhelil Cibaku. A year after opening, the team took part in the national championship for the first time and won two gold medals. In 2018 Indrit Çullhaj won gold in North Macedonia and qualified Albania for the 2021 Olympic Games. 2019 was the best year in the team''s history.',
 'Kupa e Republikës 2018: ekipi kampion, me 6 ari, 3 argjendi dhe 2 bronzi.' || E'\n' || 'Kampionati kombëtar 2019 (kadetë dhe të rritur): klubi kampion, me 5 vende të para, 3 të dyta dhe 4 të treta.' || E'\n' || 'Kampionati Ballkanik 2019 në Tiranë: Indrit Çullhaj i pari, Mikea Golloshi e dyta.' || E'\n' || 'Kupa e Shqipërisë 2019: ekipi kampion (7 ari, 1 argjendi, 1 bronz). Kampionati i fëmijëve 2019: kampion (9 ari, 8 argjendi).' || E'\n' || '29 shkurt 2020: sërish kampion kombëtar (6 vende të para, 4 të dyta, 1 e tretë).',
 '2018 Republic Cup: team champion, with 6 gold, 3 silver and 2 bronze.' || E'\n' || '2019 national championship (cadets and seniors): club champion, with 5 first, 3 second and 4 third places.' || E'\n' || '2019 Balkan championship in Tirana: Indrit Çullhaj first, Mikea Golloshi second.' || E'\n' || '2019 Albanian Cup: team champion (7 gold, 1 silver, 1 bronze). 2019 children''s championship: champion (9 gold, 8 silver).' || E'\n' || '29 February 2020: national champion again (6 first, 4 second, 1 third place).'),

('qitje',
 'Familja Mata është shtylla e qitjes në KS Tirana: anëtarët e saj kanë qenë kampionë kombëtarë, rekordmenë dhe medaljefitues në Ballkan dhe në Evropë. Ali Mata, Mjeshtër i Merituar dhe Trajner Kombëtar, përgatiti për më shumë se katër dekada fëmijët e tij dhe sportistët e klubit, dhe ekipi punon nën drejtimin e tij.',
 'The Mata family is the backbone of shooting at KS Tirana: its members have been national champions, record holders and Balkan and European medallists. Ali Mata, Merited Master and National Coach, trained his children and the club''s athletes for more than four decades, and the team works under his direction.',
 'Dy kampionë evropianë, një nënkampion evropian, një kampione botërore dhe pesë vende të treta në kampionatet botërore.' || E'
' || '36 kampionate kombëtare, 35 Kupa të Shqipërisë dhe të gjitha gjashtë Spartakiadat kombëtare.' || E'
' || '38 Mjeshtër Sporti.',
 'Two European champions, one European runner-up, one women''s world champion and five third places at world championships.' || E'
' || '36 national championships, 35 Albanian Cups and all six national Spartakiads.' || E'
' || '38 Masters of Sport.');

UPDATE disciplines d SET
  description_sq  = COALESCE(d.description_sq, t.description_sq),
  description_en  = COALESCE(d.description_en, t.description_en),
  achievements_sq = COALESCE(d.achievements_sq, t.achievements_sq),
  achievements_en = COALESCE(d.achievements_en, t.achievements_en)
FROM discipline_text t WHERE d.slug = t.slug;
