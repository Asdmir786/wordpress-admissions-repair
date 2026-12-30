import React, { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  CheckCheck,
  ChevronRight,
  ClipboardList,
  FileText,
  Inbox,
  LoaderCircle,
  RefreshCw,
  Search,
  X,
  XCircle,
} from "lucide-react";
import {
  type Applicant,
  type Queue,
  type Decision,
  labels,
  readable,
  request,
  updated,
} from "./admissions";

const folders = [
  ["all", "All applications", Inbox],
  ["submitted", "Submitted", FileText],
  ["review", "In review", ClipboardList],
  ["accepted", "Accepted", CheckCheck],
  ["declined", "Declined", XCircle],
] as const;
type Folder = (typeof folders)[number][0];

export function Staff() {
  const [records, setRecords] = useState<Applicant[]>([]);
  const [folder, setFolder] = useState<Folder>("all");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<Decision>("submitted");
  const [selected, setSelected] = useState("");
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const record = records.find((a) => a.reference === selected);
  const filtered = records.filter(
    (row) =>
      (folder === "all" || row.status === folder) &&
      [row.name, row.programme, row.reference].some((field) =>
        field.toLowerCase().includes(search.trim().toLowerCase()),
      ),
  );

  function view(row: Applicant) {
    setSelected(row.reference);
    setStatus(row.status);
    setNotice("");
    setError("");
    const url = new URL(location.href);
    url.searchParams.set("reference", row.reference);
    window.history.replaceState(window.history.state, "", url);
    dialog.current?.showModal();
  }
  function dismiss() {
    setError("");
    setNotice("");
    setSelected("");
    const url = new URL(location.href);
    url.searchParams.delete("reference");
    window.history.replaceState(window.history.state, "", url);
  }
  async function load() {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const result = await request<Queue>("applications");
      setRecords(result.applications);
      const reference = new URLSearchParams(location.search).get("reference");
      if (reference) {
        const match = result.applications.find(
          (r) => r.reference === reference,
        );
        if (match) view(match);
        else setNotice("This reference could not be found in your inbox.");
      }
    } catch (e) {
      setError(readable(e));
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    void load();
    const refresh = () => {
      if (!dialog.current?.open) void load();
    };
    window.addEventListener("focus", refresh);
    return () => window.removeEventListener("focus", refresh);
  }, []);

  async function update() {
    if (!record || busy) return;
    setBusy(true);
    setNotice("");
    setError("");
    try {
      const result = await request<Queue>(
        "applications/" + encodeURIComponent(record.reference),
        { status },
      );
      setRecords(result.applications);
      setNotice("Status saved");
    } catch (e) {
      setError(readable(e));
    } finally {
      setBusy(false);
    }
  }
  const errorBlock = error && (
    <div className="fm-alert" role="alert">
      {error}
    </div>
  );
  return (
    <div className="fm-portal fm-desk">
      <aside className="fm-rail">
        <a className="fm-brand" href="/">
          <img src="/media/crest.svg" alt="" />
          <span>
            FMCU<small>Admissions office</small>
          </span>
        </a>
        <nav aria-label="Application inbox">
          {folders.map(([key, title, Icon]) => (
            <button
              key={key}
              aria-pressed={key === folder}
              onClick={() => {
                setFolder(key);
                setSearch("");
                setNotice("");
              }}
            >
              <Icon size={18} />
              {title}
              <span>
                {
                  records.filter((r) => key === "all" || r.status === key)
                    .length
                }
              </span>
            </button>
          ))}
        </nav>
        <div className="fm-rail-foot">
          <a href="/apply">
            Student application
            <ArrowUpRight size={16} />
          </a>
          <a href="/">
            <ArrowLeft size={16} />
            University website
          </a>
        </div>
      </aside>
      <main>
        <header className="fm-topbar">
          <a href="/">
            <img src="/media/crest.svg" alt="" />
            FMCU
          </a>
          <span>Admissions / {folders.find((f) => f[0] === folder)?.[1]}</span>
          <div className="fm-version">
            <a data-other href={(import.meta.env.VITE_WORDPRESS_URL || 'http://127.0.0.1:4631')+'/staff'}>Before</a>
            <span aria-current="page">After</span>
          </div>
        </header>
        <section className="fm-queue">
          <div className="fm-tools">
            <h1>{folders.find((f) => f[0] === folder)?.[1]}</h1>
            <button
              type="button"
              className="fm-icon"
              onClick={() => void load()}
              aria-label="Refresh inbox"
              disabled={busy}
            >
              <RefreshCw className={busy ? "fm-spin" : ""} size={17} />
            </button>
          </div>
          <div className="fm-search">
            <Search size={19} />
            <input
              aria-label="Search applications"
              type="search"
              placeholder="Name, reference or programme"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          {!selected && errorBlock}
          {!selected && notice && <p role="status">{notice}</p>}
          <div className="fm-grid">
            <div className="fm-row fm-head" aria-hidden="true">
              <span>Applicant</span>
              <span>Programme</span>
              <span>Last update · PKT</span>
              <span>Status</span>
            </div>
            {filtered.map((row) => (
              <button
                type="button"
                key={row.reference}
                className="fm-row"
                onClick={() => view(row)}
              >
                <span className="fm-person">
                  <b>{row.name}</b>
                  <small>{row.reference}</small>
                </span>
                <span className="fm-prog">{row.programme}</span>
                <span className="fm-updated">
                  {updated(row.updatedAt) || "Imported"}
                </span>
                <span className={"fm-status " + row.status}>
                  {labels[row.status]}
                </span>
                <ChevronRight size={17} />
              </button>
            ))}
            {!filtered.length && (
              <div className="fm-empty" role="status">
                {busy
                  ? "Opening inbox…"
                  : error
                    ? "Inbox unavailable"
                    : search
                      ? "No matches. Try a different name or reference."
                      : "No applications in this view."}
              </div>
            )}
          </div>
          <div className="fm-count">
            <span role="status">
              {filtered.length}{" "}
              {filtered.length === 1 ? "application" : "applications"}
            </span>
            <a href="/apply">
              Student application
              <ArrowUpRight size={15} />
            </a>
          </div>
        </section>
      </main>
      <dialog
        ref={dialog}
        onClose={dismiss}
        className="fm-drawer"
        aria-labelledby="fm-review-title"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        {record && (
          <article>
            <div className="fm-tools">
              <p className="fm-brow">Application record</p>
              <button
                className="fm-icon"
                aria-label="Close application"
                onClick={() => dialog.current?.close()}
              >
                <X size={19} />
              </button>
            </div>
            <h2 id="fm-review-title">{record.name}</h2>
            <span className={"fm-status " + record.status}>
              {labels[record.status]}
            </span>
            <dl className="fm-facts">
              <div>
                <dt>Reference</dt>
                <dd>{record.reference}</dd>
              </div>
              <div>
                <dt>Programme</dt>
                <dd>{record.programme}</dd>
              </div>
              {record.updatedAt && (
                <div>
                  <dt>Updated</dt>
                  <dd>{updated(record.updatedAt)} PKT</dd>
                </div>
              )}
            </dl>
            {record.document && (
              <a
                className="fm-doc"
                href={
                  "/api/applications/" +
                  encodeURIComponent(record.reference) +
                  "/document"
                }
                target="_blank"
                rel="noreferrer"
              >
                <FileText size={21} />
                {record.document}
                <ArrowUpRight size={17} />
              </a>
            )}
            <label>
              Application status
              <select
                disabled={busy}
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value as Decision);
                  setNotice("");
                }}
              >
                {Object.entries(labels).map(([value, title]) => (
                  <option key={value} value={value}>
                    {title}
                  </option>
                ))}
              </select>
            </label>
            {errorBlock}
            <div className="fm-actions">
              <span role="status">{notice}</span>
              <button
                disabled={busy || status === record.status}
                className="fm-primary"
                onClick={() => void update()}
              >
                {busy ? (
                  <LoaderCircle size={17} className="fm-spin" />
                ) : (
                  <Check size={17} />
                )}
                Save status
              </button>
            </div>
          </article>
        )}
      </dialog>
    </div>
  );
}
