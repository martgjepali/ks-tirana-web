import "server-only";
import { BOOKING_STATUSES, ENTRY_KINDS, FIXTURE_STATUSES, HISTORY_KINDS, NEWS_CATEGORIES, PRODUCT_CATEGORIES, PROJECT_KINDS, ROLES } from "./lookups";

export type Options = { value: string | number; label: string }[];
type FieldKind = "text" | "textarea" | "number" | "datetime" | "check" | "select" | "slug" | "sizes" | "url" | "photo" | "portrait" | "image";
export type FieldSpec = {
  key: string;
  label: string;
  kind?: FieldKind;
  required?: boolean;
  initial?: string | number | boolean;
  options?: Options | "disciplines" | "coaches" | "fixtures";
  pair?: boolean;
  min?: number;
  max?: number;
  hint?: string;
  upload?: boolean;
  scoped?: boolean;
};

type Column = { key: string; label: string; kind?: "published" | "date" | "news" | "status" | "thumb"; options?: Options };
export type Section = {
  title: string;
  singular: string;
  table: string;
  name: string;
  fields: FieldSpec[];
  columns: Column[];
  list: string;
  inbox?: { fields: Column[] };
  filters?: ("discipline" | "search" | "status")[];
  /** Column values every row of this section has (a filtered view of a shared table). */
  fixed?: Record<string, string>;
};

export const APPLICATION_STATUSES = [
  { value: "new", label: "I ri" },
  { value: "contacted", label: "Kontaktuar" },
  { value: "accepted", label: "Pranuar" },
  { value: "rejected", label: "Refuzuar" },
  { value: "archived", label: "Arkivuar" },
];

export const MESSAGE_STATUSES = [
  { value: "new", label: "I ri" },
  { value: "read", label: "Lexuar" },
  { value: "replied", label: "Përgjigjur" },
  { value: "archived", label: "Arkivuar" },
];

const slug: FieldSpec = { key: "slug", label: "Adresa (slug)", kind: "slug", hint: "Për një adresë automatike, lëreni bosh." };
const order: FieldSpec = { key: "sort_order", label: "Rendi", kind: "number", initial: 0 };
const published = (initial = false): FieldSpec => ({ key: "is_published", label: "Publikuar", kind: "check", initial });
const publication: Column = { key: "is_published", label: "Publikimi", kind: "published" };
const discipline = (required = true): FieldSpec => ({ key: "discipline_id", label: "Disiplina", kind: "select", options: "disciplines", required });
const disciplineColumn: Column = { key: "discipline", label: "Disiplina" };
const pair = (key: string, label: string, required = false, kind: FieldKind = "textarea"): FieldSpec => ({ key, label, pair: true, kind, required });
const status = (options: Options): FieldSpec => ({ key: "status", label: "Statusi", kind: "select", required: true, initial: options[0].value, options });
const statusColumn = (options: Options): Column => ({ key: "status", label: "Statusi", kind: "status", options });
const time = (key: string) => `to_char(t.${key} AT TIME ZONE 'Europe/Tirane', 'YYYY-MM-DD"T"HH24:MI')`;
const withDiscipline = "LEFT JOIN disciplines d ON d.id = t.discipline_id";

