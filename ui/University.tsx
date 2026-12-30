import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Search,
  Menu,
  X,
  Languages,
  Check,
  ArrowLeftRight,
} from "lucide-react";
import { Application, Staff } from "../portal";
import { programmes } from "../portal/admissions";
import {
  groups,
  link,
  original,
  when,
  type Props,
  type View,
  type Entry,
} from "./data";
import { CampusGuide, Life, Library } from "./Campus";
import Home, { Finder, Intake } from "./Home";
import translations from "../portal/urdu.json";

function Identity({ ur }: { ur: boolean }) {
  return (
    <a href="/" className="identity">
      <img src="/media/crest.svg" width="60" height="64" alt="" />
      <span>
        {ur ? "فارمن مسلم" : "Forman Muslim"}
        <br />
        {ur ? "کالج یونیورسٹی" : "College University"}
      </span>
    </a>
  );
}

function Header({
  view,
  toggle,
  programme,
}: {
  view: View;
  toggle: () => void;
  programme: string;
}) {
  const { slug, ur, pages, lookup } = view;
  const before =
    original(slug) +
    (slug === "apply" && programme
      ? "?programme=" + encodeURIComponent(programme)
      : "");
  const [compact, setCompact] = useState(
    () => matchMedia("(max-width: 1050px)").matches,
  );
  const [panel, open] = useState(""),
    [mobile, setMobile] = useState(false),
    [query, search] = useState("");
  const ref = useRef<HTMLElement>(null),
    trigger = useRef<HTMLButtonElement>(null),
    dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const query = matchMedia("(max-width: 1050px)");
    function resize() {
      setCompact(query.matches);
      setMobile(false);
      open("");
    }
    function close(e: Event) {
      if (!ref.current?.contains(e.target as Node)) {
        open("");
        setMobile(false);
      }
    }
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") {
        if (trigger.current?.getAttribute("aria-expanded") === "true")
          trigger.current.focus();
        open("");
        setMobile(false);
      }
    }
    document.addEventListener("pointerdown", close);
    document.addEventListener("focusin", close);
    query.addEventListener("change", resize);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("focusin", close);
      query.removeEventListener("change", resize);
      document.removeEventListener("keydown", key);
    };
  }, []);
  const results = query.trim()
    ? pages.filter((p) =>
        (p.title + " " + p.summary + " " + p.slug)
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
      )
    : pages.filter((p) =>
        [
          "fees",
          "programmes",
          "calendar",
          "library",
          "staff",
          "apply",
        ].includes(p.slug),
      );
  const navigation = (
    <nav
      id="primary-navigation"
      aria-label="Primary"
      className={mobile ? "u-links expanded" : "u-links"}
    >
      {groups.map(([en, u, ...links]) => (
        <div key={en}>
          <button
            aria-expanded={panel === en}
            onClick={() => open(panel === en ? "" : en)}
          >
            {ur ? u : en}
            <ChevronDown size={14} />
          </button>
          {panel === en && (
            <div className="u-drop">
              {links.map((s) => (
                <a key={s} href={link(s)}>
                  {lookup[s]?.title || s}
                  <ArrowUpRight size={16} />
                </a>
              ))}
            </div>
          )}
        </div>
      ))}
    </nav>
  );
  return (
    <header ref={ref} className="unav" data-page={slug}>
      <div className="u-bar">
        <div className="u-wrap">
          <nav>
            {[
              ["student-services", "Students", "طلبہ"],
              ["library", "Library", "لائبریری"],
              ["alumni", "Alumni", "سابق طلبہ"],
              ["staff", "Staff portal", "عملے کا پورٹل"],
            ].map(([s, en, u]) => (
              <a key={s} href={link(s)}>
                {ur ? u : en}
              </a>
            ))}
          </nav>
          <div className="u-switches">
            {slug !== "apply" && slug !== "migration" && (
              <button onClick={toggle} lang={ur ? "en" : "ur"}>
                <Languages size={15} />
                {ur ? "English" : "اردو"}
              </button>
            )}
            <div className="u-compare" dir="ltr">
              <a href={before} data-other>
                Before
              </a>
              <span aria-current="true">After</span>
            </div>
          </div>
        </div>
      </div>
      <div className="u-wrap u-mast">
        <Identity ur={ur} />
        {!compact && navigation}
        <div className="u-actions">
          <button
            aria-label="Search"
            onClick={() => {
              dialog.current?.showModal();
              open("");
              setMobile(false);
            }}
          >
            <Search size={22} />
          </button>
          <a className="u-btn pine" href="/apply">
            {ur ? "درخواست دیں" : "Apply now"}
            <ArrowUpRight size={17} />
          </a>
          <button
            ref={trigger}
            aria-controls="primary-navigation"
            className="u-hamb"
            aria-expanded={mobile}
            aria-label="Menu"
            onClick={() => {
              open("");
              setMobile(!mobile);
            }}
          >
            {mobile ? <X /> : <Menu />}
          </button>
        </div>
        {compact && navigation}
      </div>
      <dialog
        ref={dialog}
        aria-label="Search FMCU"
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        <section>
          <div>
            <Search />
            <input
              aria-label="Search university"
              autoFocus
              value={query}
              onChange={(e) => search(e.target.value)}
              placeholder={ur ? "تلاش کریں" : "Search FMCU"}
            />
            <button
              onClick={() => dialog.current?.close()}
              aria-label="Close search"
            >
              <X />
            </button>
          </div>
          <p>{ur ? "نتائج" : query ? "Search results" : "Quick links"}</p>
          {results.length === 0 ? (
            <p>
              {ur
                ? "کوئی نتیجہ نہیں ملا"
                : "No matches. Try a programme name or “fees”."}
            </p>
          ) : (
            results.map((p) => (
              <a key={p.slug} href={link(p.slug)}>
                {p.title}
                <ArrowUpRight size={18} />
              </a>
            ))
          )}
        </section>
      </dialog>
    </header>
  );
}
function Footer({ ur, lookup }: View) {
  return (
    <footer className="u-foot">
      <div className="u-wrap">
        <div>
          <Identity ur={ur} />
          <p>{ur ? "لاہور، پاکستان" : "Lahore, Pakistan"}</p>
        </div>
        {[groups[1], groups[2], groups[4]].map(([en, u, ...links]) => (
          <section key={en}>
            <b>{ur ? u : en}</b>
            {links.map((s) => (
              <a key={s} href={link(s)}>
                {lookup[s]?.title}
              </a>
            ))}
          </section>
        ))}
      </div>
      <div className="u-wrap u-legal">
        <span>
          FMCU ·{" "}
          {ur
            ? "جامعہ کا تصوراتی نمونہ"
            : "University concept by Second Render"}
        </span>
        <a href="/migration">
          <ArrowLeftRight size={16} />
          {ur ? "ویب سائٹ میں کیا بدلا؟" : "What changed on this site?"}
        </a>
      </div>
    </footer>
  );
}
function Article(view: View) {
  const { ur, slug, pages, lookup, originals } = view,
    entry = lookup[slug];
  const section =
    groups.find((g) => g.slice(2).includes(slug)) ||
    (entry.category === "Campus" ? groups[4] : groups[1]);
  const programme = entry.category === "Programme",
    apply =
      programme ||
      ["fees", "scholarships", "admissions", "applications-open"].includes(
        slug,
      );
  const source = originals.find((p) => p.slug === slug)!;
  const related = (
    entry.category === "Intermediate"
      ? ["college", "faculties", "transport", "library"]
      : ["library", "collections", "borrowing"].includes(slug)
        ? ["library", "collections", "borrowing", "archive", "book-fair"]
        : entry.category === "Campus"
          ? [
              "campus-life",
              "sports",
              "badminton",
              "societies",
              "debating",
              "robotics",
              "dining",
              "residences",
              "transport",
              "student-services",
            ]
          : section.slice(2)
  ).filter((s) => s !== slug);
  return (
    <main id="campus-main">
      <div className="u-wrap u-bread">
        <a href="/">{ur ? "مرکزی صفحہ" : "Home"}</a>
        <span>/</span>
        <a href={link(section[2])}>{section[ur ? 1 : 0]}</a>
      </div>
      <div className="u-wrap u-title">
        <div>
          <p className="u-mark">
            {programme
              ? ur
                ? "چار سالہ ڈگری"
                : "Undergraduate · 4 years"
              : when(entry, ur) || (ur ? "لاہور" : "FMCU · Lahore")}
          </p>
          <h1>{entry.title}</h1>
          <p>{entry.summary}</p>
          {apply && (
            <a
              className="u-btn"
              href={
                "/apply" +
                (programme
                  ? "?programme=" + encodeURIComponent(source.title)
                  : "")
              }
            >
              {ur ? "درخواست شروع کریں" : "Start an application"}
              <ArrowUpRight size={18} />
            </a>
          )}
        </div>
        <div className="u-article-photo">
          <img src={"/media/" + entry.image} alt="" />
        </div>
      </div>
      {slug === "library" && <Library {...view} />}
      {slug === "programmes" ? (
        <Finder {...view} />
      ) : (
        <div className="u-wrap u-article">
          <article>
            {entry.body.split(/\n\s*\n/).map((s, i) =>
              programme ? (
                <section className="u-degree" key={i}>
                  <h2>
                    {
                      (ur
                        ? ["نصاب", "داخلے کی شرائط"]
                        : ["What you’ll study", "Entry requirements"])[i]
                    }
                  </h2>
                  <p>{s}</p>
                </section>
              ) : (
                <p key={i}>{s}</p>
              ),
            )}
            {["news", "calendar"].includes(slug) &&
              pages
                .filter((p) => ["News", "Event", "Notice"].includes(p.category))
                .map((p) => (
                  <a className="u-storylink" href={link(p.slug)} key={p.slug}>
                    <small>{when(p, ur)}</small>
                    {p.title}
                    <ArrowRight />
                  </a>
                ))}
            {entry.category === "Intermediate" && (
              <a href="/college" className="u-inline">
                {ur ? "کالج میں داخلہ" : "How to register"}
                <ArrowRight size={16} />
              </a>
            )}
            {["admissions", "faculties"].includes(slug) && (
              <a className="u-inline" href="/programmes">
                {ur ? "تمام پروگرام" : "Browse all programmes"}
                <ArrowRight size={19} />
              </a>
            )}
          </article>
          <aside>
            <h2>{ur ? "متعلقہ صفحات" : "Related pages"}</h2>
            {related.map((s) => (
              <a key={s} href={link(s)}>
                {lookup[s]?.title}
                <ArrowUpRight size={18} />
              </a>
            ))}
          </aside>
        </div>
      )}
      {slug === "college" && <Finder {...view} />}
      {["campus-life", "societies", "sports"].includes(slug) && (
        <Life {...view} />
      )}
      {(programme || slug === "admissions") && <Intake ur={ur} />}
      {["contact", "campus-life", "about", "transport"].includes(slug) && (
        <CampusGuide {...view} />
      )}
    </main>
  );
}
function Migration({ report }: Props) {
  return (
    <main id="campus-main" className="u-wrap u-report">
      <p className="u-mark">FMCU · Website comparison</p>
      <h1>From WordPress to Laravel</h1>
      <p>
        Follow an application through both versions of this fictional
        university. The original stops when a transcript upload is interrupted.
        The rebuilt portal saves progress and resumes from the last completed
        part.
      </p>
      <div className="u-types">
        <a className="u-btn pine" href={original("apply")}>
          Before · WordPress <ArrowUpRight />
        </a>
        <a className="u-btn" href="/apply">
          After · Laravel <ArrowRight />
        </a>
      </div>
      <h2>{report?.verified ? "Verified import" : "Import status"}</h2>
      {report && (
        <>
          <div className="u-counts">
            {[
              [report.pages, "Pages"],
              [report.applications, "Application records"],
              [report.staff, "Staff records"],
            ].map(([n, t]) => (
              <div key={t}>
                <strong>{n}</strong>
                {t}
              </div>
            ))}
          </div>
          <p>
            Imported from {report.source} on{" "}
            {new Date(report.importedAt).toLocaleString("en-GB", {
              timeZone: "Asia/Karachi",
              dateStyle: "long",
              timeStyle: "short",
            })}{" "}
            PKT. Each record was compared with the original export.
          </p>
          {report.paths?.length > 0 && (
            <details>
              <summary>Page paths</summary>
              {report.paths.map((s) => (
                <a
                  className="u-storylink"
                  key={s}
                  href={link(s.replace(/^\//, ""))}
                >
                  <Check size={16} />
                  {s}
                </a>
              ))}
            </details>
          )}
          <details>
            <summary>Application references and staff roles</summary>
            <p>{report.references?.join(" · ")}</p>
            <p>{report.roles?.join(" · ")}</p>
          </details>
        </>
      )}
      <a className="u-inline" href="/staff">
        Review the admissions inbox
        <ArrowRight />
      </a>
    </main>
  );
}
export default function University(props: Props) {
  const { slug, pages: originals } = props;
  const [programme, setProgramme] = useState(() => {
    const choice = new URLSearchParams(location.search).get("programme");
    return choice && programmes.includes(choice) ? choice : "";
  });
  const [ur, setUr] = useState(
    () =>
      localStorage.getItem("fmcu-language") === "ur" &&
      !["staff", "apply", "migration"].includes(slug),
  );
  const pages = ur
    ? originals.map((p) => ({
        ...p,
        ...(translations as Record<string, Partial<Entry>>)[p.slug],
      }))
    : originals;
  const view = {
    slug,
    ur,
    pages,
    originals,
    lookup: Object.fromEntries(pages.map((p) => [p.slug, p])),
  };
  useEffect(() => {
    document.documentElement.lang = ur ? "ur" : "en";
    document.documentElement.dir = ur ? "rtl" : "ltr";
    document.title = (view.lookup[slug]?.title || "Site migration") + " · FMCU";
    function transition(e: MouseEvent) {
      const a = (e.target as Element).closest(
        "a[data-other]",
      ) as HTMLAnchorElement | null;
      if (
        !a ||
        e.defaultPrevented ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey ||
        e.button !== 0 ||
        (a.origin === location.origin &&
          "onpagereveal" in window &&
          "CSSViewTransitionRule" in window) ||
        matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        return;
      e.preventDefault();
      if (document.body.classList.contains("u-depart")) return;
      document.body.classList.add("u-depart");
      setTimeout(() => {
        location.assign(a.href);
        setTimeout(reset, 3000);
      }, 470);
    }
    const reset = () => document.body.classList.remove("u-depart");
    window.addEventListener("pageshow", reset);
    document.addEventListener("click", transition);
    return () => {
      window.removeEventListener("pageshow", reset);
      document.removeEventListener("click", transition);
    };
  }, [slug, ur]);
  if (slug === "staff")
    return (
      <>
        <Staff />
        <div className="u-curtain" aria-hidden="true">
          <img src="/media/crest.svg" alt="" width="80" height="86" />
          FMCU<span>WordPress</span>
        </div>
      </>
    );
  return (
    <>
      <a
        className="u-skip"
        href={slug === "apply" ? "#app-root" : "#campus-main"}
      >
        Skip to content
      </a>
      <Header
        view={view}
        programme={programme}
        toggle={() => {
          localStorage.setItem("fmcu-language", ur ? "en" : "ur");
          setUr(!ur);
        }}
      />
      {slug === "apply" ? (
        <div id="app-root">
          <Application onProgramme={setProgramme} />
        </div>
      ) : slug === "migration" ? (
        <Migration {...props} />
      ) : slug === "home" ? (
        <Home {...view} />
      ) : (
        <Article {...view} />
      )}
      <Footer {...view} />
      <div className="u-curtain" aria-hidden="true">
        <img src="/media/crest.svg" alt="" width="80" height="86" />
        FMCU<span>WordPress</span>
      </div>
    </>
  );
}
