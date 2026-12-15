type IconProps = {
  name: IconName;
  className?: string;
};

export type IconName =
  | "ball"
  | "hoop"
  | "volley"
  | "track"
  | "swim"
  | "bike"
  | "menu"
  | "close"
  | "chevronRight"
  | "arrowRight"
  | "calendar"
  | "mail"
  | "phone"
  | "pin"
  | "clock"
  | "instagram"
  | "facebook"
  | "youtube"
  | "shirt"
  | "users"
  | "trophy"
  | "shield"
  | "handshake"
  | "wrestling"
  | "boxing"
  | "sun"
  | "moon"
  | "search"
  | "bag"
  | "download"
  | "play"
  | "camera"
  | "check"
  | "chart"
  | "run"
  | "dots"
  | "arrowLeft"
  | "chevronDown"
  | "linkedin"
  | "weights"
  | "table"
  | "org"
  | "chess"
  | "target"
  | "tennis"
  | "megaphone"
  | "ticket"
  | "whatsapp"
  | "book"
  | "home"
  | "news"
  | "external"
  | "plus"
  | "filter"
  | "key"
  | "karate"
  | "judo"
  | "taekwondo"
  | "mma"
  | "billiards"
  | "pingpong"
  | "logout"
  | "trash"
  | "upload";