const sections: Record<string, Section> = {
  lajme: {
    title: "Lajmet", singular: "Lajm", table: "news", name: "title_sq",
    fields: [
      pair("title", "Titulli", true, "text"), slug,
      { key: "category", label: "Kategoria", kind: "select", options: NEWS_CATEGORIES, initial: "lajm", required: true },
      discipline(false), { key: "published_at", label: "Publikimi (ora e Tiranës)", kind: "datetime", hint: "Lëreni bosh për ta mbajtur si draft." },
      pair("excerpt", "Përmbledhja"), pair("body", "Artikulli"),
      { key: "cover_photo_id", label: "Fotoja e kopertinës", kind: "photo", upload: true },
    ],
    columns: [{ key: "title_sq", label: "Titulli" }, disciplineColumn, { key: "published_at", label: "Publikimi", kind: "news" }],
    list: `SELECT t.id, t.title_sq, t.published_at, d.name_sq AS discipline FROM news t ${withDiscipline} ORDER BY t.updated_at DESC, t.id DESC`,
  },
  ndeshjet: {
    title: "Ndeshjet & kalendari", singular: "Aktivitet", table: "fixtures", name: "entry_name",
    fields: [
      discipline(), { key: "opponent", label: "Kundërshtari (për ndeshje)", hint: "P.sh. KS Teuta. Lëreni bosh për një garë pa kundërshtar." },
      { key: "event_name", label: "Emri i garës (pa kundërshtar)", hint: "P.sh. Kampionati Kombëtar i Notit. Për ndeshjet, përdorni \"Kundërshtari\"." },
      { key: "starts_at", label: "Data dhe ora (Tiranë)", kind: "datetime", required: true }, status(FIXTURE_STATUSES),
      { key: "venue", label: "Vendi" }, { key: "competition", label: "Gara" },
      { key: "score_for", label: "Pikët e Tiranës", kind: "number", min: 0, max: 32767, hint: "Vetëm kur ndeshja ka përfunduar." },
      { key: "score_against", label: "Pikët e kundërshtarit", kind: "number", min: 0, max: 32767, hint: "Vetëm kur ndeshja ka përfunduar." },
      pair("notes", "Shënime ose rezultat i garës"),
      { key: "is_home", label: "Në ambientet tona / KS Tirana pritës ose organizator", kind: "check", initial: true, hint: "Kalendari publik shfaq vetëm këto aktivitete. Hiqeni për ndeshjet në fushë të kundërshtarit." },
      { key: "opponent_logo_url", label: "Logoja e kundërshtarit", kind: "image", hint: "Opsionale. Pa logo shfaqet një fanellë." },
      { key: "entry", label: "Hyrja", kind: "select", options: ENTRY_KINDS, hint: "\"Hyrje e lirë\" shfaq etiketën Hyrje e lirë / Free Entry." },
      pair("entry_info", "Informacion mbi hyrjen", false, "text"),
      { key: "tickets_enabled", label: "Rezervimi i biletave në faqe", kind: "check", hint: "Shfaq butonin \"Rezervo biletën\" te kalendari dhe në faqen kryesore." },
      { key: "ticket_capacity", label: "Kapaciteti (numri i biletave)", kind: "number", min: 1, max: 100000, hint: "I detyrueshëm kur rezervimi është aktiv. Kur mbushet, butoni shfaq \"Biletat u rezervuan\"." },
      { key: "ticket_max_per_booking", label: "Bileta maksimale për rezervim", kind: "number", min: 1, max: 20, initial: 4 },
      { key: "ticket_url", label: "Lidhje e sistemit të biletave (opsionale)", kind: "url", hint: "Nëse klubi përdor një sistem të jashtëm biletash, butoni çon aty." },
    ],
    columns: [{ key: "entry_name", label: "Aktiviteti" }, disciplineColumn, { key: "starts_at", label: "Data", kind: "date" }, { key: "score", label: "Rezultati" }, statusColumn(FIXTURE_STATUSES)],
    list: `SELECT t.id, coalesce(t.event_name, t.opponent) AS entry_name, t.starts_at, t.status, d.name_sq AS discipline,
      CASE WHEN t.score_for IS NOT NULL THEN concat(t.score_for, ' : ', t.score_against) END AS score
      FROM fixtures t ${withDiscipline} ORDER BY t.starts_at DESC, t.id DESC`,
  },
  rezervimet: {
    title: "Rezervimet e biletave", singular: "Rezervim", table: "ticket_bookings", name: "name",
    fields: [status(BOOKING_STATUSES), { key: "staff_notes", label: "Shënime të stafit", kind: "textarea" }],
    columns: [{ key: "name", label: "Emri" }, { key: "event", label: "Aktiviteti" }, { key: "quantity", label: "Bileta" }, { key: "created_at", label: "Rezervuar më", kind: "date" }, statusColumn(BOOKING_STATUSES)],
    inbox: { fields: [
      { key: "code", label: "Kodi i rezervimit" }, { key: "event", label: "Aktiviteti" }, { key: "quantity", label: "Numri i biletave" },
      { key: "email", label: "Email" }, { key: "phone", label: "Telefoni" },
    ] },
    filters: ["status", "search"],
    list: `SELECT t.id, t.name, t.quantity, t.status, t.created_at,
      concat(to_char(f.starts_at AT TIME ZONE 'Europe/Tirane', 'DD.MM HH24:MI'), ' · ', coalesce(f.event_name, 'KS Tirana – ' || f.opponent)) AS event
      FROM ticket_bookings t JOIN fixtures f ON f.id = t.fixture_id
      WHERE ($2::text IS NULL OR t.status::text = $2)
        AND ($1 = '' OR t.name ILIKE '%' || $1 || '%' OR t.code ILIKE '%' || $1 || '%' OR t.email ILIKE '%' || $1 || '%' OR coalesce(f.event_name, f.opponent) ILIKE '%' || $1 || '%')
      ORDER BY f.starts_at DESC, t.created_at DESC`,
  },
  slideshow: {
    title: "Slideshow i faqes kryesore", singular: "Slajd", table: "hero_slides", name: "title_sq",
    fields: [
      pair("title", "Titulli (i madh)", true, "text"), pair("subtitle", "Nëntitulli", false, "text"),
      pair("tagline", "Slogani", false, "text"), pair("body", "Përshkrimi"),
      { key: "photo_id", label: "Fotoja panoramike", kind: "photo", upload: true, hint: "Ngarkoni një foto të re ose zgjidhni një nga biblioteka. Më mirë horizontale, të paktën 2000 px e gjerë." },
      pair("cta1_label", "Butoni 1: teksti", false, "text"),
      { key: "cta1_href", label: "Butoni 1: lidhja", hint: "P.sh. /sportet, /kalendari, /akademia/apliko ose https://…" },
      pair("cta2_label", "Butoni 2: teksti", false, "text"),
      { key: "cta2_href", label: "Butoni 2: lidhja", hint: "Lëreni bosh për një buton të vetëm." },
      order, published(true),
    ],
    columns: [{ key: "title_sq", label: "Titulli" }, { key: "photo", label: "Fotoja", kind: "thumb" }, { key: "sort_order", label: "Rendi" }, publication],
    list: `SELECT t.id, t.title_sq, ph.storage_key AS photo, t.sort_order, t.is_published
      FROM hero_slides t LEFT JOIN photos ph ON ph.id = t.photo_id ORDER BY t.sort_order, t.id`,
  },
  karuseli: {
    title: "Karuseli i historisë në faqen kryesore", singular: "Foto e karuselit", table: "home_gallery", name: "caption_sq",
    fields: [
      { key: "photo_id", label: "Fotoja", kind: "photo", upload: true, hint: "Ngarkoni një foto të re ose zgjidhni një nga biblioteka." },
      pair("caption", "Përshkrimi i fotos", false, "text"),
      order, published(true),
    ],
    columns: [{ key: "photo", label: "Fotoja", kind: "thumb" }, { key: "caption_sq", label: "Përshkrimi" }, { key: "sort_order", label: "Rendi" }, publication],
    list: `SELECT t.id, ph.storage_key AS photo, t.caption_sq, t.sort_order, t.is_published
      FROM home_gallery t LEFT JOIN photos ph ON ph.id = t.photo_id ORDER BY t.sort_order, t.id`,
  },
  popup: {
    title: "Pop-up promocional", singular: "Pop-up", table: "promo_popups", name: "title_sq",
    fields: [
      pair("title", "Titulli", true, "text"), pair("body", "Përshkrimi i shkurtër"),
      { key: "image_url", label: "Imazhi ose posteri", kind: "image" },
      { key: "fixture_id", label: "Lidhur me aktivitetin e kalendarit", kind: "select", options: "fixtures", hint: "Data, ora dhe vendi merren nga aktiviteti; pop-up fiket vetë kur aktiviteti fillon." },
      { key: "event_at", label: "Data dhe ora e eventit", kind: "datetime", hint: "Vetëm kur nuk lidhet me kalendarin." },
      { key: "venue", label: "Vendi" },
      pair("cta_label", "Teksti i butonit", false, "text"),
      { key: "cta_href", label: "Lidhja e butonit", hint: "P.sh. /akademia/apliko. Bosh: çon te aktiviteti në kalendar." },
      { key: "starts_at", label: "Shfaqet nga (ora e Tiranës)", kind: "datetime", hint: "Bosh: menjëherë." },
      { key: "ends_at", label: "Shfaqet deri më (ora e Tiranës)", kind: "datetime", hint: "Bosh: deri sa të çaktivizohet ose të fillojë eventi." },
      { key: "is_published", label: "Aktiv", kind: "check" },
    ],
    columns: [{ key: "title_sq", label: "Titulli" }, { key: "period", label: "Periudha" }, publication],
    list: `SELECT t.id, t.title_sq, t.is_published,
      concat(coalesce(to_char(t.starts_at AT TIME ZONE 'Europe/Tirane', 'DD.MM.YYYY HH24:MI'), 'tani'), ' – ', coalesce(to_char(t.ends_at AT TIME ZONE 'Europe/Tirane', 'DD.MM.YYYY HH24:MI'), '…')) AS period
      FROM promo_popups t ORDER BY t.updated_at DESC`,
  },
  disiplinat: {
    title: "Disiplinat", singular: "Disiplinë", table: "disciplines", name: "name_sq",
    fields: [
      pair("name", "Emri", true, "text"), slug, { key: "venue", label: "Ambienti / palestra" },
      pair("description", "Përshkrimi"), pair("age_groups", "Grupmoshat"), pair("schedule", "Orari"),
      pair("achievements", "Arritjet"), order, published(),
      { key: "cover_photo_id", label: "Fotoja e kopertinës", kind: "photo", scoped: true },
    ],
    columns: [{ key: "name_sq", label: "Disiplina" }, { key: "sort_order", label: "Rendi" }, publication],
    list: "SELECT t.id, t.name_sq, t.sort_order, t.is_published FROM disciplines t ORDER BY t.sort_order, t.name_sq, t.id",
  },
  personat: {
    title: "Sportistët & stafi", singular: "Person", table: "people", name: "full_name",
    fields: [
      { key: "full_name", label: "Emri i plotë", required: true }, discipline(), slug,
      { key: "role", label: "Roli", kind: "select", options: ROLES, required: true, initial: "athlete" },
      { key: "position", label: "Pozicioni / titulli në staf" },
      { key: "shirt_number", label: "Numri i fanellës", kind: "number", min: 0, max: 999 },
      { key: "birth_year", label: "Viti i lindjes", kind: "number", min: 1900, max: 2100 },
      { key: "nationality", label: "Shtetësia" }, pair("bio", "Biografia"), pair("achievements", "Arritjet"),
      order, { key: "is_captain", label: "Kapiten/e", kind: "check" },
      { key: "is_minor", label: "I/e mitur", kind: "check" },
      { key: "consent_confirmed", label: "Pëlqimi është konfirmuar", kind: "check", hint: "I detyrueshëm për publikimin e profilit." },
      { key: "consent_note", label: "Shënime për pëlqimin", kind: "textarea" }, published(),
      { key: "portrait_photo_id", label: "Portreti", kind: "portrait" },
    ],
    columns: [{ key: "full_name", label: "Personi" }, disciplineColumn, { key: "role", label: "Roli", options: ROLES }, publication],
    filters: ["discipline", "search"],
    list: `SELECT t.id, t.full_name, t.role, t.is_published, d.name_sq AS discipline
      FROM people t ${withDiscipline}
      WHERE ($1::int IS NULL OR t.discipline_id = $1) AND ($2 = '' OR t.full_name ILIKE '%' || $2 || '%')
      ORDER BY t.full_name, t.id`,
  },
  akademia: {
    title: "Programet e Akademisë", singular: "Program", table: "academy_programs", name: "name_sq",
    fields: [
      pair("name", "Emri", true, "text"), discipline(), slug, pair("description", "Përshkrimi"),
      { key: "age_min", label: "Mosha minimale", kind: "number", min: 3, max: 25 },
      { key: "age_max", label: "Mosha maksimale", kind: "number", min: 3, max: 25 }, pair("schedule", "Orari"),
      { key: "venue", label: "Vendi i stërvitjes" },
      { key: "coach_person_id", label: "Trajneri", kind: "select", options: "coaches" },
      { key: "fee_text", label: "Tarifa" }, order, published(),
    ],
    columns: [{ key: "name_sq", label: "Programi" }, disciplineColumn, publication],
    list: `SELECT t.id, t.name_sq, t.is_published, d.name_sq AS discipline FROM academy_programs t ${withDiscipline} ORDER BY t.sort_order, t.id`,
  },
  "stafi-akademise": {
    title: "Stafi i Akademisë", singular: "Anëtar i stafit", table: "academy_staff", name: "full_name",
    fields: [
      { key: "full_name", label: "Emri i plotë", required: true },
      pair("role", "Roli në Akademi", false, "text"), discipline(false), pair("bio", "Biografia e shkurtër"),
      { key: "photo_url", label: "Fotoja", kind: "image", hint: "Portret vertikal. Pa foto shfaqet një ikonë." },
      order, published(),
    ],
    columns: [{ key: "full_name", label: "Emri" }, disciplineColumn, publication],
    list: `SELECT t.id, t.full_name, t.is_published, d.name_sq AS discipline FROM academy_staff t ${withDiscipline} ORDER BY t.sort_order, t.full_name, t.id`,
  },
  aplikimet: {
    title: "Aplikimet në Akademi", singular: "Aplikim", table: "academy_applications", name: "child_name",
    fields: [status(APPLICATION_STATUSES), { key: "staff_notes", label: "Shënime të stafit", kind: "textarea" }],
    columns: [{ key: "child_name", label: "Fëmija" }, { key: "parent_name", label: "Prindi" }, { key: "created_at", label: "Marrë më", kind: "date" }, statusColumn(APPLICATION_STATUSES)],
    inbox: { fields: [
      { key: "parent_name", label: "Prindi" }, { key: "birth_year", label: "Viti i lindjes" },
      { key: "email", label: "Email" }, { key: "phone", label: "Telefoni" },
      disciplineColumn, { key: "programme", label: "Programi" }, { key: "notes", label: "Shënimet e aplikimit" },
    ] },
    filters: ["status"],
    list: "SELECT t.id, t.child_name, t.parent_name, t.status, t.created_at FROM academy_applications t WHERE ($1::text IS NULL OR t.status::text = $1) ORDER BY t.created_at DESC, t.id DESC",
  },
  mesazhet: {
    title: "Mesazhet", singular: "Mesazh", table: "contact_messages", name: "name",
    fields: [status(MESSAGE_STATUSES), { key: "staff_notes", label: "Shënime të stafit", kind: "textarea" }],
    columns: [{ key: "name", label: "Dërguesi" }, { key: "subject", label: "Subjekti" }, { key: "created_at", label: "Marrë më", kind: "date" }, statusColumn(MESSAGE_STATUSES)],
    inbox: { fields: [{ key: "email", label: "Email" }, { key: "subject", label: "Subjekti" }, { key: "message", label: "Mesazhi" }] },
    filters: ["status"],
    list: "SELECT t.id, t.name, t.subject, t.status, t.created_at FROM contact_messages t WHERE ($1::text IS NULL OR t.status::text = $1) ORDER BY t.created_at DESC, t.id DESC",
  },
  produktet: {
    title: "Produktet", singular: "Produkt", table: "products", name: "name_sq",
    fields: [
      pair("name", "Emri", true, "text"), slug,
      { key: "category", label: "Kategoria", kind: "select", options: PRODUCT_CATEGORIES, initial: "fanella", required: true },
      pair("description", "Përshkrimi"), { key: "price_lek", label: "Çmimi në lekë", kind: "number", min: 0, hint: "Lëreni bosh nëse çmimi jepet në klub." },
      { key: "sizes", label: "Masat", kind: "sizes", hint: "Ndajini me presje, p.sh. S, M, L." },
      { key: "photo_id", label: "Fotoja e produktit", kind: "photo", upload: true }, order,
      { key: "in_stock", label: "Në gjendje", kind: "check", initial: true }, published(),
    ],
    columns: [{ key: "name_sq", label: "Produkti" }, { key: "category", label: "Kategoria", options: PRODUCT_CATEGORIES }, { key: "price_lek", label: "Çmimi (lekë)" }, publication],
    list: "SELECT t.id, t.name_sq, t.price_lek, t.category, t.is_published FROM products t ORDER BY t.sort_order, t.id",
  },
  partneret: {
    title: "Partnerët & sponsorët", singular: "Partner", table: "partners", name: "name",
    fields: [
      { key: "name", label: "Emri", required: true }, { key: "website", label: "Faqja e internetit", kind: "url" },
      { key: "logo_url", label: "Logoja", kind: "image", required: true },
      { key: "is_main_supporter", label: "Mbështetësi kryesor", kind: "check", hint: "Faqja shfaq një mbështetës kryesor. Nëse ka disa, përdoret i pari sipas rendit." },
      { key: "is_international", label: "Pjesë e rrjetit ndërkombëtar", kind: "check" },
      order, published(true),
    ],
    columns: [{ key: "name", label: "Partneri" }, { key: "sort_order", label: "Rendi" }, publication],
    list: "SELECT t.id, t.name, t.sort_order, t.is_published FROM partners t ORDER BY t.sort_order, t.id",
  },
  historia: {
    title: "Historia Bardheblu: kronologjia, trofetë, legjendat", singular: "Hyrje historike", table: "history_entries", name: "title_sq",
    fields: [
      { key: "kind", label: "Lloji", kind: "select", options: HISTORY_KINDS, initial: "milestone", required: true },
      { key: "year_label", label: "Viti / periudha", hint: "P.sh. 1920 ose 1952–1963. Te legjendat: disiplina." },
      { key: "sort_year", label: "Viti për renditjen", kind: "number", min: 1800, max: 2100, hint: "Kronologjia renditet sipas këtij viti." },
      pair("title", "Titulli / emri", true, "text"), pair("body", "Përshkrimi"), discipline(false),
      { key: "image_url", label: "Foto arkivore", kind: "image", hint: "Për lloji \"Foto arkivore\": përshkrimi shfaqet poshtë fotos." },
      { key: "source", label: "Burimi", hint: "Nga vjen informacioni, p.sh. arkivi i klubit." },
      order, published(true),
    ],
    columns: [{ key: "title_sq", label: "Titulli" }, { key: "kind", label: "Lloji", options: HISTORY_KINDS }, { key: "year_label", label: "Viti" }, publication],
    list: "SELECT t.id, t.title_sq, t.kind, t.year_label, t.is_published FROM history_entries t ORDER BY t.kind, t.sort_year NULLS LAST, t.sort_order, t.id",
  },
  "fotot-historike": {
    title: "Fotot historike", singular: "Foto historike", table: "history_entries", name: "title_sq", fixed: { kind: "archive" },
    fields: [
      { key: "image_url", label: "Fotoja historike", kind: "image", required: true, hint: "JPG ose PNG. Shfaqet bardhezi në faqen Historia dhe në karuselin e historisë në faqen kryesore." },
      { key: "year_label", label: "Viti / periudha", required: true, hint: "P.sh. 1937 ose 1952–1963." },
      { key: "sort_year", label: "Viti për renditjen", kind: "number", min: 1800, max: 2100, hint: "Fotot renditen sipas këtij viti." },
      pair("title", "Titulli", true, "text"), pair("body", "Përshkrimi (opsional)"),
      { key: "source", label: "Burimi", hint: "P.sh. arkivi i klubit." },
      order, published(true),
    ],
    columns: [{ key: "image_url", label: "Fotoja", kind: "thumb" }, { key: "title_sq", label: "Titulli" }, { key: "year_label", label: "Viti" }, publication],
    list: "SELECT t.id, t.image_url, t.title_sq, t.year_label, t.is_published FROM history_entries t WHERE t.kind = 'archive' ORDER BY t.sort_year NULLS LAST, t.sort_order, t.id",
  },
  projektet: {
    title: "Marrëdhëniet ndërkombëtare & projektet", singular: "Projekt", table: "projects", name: "title_sq",
    fields: [
      { key: "kind", label: "Lloji", kind: "select", options: PROJECT_KINDS, initial: "project", required: true },
      pair("title", "Titulli", true, "text"), slug,
      { key: "partner", label: "Partneri / organizata" }, { key: "country", label: "Vendi" },
      pair("period", "Periudha", false, "text"), pair("summary", "Përmbledhja"), pair("body", "Përshkrimi i plotë"),
      { key: "image_url", label: "Fotoja", kind: "image" }, { key: "link_url", label: "Lidhje e jashtme", kind: "url" },
      order, published(),
    ],
    columns: [{ key: "title_sq", label: "Titulli" }, { key: "kind", label: "Lloji", options: PROJECT_KINDS }, publication],
    list: "SELECT t.id, t.title_sq, t.kind, t.is_published FROM projects t ORDER BY t.sort_order, t.id",
  },
  revista: {
    title: "Revista", singular: "Numër i revistës", table: "magazine_issues", name: "number",
    fields: [
      { key: "number", label: "Numri", kind: "number", required: true, min: 1 },
      pair("date", "Data e botimit", false, "text"), { key: "cover_url", label: "Kopertina", kind: "image", required: true },
      published(),
    ],
    columns: [{ key: "number", label: "Numri" }, { key: "date_sq", label: "Data e botimit" }, publication],
    list: "SELECT t.id, t.number, t.date_sq, t.is_published FROM magazine_issues t ORDER BY t.number DESC",
  },
};

