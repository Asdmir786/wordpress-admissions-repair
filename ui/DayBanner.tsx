import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { link, type View } from "./data";

type Copy = {
  label: string;
  place: string;
  title: [string, string];
  caption: string;
  action: string;
  more: string;
};
type Chapter = {
  key: string;
  time: string;
  path: string;
  second: string;
  en: Copy;
  ur: Copy;
};

const chapters: Chapter[] = [
  {
    key: "arrival",
    time: "8:15 am",
    path: "programmes",
    second: "admissions",
    en: {
      label: "Study at FMCU",
      place: "Lahore, Pakistan",
      title: ["A day at", "FMCU."],
      caption:
        "The first bell is still fifteen minutes away. Students cross the quad on their way to college and university classes.",
      action: "Explore programmes",
      more: "Admissions",
    },
    ur: {
      label: "تعلیم",
      place: "لاہور، پاکستان",
      title: ["ایف ایم سی یو", "کا ایک دن"],
      caption:
        "صبح کالج اور یونیورسٹی کے طلبہ پہلی کلاس کے لیے محرابی راہداری سے گزرتے ہیں۔",
      action: "پروگرام دیکھیں",
      more: "داخلے",
    },
  },
  {
    key: "air",
    time: "10:30 am",
    path: "clean-air",
    second: "research",
    en: {
      label: "Research",
      place: "Science block",
      title: ["A closer look", "at Lahore’s air."],
      caption:
        "The morning rush has cleared. Outside the science block, students compare the air along two routes to school.",
      action: "Read the field notes",
      more: "Research",
    },
    ur: {
      label: "تحقیق",
      place: "سائنس بلاک",
      title: ["لاہور کی ہوا", "کیسی ہے؟"],
      caption:
        "طلبہ ایک چھوٹے سینسر سے اسکول جانے والے دو راستوں کی ہوا کا موازنہ کرتے ہیں۔",
      action: "تحقیق پڑھیں",
      more: "مزید تحقیق",
    },
  },
  {
    key: "chai",
    time: "12:45 pm",
    path: "campus-life",
    second: "dining",
    en: {
      label: "Campus life",
      place: "Garden Café",
      title: ["Between", "lectures."],
      caption:
        "A pot of chai arrives at the courtyard table. There’s time for one more cup before the debate in Union Hall.",
      action: "Explore campus life",
      more: "Where to eat",
    },
    ur: {
      label: "کیمپس",
      place: "گارڈن کیفے",
      title: ["کلاسوں کے", "درمیان"],
      caption: "صحن میں چائے کے ساتھ دوست دوپہر کا پروگرام بناتے ہیں۔",
      action: "کیمپس کی سیر",
      more: "کھانے کی جگہیں",
    },
  },
  {
    key: "societies",
    time: "2:00 pm",
    path: "debating",
    second: "societies",
    en: {
      label: "Societies",
      place: "Union Hall",
      title: ["The floor", "is yours."],
      caption:
        "On Thursdays, the audience chooses a motion. Each speaker has four minutes to make a case.",
      action: "Join the debate",
      more: "All societies",
    },
    ur: {
      label: "سوسائٹیاں",
      place: "یونین ہال",
      title: ["اب آپ کی", "باری ہے"],
      caption:
        "جمعرات کو سامعین موضوع چنتے ہیں اور ہر مقرر کو اپنی بات کے لیے چار منٹ ملتے ہیں۔",
      action: "مباحثے میں آئیں",
      more: "تمام سوسائٹیاں",
    },
  },
  {
    key: "sport",
    time: "4:00 pm",
    path: "sports",
    second: "badminton",
    en: {
      label: "Sports",
      place: "East ground",
      title: ["After the", "final bell."],
      caption:
        "As the lecture halls empty, the east ground fills up. Football practice runs here on Tuesdays and Thursdays.",
      action: "Practice times",
      more: "Badminton",
    },
    ur: {
      label: "کھیل",
      place: "مشرقی میدان",
      title: ["آخری گھنٹی", "کے بعد"],
      caption:
        "منگل اور جمعرات کو مشرقی میدان میں فٹ بال ہوتا ہے۔ پویلین کے پیچھے بیڈمنٹن کے کورٹ ہیں۔",
      action: "مشق کے اوقات",
      more: "بیڈمنٹن",
    },
  },
  {
    key: "evening",
    time: "5:30 pm",
    path: "open-day",
    second: "contact",
    en: {
      label: "Visit us",
      place: "Main quadrangle",
      title: ["Meet by the", "clock tower."],
      caption:
        "The walk back takes you past the clock tower. On open day, this is where your student guide will meet you.",
      action: "Plan a visit",
      more: "Directions",
    },
    ur: {
      label: "دورہ",
      place: "مرکزی صحن",
      title: ["گھنٹہ گھر", "کے سائے میں"],
      caption:
        "یہیں سے طلبہ کی رہنمائی میں کیمپس کا دورہ شروع ہوتا ہے۔ اوپن ڈے پر ہمارے ساتھ چلیے۔",
      action: "اوپن ڈے",
      more: "راستہ دیکھیں",
    },
  },
];