const paths: Record<IconName, React.ReactNode> = {
  /* Martial arts and other sports: one symbol per discipline, same 24px / 1.6 stroke line style. */
  karate: (
    <>
      <path d="M3 9.5h18v3.5H3z" />
      <path d="M10 8.5h4v5.5h-4zM10.5 14l-2.2 6M13.5 14l2.2 6" />
    </>
  ),
  judo: (
    <>
      <path d="M8 4 4 7l2 3.5 2-1V20h8V9.5l2 1L20 7l-4-3" />
      <path d="M8 4l4 7 4-7M8 15h8M12 15v2.5" />
    </>
  ),
  taekwondo: (
    <>
      <circle cx="7" cy="4.5" r="1.8" />
      <path d="M7.5 7.3 8.6 13M8.6 13 7 20.5M8.6 13 19.5 8.5M4.8 10.4l5.6-1.7" />
    </>
  ),
  mma: (
    <>
      <path d="M8.5 3h7l5.5 5.5v7L15.5 21h-7L3 15.5v-7z" />
      <path d="M10.3 7.5h3.4l2.8 2.8v3.4l-2.8 2.8h-3.4l-2.8-2.8v-3.4z" />
    </>
  ),
  billiards: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="11" r="3.6" />
      <path d="M12 9.2a.9.9 0 1 1 0 1.8.9.9 0 1 1 0-1.8zm0 1.8a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 1 1 0-2.2z" />
    </>
  ),
  pingpong: (
    <>
      <circle cx="10" cy="10" r="6.2" />
      <path d="m14.4 14.4 1.4 1.4M14.8 17.6l2.8-2.8 3.4 3.4-2.8 2.8z" />
      <circle cx="19" cy="5.5" r="1.6" />
    </>
  ),
  home: <path d="m3 11 9-8 9 8M5 10v10h5v-6h4v6h5V10" />,
  news: <path d="M4 5h16v14H4zM8 9h8M8 13h3m3 0h2m-8 3h3m3 0h2" />,
  external: <path d="M13 5h6v6M19 5l-8 8M19 14v5H5V5h5" />,
  plus: <path d="M12 5v14M5 12h14" />,
  filter: <path d="M4 6h16M7 12h10m-7 6h4" />,
  key: <path d="M15 9h.01M12 13l-8 8v-4l5-5a6 6 0 1 1 3 1z" />,
  logout: <path d="M10 5H5v14h5m3-3 4-4-4-4m-5 4h12" />,
  trash: <path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13m-7 4v5m4-5v5" />,
  upload: <path d="M12 16V5M7 10l5-5 5 5M5 16v4h14v-4" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4" />
    </>
  ),
  moon: <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />,
  ball: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 3v3.2M12 17.8V21M4.5 7.5l2.8 1.6M16.7 14.9l2.8 1.6M4.5 16.5l2.8-1.6M16.7 9.1l2.8-1.6M12 6.2l-3.8 2.8 1.5 4.5h4.6l1.5-4.5z" />
    </>
  ),
  hoop: (
    <>
      <rect x="4" y="3" width="16" height="9" rx="1" />
      <path d="M9.5 6h5v3h-5zM7.5 12h9M8.8 12l1.4 7M15.2 12l-1.4 7M12 12v7M10 16h4" />
    </>
  ),
  volley: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 3c3 2.6 3 15.4 0 18M5.3 7c3.4 1.6 10 1.6 13.4 0M5.3 17c3.4-1.6 10-1.6 13.4 0" />
    </>
  ),
  track: (
    <>
      <ellipse cx="12" cy="12" rx="9" ry="6" />
      <ellipse cx="12" cy="12" rx="5" ry="3.2" />
    </>
  ),
  swim: (
    <>
      <path d="M3 17c1.6 1.2 3.2 1.2 4.8 0 1.6-1.2 3.2-1.2 4.8 0 1.6 1.2 3.2 1.2 4.8 0 1.6-1.2 3.2-1.2 4.6 0" />
      <path d="M7 13 15.5 6l3 3-9 7" />
      <circle cx="16.5" cy="5.2" r="1.3" />
    </>
  ),
  bike: (
    <>
      <circle cx="6" cy="17" r="3.2" />
      <circle cx="18" cy="17" r="3.2" />
      <path d="M6 17 10 9h5l3 8M10 9 8.5 6h-2M10 9l3.5 5h4.5" />
    </>
  ),
  menu: (
    <>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </>
  ),
  close: (
    <>
      <path d="M6 6l12 12M18 6 6 18" />
    </>
  ),
  chevronRight: <path d="M9 6l6 6-6 6" />,
  arrowRight: <path d="M4 12h16M14 6l6 6-6 6" />,
  calendar: (
    <>
      <rect x="4" y="5" width="16" height="15" rx="2" />
      <path d="M4 10h16M8 3v4M16 3v4" />
    </>
  ),
  mail: (
    <>
      <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
      <path d="M4 6.5l8 6.5 8-6.5" />
    </>
  ),
  phone: (
    <path d="M6.5 3.5c1.3 0 2.4.9 2.9 2.2l.6 1.6c.3.8.1 1.7-.5 2.3l-1 1c.9 2 2.5 3.6 4.5 4.5l1-1c.6-.6 1.5-.8 2.3-.5l1.6.6c1.3.5 2.2 1.6 2.2 2.9v1.4c0 1.4-1.3 2.4-2.6 2-6.6-1.9-11.7-7-13.6-13.6-.4-1.3.6-2.6 2-2.6z" />
  ),
  pin: (
    <>
      <path d="M12 21s7-6.3 7-11.5A7 7 0 0 0 5 9.5C5 14.7 12 21 12 21z" />
      <circle cx="12" cy="9.5" r="2.3" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.5 2" />
    </>
  ),
  instagram: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17" cy="7" r="1" fill="currentColor" stroke="none" />
    </>
  ),
  facebook: (
    <path d="M14.5 9.2H17V6.4h-2.5c-2.2 0-3.5 1.4-3.5 3.6v1.6H9v2.8h2v7.1h3v-7.1h2.3l.4-2.8h-2.7v-1.3c0-.7.3-1.1 1.5-1.1z" />
  ),
  youtube: (
    <>
      <rect x="3" y="6" width="18" height="12" rx="3" />
      <path d="M10.5 9.5v5l4.5-2.5z" fill="currentColor" stroke="none" />
    </>
  ),
  shirt: (
    <path d="M8 4 4 7l2 3 2-1v11h8V9l2 1 2-3-4-3-2 1.6c-.6.5-1.4.5-2 0L8 4z" />
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3" />
      <circle cx="17" cy="9.5" r="2.3" />
      <path d="M3.5 20c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5M15 20c.4-2.4 1.8-4 4-4.4" />
    </>
  ),
  trophy: (
    <>
      <path d="M7 4h10v4a5 5 0 0 1-10 0V4z" />
      <path d="M7 5H4.5A2.5 2.5 0 0 0 7 9M17 5h2.5A2.5 2.5 0 0 1 17 9" />
      <path d="M12 13v3M9 20h6M10 16.5h4l.5 3.5h-5z" />
    </>
  ),
  shield: (
    <path d="M12 3.5 19 6v5.5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" />
  ),
  handshake: (
    <path d="M3 12l4-4 3 2 3-2.3L17 10l4-3M7 10l3.3 3.3a1.7 1.7 0 0 0 2.4 0l.1-.1M14 10.5l2.3 2.3a1.6 1.6 0 0 0 2.3 0M9 14l-2.5 2.5a1.6 1.6 0 0 0 0 2.3 1.6 1.6 0 0 0 2.3 0" />
  ),
  wrestling: (
    <>
      <circle cx="7.5" cy="6" r="2" />
      <circle cx="16.5" cy="7.5" r="2" />
      <path d="M6 10c-1.5 1-2 2.5-1.3 4.3L9 20M9.5 9l2 2.5c.8 1 .8 2 0 3l-2 2.3M18.5 11c1.3 1 1.6 2.6.8 4.3L15 20" />
    </>
  ),
  boxing: (
    <>
      <path d="M5 13V8a3 3 0 0 1 3-3v0a3 3 0 0 1 3 3v3" />
      <path d="M11 11V7a2.3 2.3 0 0 1 4.6 0v6.5" />
      <path d="M15.6 10.3a2 2 0 0 1 4 .2v4c0 3.3-2.3 6-6 7l-2 .5-5-3.3a3 3 0 0 1-1.3-2.5V13" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </>
  ),
  bag: (
    <>
      <path d="M5 8h14l-1 12H6L5 8z" />
      <path d="M9 10V7a3 3 0 0 1 6 0v3" />
    </>
  ),
  download: <path d="M12 4v11M7 10.5l5 5 5-5M5 20h14" />,
  play: <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none" />,
  camera: (
    <>
      <path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2.3l1.5-2h5.4l1.5 2h2.3A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z" />
      <circle cx="12" cy="12.8" r="3.3" />
    </>
  ),
  check: <path d="m5.5 12.5 4 4 9-9" />,
  chart: (
    <>
      <path d="M4 20h16" />
      <path d="M6.5 20v-5M11 20v-8M15.5 20V9M20 20V5" />
    </>
  ),
  run: (
    <>
      <circle cx="14.5" cy="4.5" r="1.8" />
      <path d="M8 21l3-6 3 2.5V21M6 12l2.5-3.5 4-1 2.5 3 3 1M11 15l1.5-6.5" />
    </>
  ),
  dots: (
    <>
      <circle cx="5.5" cy="12" r="1.6" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none" />
      <circle cx="18.5" cy="12" r="1.6" fill="currentColor" stroke="none" />
    </>
  ),
  arrowLeft: <path d="M20 12H4M10 6l-6 6 6 6" />,
  chevronDown: <path d="m6 9 6 6 6-6" />,
  linkedin: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="2.5" />
      <path d="M8 10.5V16M8 7.8v.1M11.5 16v-5.5M11.5 13c0-1.6 1-2.6 2.3-2.6s2.2.9 2.2 2.6V16" />
    </>
  ),
  weights: (
    <>
      <path d="M3 12h18" />
      <rect x="5" y="7" width="3" height="10" rx="1" />
      <rect x="16" y="7" width="3" height="10" rx="1" />
    </>
  ),
  table: (
    <>
      <path d="M3 10h18l-2 3H5z" />
      <path d="M7 13v6M17 13v6M12 4v6" />
    </>
  ),
  org: (
    <>
      <rect x="9" y="3.5" width="6" height="4.5" rx="1" />
      <rect x="3" y="16" width="6" height="4.5" rx="1" />
      <rect x="15" y="16" width="6" height="4.5" rx="1" />
      <path d="M12 8v4M6 16v-4h12v4" />
    </>
  ),
  chess: (
    <>
      <circle cx="12" cy="6" r="2.5" />
      <path d="M10 8.5 9 14h6l-1-5.5M8 14h8l1 3H7zM6 20h12" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
    </>
  ),
  tennis: (
    <>
      <ellipse cx="9.5" cy="9.5" rx="5.5" ry="6.5" transform="rotate(-45 9.5 9.5)" />
      <path d="M13.5 13.5 20 20M7 7l5 5M12 7l-5 5" />
      <circle cx="18.5" cy="6" r="1.8" />
    </>
  ),
  megaphone: (
    <>
      <path d="M3 10v4a1 1 0 0 0 1 1h3l6 4V5L7 9H4a1 1 0 0 0-1 1z" />
      <path d="M16.5 8.5a5 5 0 0 1 0 7" />
      <path d="M19 6a8.5 8.5 0 0 1 0 12" />
    </>
  ),
  ticket: (
    <>
      <path d="M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4z" />
      <path d="M14 7v10" strokeDasharray="2 2" />
    </>
  ),
  whatsapp: (
    <>
      <path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z" />
      <path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.6-2-1-1 .8a5 5 0 0 1-2.7-2.7l.8-1-1-2z" fill="currentColor" stroke="none" />
    </>
  ),
  book: (
    <>
      <path d="M12 6c-2-1.5-5-2-8-1.5v14c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-14c-3-.5-6 0-8 1.5z" />
      <path d="M12 6v14" />
    </>
  ),
};

export function Icon({ name, className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}