export const getSection = (key: string) => Object.hasOwn(sections, key) ? sections[key] : undefined;

export function detailSql(section: Section) {
  const times = section.fields.filter((f) => f.kind === "datetime").map((f) => `${time(f.key)} AS ${f.key}`);
  const extras = section.table === "academy_applications" ? [
    "d.name_sq AS discipline", "a.name_sq AS programme",
  ] : section.table === "fixtures" ? ["coalesce(t.event_name, t.opponent) AS entry_name"]
    : section.table === "ticket_bookings" ? [`concat(to_char(f.starts_at AT TIME ZONE 'Europe/Tirane', 'DD.MM.YYYY HH24:MI'), ' · ', coalesce(f.event_name, 'KS Tirana – ' || f.opponent)) AS event`] : [];
  const join = section.table === "academy_applications" ? `${withDiscipline} LEFT JOIN academy_programs a ON a.id = t.program_id`
    : section.table === "ticket_bookings" ? "JOIN fixtures f ON f.id = t.fixture_id" : "";
  // Constants from this file (e.g. kind = 'archive'), never user input.
  const fixed = Object.entries(section.fixed ?? {}).map(([key, value]) => ` AND t.${key} = '${value}'`).join("");
  return `SELECT ${["t.*", ...times, ...extras].join(", ")} FROM ${section.table} t ${join} WHERE t.id = $1${fixed}`;
}