export default function DayBanner({ ur }: Pick<View, "ur">) {
  const [slide, setSlide] = useState(0);
  const [failed, setFailed] = useState<Set<number>>(() => new Set());
  function select(index: number) {
    // A preloaded scene may already have failed before its first visit.
    if (failed.has(index)) {
      setFailed((previous) => {
        const next = new Set(previous);
        next.delete(index);
        return next;
      });
    }
    setSlide(index);
  }
  const active = chapters[slide];
  const locale = ur ? "ur" : "en";
  const copy = active[locale];
  const origin = useRef<[number, number] | null>(null);
  const firstPhoto = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const screen = document.getElementById("campus-opening");
    if (!screen) return;
    // Leave the delays alone until all the first frame's type has settled.
    const clear = setTimeout(() => screen.remove(), 3750);
    const finish = () => {
      if (getComputedStyle(screen).visibility !== "hidden")
        screen.classList.add("ready");
    };
    const timeout = setTimeout(finish, 1500);
    firstPhoto.current!.decode().then(finish, finish);
    return () => {
      clearTimeout(timeout);
      clearTimeout(clear);
    };
  }, []);
  const move = (direction: number) =>
    select((slide + direction + chapters.length) % chapters.length);
  return (
    <section
      className="u-hero"
      data-frame={active.key}
      aria-label={ur ? "کیمپس کی جھلکیاں" : "A day on campus"}
      aria-roledescription="carousel"
      onTouchStart={(e) => {
        origin.current =
          e.touches.length === 1
            ? [e.touches[0].clientX, e.touches[0].clientY]
            : null;
      }}
      onTouchEnd={(e) => {
        if (!origin.current) return;
        const dx = e.changedTouches[0].clientX - origin.current[0],
          dy = e.changedTouches[0].clientY - origin.current[1];
        origin.current = null;
        if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.5))
          move((dx < 0 ? 1 : -1) * (ur ? -1 : 1));
      }}
    >
      {chapters.map(({ key }, i) => (
        <img
          key={key}
          ref={i === 0 ? firstPhoto : undefined}
          alt=""
          data-photo={key}
          className={"u-scene " + (i === slide ? "active" : "")}
          fetchPriority={i === slide ? "high" : "low"}
          decoding="async"
          src={
            failed.has(i) ? "/media/campus.webp" : "/media/day-" + key + ".webp"
          }
          onError={
            failed.has(i)
              ? undefined
              : () => setFailed((previous) => new Set(previous).add(i))
          }
        />
      ))}
      <div className="u-wrap u-stage">
        <div aria-live="polite" aria-atomic="true">
          <div key={active.key} className="u-lead">
            <p className="u-mark">
              <bdi dir="ltr">{active.time}</bdi>
              <span />
              {copy.place}
            </p>
            <h1>
              <span>{copy.title[0]}</span> <span>{copy.title[1]}</span>
            </h1>
            <p className="day-caption">{copy.caption}</p>
            <div className="u-paths">
              <a className="u-btn" href={link(active.path)}>
                {copy.action}
                <ArrowRight size={18} />
              </a>
              <a href={link(active.second)}>
                {copy.more}
                <ArrowUpRight size={17} />
              </a>
            </div>
          </div>
        </div>
        <div className="u-controls">
          <div
            className="u-chapters"
            role="group"
            aria-label={ur ? "دن کے مناظر" : "Featured stories"}
            onKeyDown={(e) => {
              if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key))
                return;
              e.preventDefault();
              const delta = (e.key === "ArrowRight" ? 1 : -1) * (ur ? -1 : 1);
              const i =
                e.key === "Home"
                  ? 0
                  : e.key === "End"
                    ? chapters.length - 1
                    : (slide + delta + chapters.length) % chapters.length;
              select(i);
              e.currentTarget
                .querySelectorAll("button")
                [i].focus({ preventScroll: true });
            }}
          >
            {chapters.map((scene, i) => (
              <button
                key={scene.key}
                type="button"
                aria-label={scene[locale].label}
                aria-pressed={slide === i}
                onClick={() => select(i)}
              >
                <img
                  src={"/media/thumb-" + scene.key + ".webp"}
                  alt=""
                  width="52"
                  height="40"
                />
                <span>{scene[locale].label}</span>
              </button>
            ))}
          </div>
          <button
            type="button"
            aria-label="Previous campus image"
            onClick={() => move(-1)}
          >
            <ArrowLeft />
          </button>
          <button
            type="button"
            aria-label="Next campus image"
            onClick={() => move(1)}
          >
            <ArrowRight />
          </button>
        </div>
      </div>
    </section>
  );
}
