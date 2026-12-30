import { useState, useEffect, useRef } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  GraduationCap,
  BookOpen,
  ScrollText,
  Bell,
  ChevronRight,
  Search,
  ChevronLeft,
  Plus,
} from "lucide-react";
import { CampusGuide, Life } from "./Campus";
import DayBanner from "./DayBanner";
import { link, when, type View } from "./data";

const faculties = [
  ["All programmes", "تمام پروگرام", ""],
  [
    "Computing & Mathematics",
    "کمپیوٹنگ اور ریاضی",
    "bs-computer-science bs-mathematics",
  ],
  ["Science", "سائنس", "bs-physics bs-environmental-science"],
  ["Arts & Social Sciences", "سماجی علوم و فنون", "bs-psychology bs-english"],
  ["Business & Economics", "کاروبار اور معاشیات", "bba bs-economics"],
];
export function Finder({ pages, ur, slug }: View) {
  const [college, choose] = useState(slug === "college");
  const [faculty, pick] = useState(0),
    [term, filter] = useState("");
  const results = pages.filter(
    (p) =>
      p.category === (college ? "Intermediate" : "Programme") &&
      (!faculty || faculties[faculty][2].split(" ").includes(p.slug)) &&
      (p.title + " " + p.slug.replaceAll("-", " "))
        .toLowerCase()
        .includes(term.toLowerCase().trim()),
  );
  return (
    <section className="u-wrap u-find u-section" id="study">
      <div>
        <p className="u-mark">{ur ? "تعلیمی شعبے" : "Academics"}</p>
        <h2>
          {ur
            ? "اپنا پروگرام تلاش کریں"
            : slug === "home"
              ? "Study at FMCU"
              : "Explore by faculty"}
        </h2>
        <div className="study-level" role="group" aria-label="Study level">
          {[false, true].map((isCollege, i) => (
            <button
              type="button"
              key={i}
              aria-pressed={college === isCollege}
              onClick={() => {
                choose(isCollege);
                pick(0);
                filter("");
              }}
            >
              {(ur ? ["یونیورسٹی", "کالج"] : ["University", "College"])[i]}
            </button>
          ))}
        </div>
        <label>
          <Search size={21} />
          <input
            type="search"
            aria-label="Search programmes"
            placeholder={ur ? "پروگرام تلاش کریں" : "Search programmes"}
            value={term}
            onChange={(e) => filter(e.target.value)}
          />
        </label>
        {college ? (
          <div className="college-advice">
            <p>
              {ur
                ? "میٹرک یا او لیول کے بعد دو سال۔ مشرقی دروازے پر کالج ڈیسک میں داخلہ لیں۔"
                : "Two years after Matric or O Levels. Register at the college desk by the east gate."}
            </p>
            {slug !== "college" && (
              <a href="/college" className="u-inline">
                {ur ? "کالج کی تفصیل" : "College registration"}
                <ArrowRight size={17} />
              </a>
            )}
          </div>
        ) : (
          <div className="u-faculties">
            {faculties.map((f, i) => (
              <button
                key={i}
                aria-pressed={i === faculty}
                onClick={() => pick(i)}
              >
                {f[ur ? 1 : 0]} <ChevronRight size={17} />
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="u-results">
        <p aria-live="polite">
          {college
            ? ur
              ? "انٹرمیڈیٹ کے مضامین"
              : "Intermediate · 2 years"
            : ur
              ? "انڈرگریجویٹ پروگرام"
              : "Undergraduate degrees · 4 years"}{" "}
          <span>{results.length}</span>
        </p>
        {results.length === 0 ? (
          <button
            onClick={() => {
              filter("");
              pick(0);
            }}
          >
            {ur
              ? "کوئی نتیجہ نہیں ملا۔ تمام پروگرام دیکھیں"
              : "No matches. Show all programmes"}
          </button>
        ) : (
          results.map((p) => (
            <a key={p.slug} href={link(p.slug)}>
              <span>
                {p.slug === "bba" && !ur
                  ? "Business Administration (BBA)"
                  : p.title}
              </span>
              <ArrowUpRight size={21} />
            </a>
          ))
        )}
      </div>
    </section>
  );
}

function History({ lookup, ur }: View) {
  const [era, change] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLElement>(null);
  // The timeline follows the panel's actual sticky travel, including after rotation.
  useEffect(() => {
    const rail = track.current!;
    const stage = panel.current!;
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
    let frame = 0;
    function update() {
      frame = 0;
      const distance = rail.offsetHeight - stage.offsetHeight;
      if (!distance) return;
      const progress = Math.min(1, Math.max(0, stage.offsetTop / distance));
      rail.style.setProperty("--read", String(progress));
      change(Math.round(progress * 2));
    }
    function scroll() {
      if (!frame && rail.hasAttribute("data-scroll"))
        frame = requestAnimationFrame(update);
    }
    function measure() {
      // With enlarged text, let any excess height scroll past before pinning
      // the year controls. The same inset is used for the date shortcuts.
      rail.style.setProperty("--pin", Math.min(0, innerHeight - stage.offsetHeight) + "px");
      rail.toggleAttribute("data-scroll", motion.matches);
      scroll();
    }
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    motion.addEventListener("change", measure);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", scroll, { passive: true });
    measure();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      motion.removeEventListener("change", measure);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", scroll);
    };
  }, []);
  function choose(i: number) {
    const rail = track.current!;
    const distance = rail.offsetHeight - panel.current!.offsetHeight;
    if (!distance) return change(i);
    const inset = parseFloat(getComputedStyle(panel.current!).top);
    window.scrollBy({
      top: rail.getBoundingClientRect().top - inset + (distance * i) / 2,
      behavior: "smooth",
    });
  }
  const eras = [
    [
      "1926",
      "history-reading",
      "It began with a reading room",
      "ایک کتب خانے سے آغاز",
      lookup.about.body.split("\n")[0],
      "about",
    ],
    [
      "1938",
      "history-hall",
      "The first lecture hall",
      "پہلا لیکچر ہال",
      ur
        ? "اینٹوں سے بنی محرابی راہداری آج بھی کتب خانے کو مرکزی صحن سے ملاتی ہے۔"
        : "The first lecture hall opened beside the garden. Walk through its red brick arcade today and you will come out on the main quadrangle.",
      "contact",
    ],
    [
      "2026",
      "history-fair",
      "The garden fills with books",
      "باغ میں کتاب میلہ",
      ur
        ? "آج طلبہ اسی باغ میں تحقیق کرتے ہیں اور کتاب میلے کا اہتمام کرتے ہیں۔"
        : "A hundred years later, students carry books out into the same garden. Each spring they set up tables under the trees for the literary society’s book fair.",
      "book-fair",
    ],
  ];
  return (
    <div className="history-track" ref={track}>
      <section
        className="u-history"
        id="history"
        ref={panel}
        aria-label={ur ? "ہماری تاریخ" : "Our history"}
      >
        {eras.map(([year, photo], i) => (
          <img
            key={year}
            className={i === era ? "selected" : ""}
            src={"/media/" + photo + ".webp"}
            alt=""
            loading="lazy"
          />
        ))}
        <div className="u-wrap">
          <p className="u-mark">
            {ur ? "جامعہ کے سو سال" : "A century at FMCU"}
          </p>
          <div className="u-era">
            {eras.map((current, i) => (
              <div
                key={current[0]}
                data-current={i === era}
                aria-hidden={i !== era}
                inert={i !== era}
              >
                <strong dir="ltr">{current[0]}</strong>
                <h2>{current[ur ? 3 : 2]}</h2>
                <p>{current[4]}</p>
                <a href={link(current[5])} className="u-inline">
                  {
                    [
                      ur ? "مزید پڑھیں" : "Read our history",
                      ur ? "کیمپس کی سیر" : "Visit the campus",
                      ur ? "کتاب میلہ" : "Explore the book fair",
                    ][i]
                  }{" "}
                  <ArrowRight size={18} />
                </a>
              </div>
            ))}
          </div>
          <div className="u-years" role="group" aria-label="University history">
            {eras.map(([year], i) => (
              <button
                key={year}
                aria-pressed={i === era}
                onClick={() => choose(i)}
              >
                {year}
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export function Intake({ ur }: Pick<View, "ur">) {
  const [chosen, select] = useState(0);
  const steps = [
    [
      "12 Jan",
      "۱۲ جنوری",
      "Applications open",
      "درخواستیں شروع",
      "Choose your degree and check its entry requirements. If your results are pending, you can use your most recent transcript.",
      "اپنی ڈگری منتخب کریں اور داخلے کی شرائط دیکھیں۔ نتائج کے انتظار میں اپنی تازہ ترین ٹرانسکرپٹ استعمال کریں۔",
      "programmes",
      "Find a programme",
      "پروگرام تلاش کریں",
    ],
    [
      "20 Feb",
      "۲۰ فروری",
      "Undergraduate open day",
      "اوپن ڈے",
      "Meet student guides by the clock tower at 10 am. Walk the campus and bring your questions to the financial aid desk.",
      "صبح دس بجے گھنٹہ گھر پر طلبہ رہنماؤں سے ملیں۔ کیمپس کی سیر کریں اور مالی معاونت کے بارے میں سوالات پوچھیں۔",
      "open-day",
      "Plan your visit",
      "دورے کی تفصیل",
    ],
    [
      "15 Jun",
      "۱۵ جون",
      "Financial aid priority date",
      "مالی معاونت کی ترجیحی تاریخ",
      "Have your application reference ready. Speak to the admissions office by 15 June for consideration in the first round of awards.",
      "درخواست کا حوالہ نمبر ساتھ رکھیں اور پہلی فہرست میں شمولیت کے لیے پندرہ جون تک داخلہ دفتر سے رابطہ کریں۔",
      "scholarships",
      "Explore financial aid",
      "مالی معاونت دیکھیں",
    ],
    [
      "30 Jun",
      "۳۰ جون",
      "Application deadline",
      "درخواست کی آخری تاریخ",
      "Submit your transcript and keep your reference number. Check the applicant portal in July for interview invitations and in August for decisions.",
      "ٹرانسکرپٹ جمع کریں اور حوالہ نمبر محفوظ رکھیں۔ انٹرویو کے لیے جولائی میں اور فیصلے کے لیے اگست میں پورٹل دیکھیں۔",
      "apply",
      "Start an application",
      "درخواست دیں",
    ],
  ];
  return (
    <section className="u-intake u-section" aria-labelledby="intake-heading">
      <div className="u-wrap">
        <div>
          <p className="u-mark">{ur ? "خزاں ۲۰۲۷" : "Autumn 2027"}</p>
          <h2 id="intake-heading">
            {ur ? "داخلے کی تیاری" : "Plan your application"}
          </h2>
          <a href="/admissions" className="u-inline">
            {ur ? "داخلے کی تفصیلات" : "Undergraduate admissions"}
            <ArrowRight size={19} />
          </a>
        </div>
        <div className="u-dates">
          {steps.map((step, i) => (
            <div key={step[6]}>
              <button
                type="button"
                aria-expanded={chosen === i}
                aria-controls={"step-" + i}
                onClick={() => select(chosen === i ? -1 : i)}
              >
                <span>{step[ur ? 1 : 0]}</span>
                {step[ur ? 3 : 2]}
                <Plus size={21} />
              </button>
              <div
                id={"step-" + i}
                aria-hidden={chosen !== i}
                className="u-step"
              >
                <div>
                  <p>{step[ur ? 5 : 4]}</p>
                  <a
                    className="u-inline"
                    tabIndex={chosen === i ? 0 : -1}
                    href={link(step[6])}
                  >
                    {step[ur ? 8 : 7]}
                    <ArrowUpRight size={17} />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Home(view: View) {
  const { pages, ur, lookup } = view;
  const main = useRef<HTMLElement>(null);
  const [idx, step] = useState(0);
  const notices = pages
    .filter((p) => p.category === "Notice")
    .sort((a, b) => a.date!.localeCompare(b.date!));
  const notice = notices[idx];
  useEffect(() => {
    const observer = new IntersectionObserver((records) => {
      for (const { target, isIntersecting } of records) {
        if (!isIntersecting) continue;
        target.classList.add("in-view");
        observer.unobserve(target);
      }
    });
    main
      .current!.querySelectorAll(".u-section")
      .forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);
  return (
    <main id="campus-main" ref={main} className="u-home">
      <DayBanner ur={ur} />
      {notice && (
        <div className="u-notices">
          <div className="u-wrap">
            <strong>
              <Bell size={17} />
              {ur ? "اطلاعات" : "Notices"}
            </strong>
            <a key={notice.slug} href={link(notice.slug)} aria-live="polite">
              {notice.slug === "applications-open"
                ? ur
                  ? "خزاں ۲۰۲۷ کے داخلے ۱۲ جنوری سے"
                  : "Autumn 2027 admissions open on 12 January"
                : notice.title}
              <ArrowUpRight size={16} />
            </a>
            <a className="u-all" href="/news">
              {ur ? "سب دیکھیں" : "All notices"}
            </a>
            <button
              aria-label="Previous notice"
              onClick={() => step((idx + notices.length - 1) % notices.length)}
            >
              <ChevronLeft size={19} />
            </button>
            <button
              aria-label="Next notice"
              onClick={() => step((idx + 1) % notices.length)}
            >
              <ChevronRight size={19} />
            </button>
          </div>
        </div>
      )}
      <nav className="u-wrap u-quick" aria-label="University resources">
        {[GraduationCap, ScrollText, CalendarDays, BookOpen].map((Icon, i) => {
          const path = ["admissions", "fees", "calendar", "library"][i];
          return (
            <a key={path} href={link(path)}>
              <Icon />
              {ur
                ? lookup[path].title
                : [
                    "Admissions",
                    "Fees & funding",
                    "Academic calendar",
                    "Library",
                  ][i]}
              <ArrowUpRight />
            </a>
          );
        })}
      </nav>
      <Finder {...view} />
      <Intake ur={ur} />
      <section className="u-focus u-section">
        <figure>
          <img src="/media/lab.webp" alt="" loading="lazy" />
        </figure>
        <div>
          <p className="u-mark">{ur ? "تحقیق" : "Research in Lahore"}</p>
          <h2>
            {ur ? lookup.research.summary : "The air on the walk to school"}
          </h2>
          <p>{lookup["clean-air"].body}</p>
          <a className="u-inline" href="/clean-air">
            {ur ? "تحقیق پڑھیں" : "Inside the project"}
            <ArrowRight size={19} />
          </a>
        </div>
      </section>
      <section className="u-wrap u-bulletin u-section">
        <div>
          <p className="u-mark">
            {ur ? "جامعہ کی خبریں" : "From the university"}
          </p>
          <h2>{ur ? "تازہ خبریں" : "Campus news"}</h2>
          <div className="u-news">
            {pages
              .filter((p) => p.category === "News" && p.slug !== "clean-air")
              .map((p) => (
                <a href={link(p.slug)} key={p.slug}>
                  <img src={"/media/" + p.image} loading="lazy" alt="" />
                  <small>{when(p, ur)}</small>
                  <h3>{p.title}</h3>
                </a>
              ))}
          </div>
        </div>
        <div className="u-events">
          <h2>{ur ? "آنے والی تقریبات" : "Upcoming events"}</h2>
          {pages
            .filter((p) => p.category === "Event")
            .sort((a, b) => a.date!.localeCompare(b.date!))
            .map((p) => (
              <a key={p.slug} href={link(p.slug)}>
                <time>
                  <b>{p.date?.slice(8, 10)}</b>
                  {new Date(p.date!.slice(0, 10) + "T12:00:00").toLocaleString(
                    ur ? "ur-PK" : "en-GB",
                    { month: "short" },
                  )}
                </time>
                <div>
                  {p.title}
                  <small>{p.summary}</small>
                </div>
              </a>
            ))}
          <a className="u-inline" href="/news">
            {ur ? "تمام خبریں" : "All news and events"} <ArrowRight size={17} />
          </a>
        </div>
      </section>
      <Life {...view} />
      <History {...view} />
      <CampusGuide {...view} />
    </main>
  );
}
