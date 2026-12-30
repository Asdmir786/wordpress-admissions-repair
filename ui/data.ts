export type Entry = {
  slug: string;
  title: string;
  summary: string;
  body: string;
  category: string;
  image: string;
  date?: string;
  shelves?: [string, string, string, string][];
};
export type Report = {
  pages: number;
  applications: number;
  staff: number;
  paths: string[];
  references: string[];
  roles: string[];
  verified: boolean;
  importedAt: string;
  source: string;
};
export type Props = { slug: string; pages: Entry[]; report: Report };
export const groups = [
  ["About", "تعارف", "about", "leadership", "directory", "contact"],
  [
    "Academics",
    "تعلیم",
    "programmes",
    "college",
    "faculties",
    "calendar",
    "library",
  ],
  ["Admissions", "داخلے", "admissions", "fees", "scholarships", "apply"],
  ["Research", "تحقیق", "research", "fieldwork", "clean-air", "archive"],
  [
    "Campus life",
    "کیمپس",
    "campus-life",
    "sports",
    "societies",
    "dining",
    "residences",
    "transport",
    "student-services",
  ],
  ["News", "خبریں", "news", "open-day", "public-lecture", "book-fair"],
];
export const link = (slug: string) => (slug === "home" ? "/" : "/" + slug);
export const original = (slug: string) =>
  (import.meta.env.VITE_WORDPRESS_URL || "http://127.0.0.1:4631") +
  link(slug === "migration" ? "home" : slug);
export const when = (p: Entry, ur = false) =>
  p.date
    ? new Date(p.date.slice(0, 10) + "T12:00:00").toLocaleDateString(
        ur ? "ur-PK" : "en-GB",
        { day: "numeric", month: "short", year: "numeric" },
      )
    : "";
export type View = {
  ur: boolean;
  pages: Entry[];
  lookup: Record<string, Entry>;
  slug: string;
  originals: Entry[];
};
