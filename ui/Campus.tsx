import { useState } from "react";
import {
  ArrowRight,
  ArrowLeft,
  ArrowUpRight,
  Clock3,
  Search,
  MapPin,
  Footprints,
} from "lucide-react";
import { link, type View } from "./data";
import "./guide.css";

const activities = [
  [
    "badminton",
    "On the court",
    "کھیل کے میدان میں",
    "Women’s badminton",
    "خواتین کی بیڈمنٹن",
  ],
  [
    "debating",
    "Union Hall",
    "یونین ہال",
    "The Thursday debate",
    "جمعرات کا مباحثہ",
  ],
  [
    "fieldwork",
    "Field course",
    "تعلیمی دورہ",
    "Across the dunes of Cholistan",
    "چولستان کے ٹیلوں میں",
  ],
  [
    "sports",
    "East ground",
    "مشرقی میدان",
    "Football after class",
    "کلاس کے بعد فٹ بال",
  ],
  [
    "robotics",
    "Science block",
    "سائنس بلاک",
    "Build a line-following robot",
    "روبوٹ بنائیں",
  ],
  [
    "dining",
    "Garden Café",
    "گارڈن کیفے",
    "Chai, samosas and jalebi",
    "چائے، سموسے اور جلیبی",
  ],
];
export function Life({ ur, lookup, slug }: View) {
  const stories = activities.filter(([path]) => path !== slug);
  const [idx, show] = useState(0);
  const turn = (n: number) => show((idx + n + stories.length) % stories.length);
  const visible = [0, 1, 2].map(
    (offset) => stories[(idx + offset) % stories.length],
  );
  return (
    <section className="u-life u-section u-wrap" aria-labelledby="life-title">
      <div className="life-heading">
        <div>
          <p className="u-mark">{ur ? "طلبہ کی زندگی" : "Student life"}</p>
          <h2 id="life-title">{ur ? "کلاس کے بعد" : "Beyond the classroom"}</h2>
        </div>
        <div className="life-arrows">
          <button aria-label="Previous activity" onClick={() => turn(-1)}>
            <ArrowLeft />
          </button>
          <button aria-label="Next activity" onClick={() => turn(1)}>
            <ArrowRight />
          </button>
        </div>
      </div>
      <div className="life-stories" aria-live="polite">
        {visible.map(([path, tag, ut, title, uu]) => (
          <a key={path} href={link(path)}>
            <figure>
              <img loading="lazy" src={"/media/" + lookup[path].image} alt="" />
            </figure>
            <span>{ur ? ut : tag}</span>
            <h3>
              {ur ? uu : title}
              <ArrowUpRight size={22} />
            </h3>
          </a>
        ))}
      </div>
    </section>
  );
}

