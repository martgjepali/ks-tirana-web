# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

**Primary: parents** looking for a sport and an Academy program for their child, mostly on a phone. Their job is to understand what the club offers (disciplines, age groups, coaches, schedule, fees when published), trust that the club is serious and safe, and apply online. When audiences conflict, the parent's path to an Academy application wins.

Secondary audiences, served by the same site:

- **Fans and the Tirana sports community:** fixtures, results, news, team rosters, athlete profiles, the magazine.
- **Sponsors and partners:** proof of the club's history, reach and professionalism; visible partner placement.
- **Media:** a Media Center with official logo, photos across disciplines and a named press contact.
- **Club staff:** publish news, results, calendar entries, Academy programs and photos themselves through the admin panel, without the developer.

## Product Purpose

The official website of Klubi Sportiv Tirana (KS Tirana), a multi-sport club founded in 1920 with 16+ disciplines and a youth Academy. It is the club's public record and its front door: it turns interest into Academy applications, keeps fans informed, documents the club's heritage, and gives partners and media what they need.

Success one year after launch, as confirmed with the client's developer:

1. **More Academy sign-ups:** online applications replace phone calls and walk-ins.
2. **Staff keep it updated:** news, results and the calendar are posted by club staff through the admin panel.
3. **Pride and heritage:** the club's history, trophies, records and legends since 1920 are documented in one place.

## Positioning

The only official home of KS Tirana as a **multi-sport** club, distinct from K.F. Tirana (football). Its claim is breadth and continuity: one white-and-blue identity across 16+ disciplines (team sports, combat sports, athletics, swimming, chess and more), a century of history since 1920, and an Academy feeding the senior teams. Content comes from the club's own archive and people, not stock material.

## Operating Context

- Bilingual: every public page exists in Albanian (`/sq`, default) and English (`/en`).
- Structure mirrors the club's own archive: discipline, then people (coaches, athletes, captains), then photos; group photos link to several people.
- Main public sections: Disciplines, Academy (programs, staff, application), Calendar and results, News/Media, Magazine (Revista), Club (history, management), Partners, Contact, Shop (catalogue only, no online payment).
- Client feedback arrives in Albanian from the club, relayed by the developer; the club's existing website is the reference for history content.
- The client's final design is `docs/KS_TIRANA_WEB_Final .pdf`; the original proposal is `docs/Klubi_Sportiv_TIRANA_Web_Proposal.pdf`.

## Capabilities and Constraints

- **Minors and consent:** many athletes are children. A person appears publicly only after consent is recorded; a photo appears only if every person tagged in it is visible. This rule is enforced in the database and data layer and must never be relaxed for a public deployment.
- **Children's data:** Academy applications contain children's details; admin-only access and an agreed retention period.
- **Host-neutral:** Postgres via `DATABASE_URL`, photos through a storage adapter (local disk, Vercel Blob), SMTP email; it must move from the current Vercel demo to the club's own VPS without code changes.
- **Photos are served from storage, never bundled in the site.**
- **No online checkout:** the shop is a catalogue; orders are confirmed by direct contact.
- **Open / undecided:** admin panel (planned next), backend for forms and the calendar, real calendar/results data (testing data until the backend exists), Academy fees, shop products and prices, final hosting and domain (`kstirana.al`), retention period for applications, which untagged archive photos may be public without consent.

## Brand Commitments

Confirmed as binding by the developer on the client's behalf:

- **Official crest only:** the K.S. Tirana crest ("K.S. TIRANA, EST. 1920", `public/images/ks-tirana-crest.png`, transparent). Never the K.F. Tirana football crest.
- **White and blue ("bardhe e blu")** is the club's color identity.
- **Albanian first, English second** on every page.
- **Official lines, free to use:** "Shtëpia e Kampionëve" and "NE JEMI TIRONA".

## Evidence on Hand

- Photo archive: `D:\KS Tirana WEB` (read-only source; 607 unique photos, 16 disciplines, 98 people), processed into `storage/photos` and the Vercel Blob store.
- Official logo: `public/images/ks-tirana-crest.png`, `public/images/ks-tirana-logo-horizontal.png`.
- Partner logos: `public/images/partners/` (Bashkia Tiranë, Delfino, Geely, Raiffeisen Invest, Selita, Sixt).
- Client data workbook (names, bios, consent): `KS-Tirana-Te-dhenat-per-faqen.xlsx` (sent, answers pending).
- Final design and proposal PDFs in `docs/`.
- **Absent, must not be fabricated:** real news articles, fixtures and results, trophy counts and records, Academy fees, shop prices, testimonials, press contact details, historical facts not taken from the club's own sources. Placeholder or testing data must be labelled as such and replaced before launch.

## Product Principles

1. **The parent's path comes first.** From any page, a parent can find a sport, see who coaches it and apply.
2. **Real club, real people.** Use the club's own photos, names and history; never stock imagery or invented facts.
3. **Protect children by default.** Visibility follows recorded consent, everywhere, without exceptions for demos.
4. **Built to be run by the club.** Every piece of content a visitor sees must be editable by staff in the admin panel.
5. **One club, one identity.** All disciplines share the same crest, colors and visual language, so the breadth reads as one institution.

## Accessibility & Inclusion

- Bilingual (Albanian and English) with Albanian as the default.
- Animations respect the visitor's reduced-motion setting.
- No formal standard (e.g. WCAG level) has been agreed with the client yet.