const places = [
  [
    "library",
    "Library",
    "کتب خانہ",
    "reading-room",
    "Follow the brick arcade from the clock tower. The lending desk is inside the first doors on your left. Use the east lawn entrance for step-free access.",
    "گھنٹہ گھر سے محرابوں کے ساتھ ساتھ چلیں۔ بائیں جانب پہلے دروازے پر اجرا کا ڈیسک ہے۔ بغیر سیڑھیوں کے داخلے کے لیے مشرقی لان سے آئیں۔",
    "Weekdays 8 am – 9 pm · Sat 10 am – 5 pm",
    "پیر تا جمعہ ۸ تا ۹، ہفتہ ۱۰ تا ۵",
    "Garden gate",
    "باغ کا دروازہ",
  ],
  [
    "admissions",
    "Admissions",
    "داخلے",
    "campus",
    "Walk towards the clock tower. The undergraduate desk is to the left of the arch, on the ground floor.",
    "گھنٹہ گھر کی طرف جائیں۔ انڈرگریجویٹ دفتر محراب کے بائیں جانب زمینی منزل پر ہے۔",
    "Monday to Friday · 9 am – 4 pm",
    "پیر تا جمعہ صبح ۹ سے شام ۴ بجے",
    "Garden gate",
    "باغ کا دروازہ",
  ],
  [
    "college",
    "College desk",
    "کالج ڈیسک",
    "courtyard",
    "Enter the east wing opposite the bicycle racks. Ask for the Intermediate counter beside the stairs.",
    "سائیکل اسٹینڈ کے سامنے مشرقی عمارت میں داخل ہوں۔ سیڑھیوں کے پاس انٹرمیڈیٹ کاؤنٹر ہے۔",
    "Monday to Friday · 9 am – 2 pm",
    "پیر تا جمعہ صبح ۹ سے دوپہر ۲ بجے",
    "East gate",
    "مشرقی دروازہ",
  ],
  [
    "sports",
    "Sports grounds",
    "میدان",
    "football",
    "Take the path along the pitch to the pavilion. The indoor badminton hall is directly behind it.",
    "میدان کے ساتھ پویلین کی طرف جائیں۔ بیڈمنٹن ہال اس کے پیچھے ہے۔",
    "Football · Tuesday & Thursday at 4 pm",
    "فٹ بال منگل اور جمعرات شام ۴ بجے",
    "East gate",
    "مشرقی دروازہ",
  ],
  [
    "dining",
    "Garden Café",
    "گارڈن کیفے",
    "cafe",
    "Turn right inside the gate for the courtyard counter. For lunch, follow the shaded path to Union Hall.",
    "دروازے سے دائیں مڑ کر صحن کے کاؤنٹر پر جائیں۔ دوپہر کے کھانے کے لیے سایہ دار راستے سے یونین ہال جائیں۔",
    "Teaching days · 7:30 am – 6 pm",
    "تدریسی دن صبح ساڑھے سات سے شام چھ بجے",
    "Garden gate",
    "باغ کا دروازہ",
  ],
];
export function CampusGuide({ ur }: View) {
  const [index, select] = useState(0);
  const place = places[index];
  return (
    <section className="u-guide u-wrap u-section">
      <div className="guide-photo">
        <img
          key={place[3]}
          loading="lazy"
          src={"/media/" + place[3] + ".webp"}
          alt=""
        />
      </div>
      <div>
        <p className="u-mark">{ur ? "کیمپس گائیڈ" : "Visitor guide"}</p>
        <h2>{ur ? "کیمپس میں راستہ تلاش کریں" : "Find your way on campus"}</h2>
        <div
          className="guide-stops"
          role="group"
          aria-label="Campus destinations"
        >
          {places.map((p, i) => (
            <button
              aria-pressed={i === index}
              key={p[0]}
              onClick={() => select(i)}
            >
              {p[ur ? 2 : 1]}
            </button>
          ))}
        </div>
        <div className="guide-info" aria-live="polite" key={index}>
          <strong>
            <Footprints size={19} />
            {ur ? "یہاں سے چلیں" : "Start at the"} {place[ur ? 9 : 8]}
          </strong>
          <p>{place[ur ? 5 : 4]}</p>
          <strong>
            <Clock3 size={18} />
            {place[ur ? 7 : 6]}
          </strong>
          <a href={link(place[0])} className="u-inline">
            {ur
              ? place[2]
              : [
                  "Library catalogue",
                  "Admissions guide",
                  "College registration",
                  "Practice times",
                  "Food and opening hours",
                ][index]}
            <ArrowRight size={17} />
          </a>
        </div>
      </div>
    </section>
  );
}

export function Library({ ur, lookup }: View) {
  const [query, setQuery] = useState("");
  const matches = (lookup.library.shelves ?? []).filter((row) =>
    row.join(" ").toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <section className="u-catalogue u-wrap">
      <div>
        <p className="u-mark">{ur ? "مطالعہ گاہ" : "Main reading room"}</p>
        <h2>{ur ? "اوقات کار" : "Opening hours"}</h2>
        <dl>
          {[
            ["Monday – Friday", "پیر تا جمعہ", "8 am – 9 pm"],
            ["Saturday", "ہفتہ", "10 am – 5 pm"],
            ["Sunday", "اتوار", ur ? "بند" : "Closed"],
          ].map(([en, u, h]) => (
            <div key={en}>
              <dt>{ur ? u : en}</dt>
              <dd dir="ltr">{h}</dd>
            </div>
          ))}
        </dl>
        <a className="u-inline" href="/borrowing">
          {ur ? "کتابوں کا اجرا" : "Borrowing & renewals"}{" "}
          <ArrowRight size={18} />
        </a>
      </div>
      <div>
        <h2>{ur ? "کتاب تلاش کریں" : "Find a book"}</h2>
        <label>
          <Search size={19} />
          <input
            type="search"
            placeholder={
              ur ? "عنوان، مصنف یا شیلف نمبر" : "Title, author or shelf code"
            }
            aria-label="Search reading list"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <p aria-live="polite">
          {ur ? "منتخب کتابیں" : "Selected reading list"} · {matches.length}
        </p>
        <ul tabIndex={0} aria-label="Book locations">
          {matches.map(([title, author, code, shelf]) => (
            <li key={code}>
              <div dir="ltr">
                <b>{title}</b>
                <small>{author}</small>
              </div>
              <div dir="ltr">
                <span>
                  <MapPin size={14} />
                  {shelf}
                </span>
                <small>{code}</small>
              </div>
            </li>
          ))}
          {!matches.length && (
            <li>
              <button onClick={() => setQuery("")}>
                {ur
                  ? "کوئی نتیجہ نہیں، تمام کتب دیکھیں"
                  : "No matches. Show all books"}
              </button>
            </li>
          )}
        </ul>
      </div>
    </section>
  );
}
