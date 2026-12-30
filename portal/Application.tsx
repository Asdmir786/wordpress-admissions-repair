import React, { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleCheck,
  CloudCheck,
  CloudOff,
  FileText,
  LoaderCircle,
  RotateCcw,
  Upload,
} from "lucide-react";
import {
  type Draft,
  labels,
  names,
  programmes,
  readable,
  request,
  updated,
} from "./admissions";

const steps = ["Your details", "Transcript", "Review & submit"];
function destination(d: Draft) {
  return d.reference
    ? 3
    : d.chunks === d.total
      ? 2
      : d.chunks || (d.name && d.programme)
        ? 1
        : 0;
}
function prefill(d: Draft) {
  const fromPage = new URLSearchParams(window.location.search).get("programme");
  return {
    name: d.name || names[0],
    programme:
      d.programme ||
      (fromPage && programmes.includes(fromPage) ? fromPage : programmes[0]),
  };
}

export function Application({
  onProgramme,
}: {
  onProgramme: (value: string) => void;
}) {
  const [draft, setDraft] = useState<Draft>();
  const [fields, setFields] = useState({ name: "", programme: "" });
  const [step, setStep] = useState(0);
  const [action, setAction] = useState("loading");
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState(false);
  const title = useRef<HTMLHeadingElement>(null);
  const inFlight = useRef(false);
  const busy = !!action;
  const complete = draft && draft.chunks === draft.total;
  const saved =
    draft && draft.name === fields.name && draft.programme === fields.programme;
  useEffect(() => {
    if (fields.programme) onProgramme(fields.programme);
  }, [fields.programme, onProgramme]);

  function go(next: number) {
    setStep(next);
    setError("");
    setConfirmation(false);
    requestAnimationFrame(() => {
      title.current?.focus({ preventScroll: true });
      if (title.current && title.current.getBoundingClientRect().top < 95)
        title.current.scrollIntoView({ block: "start" });
    });
  }

  async function run(name: string, task: () => Promise<void>) {
    if (inFlight.current) return;
    inFlight.current = true;
    setAction(name);
    setError("");
    try {
      await task();
    } catch (e) {
      setError(readable(e));
    } finally {
      setAction("");
      inFlight.current = false;
    }
  }

  function load() {
    void run("loading", async () => {
      const result = await request<Draft>("draft");
      setDraft(result);
      setFields(prefill(result));
      setStep(destination(result));
    });
  }

  useEffect(() => {
    load();
  }, []);

  function save(data: typeof fields, advance = false) {
    setFields(data);
    void run("saving", async () => {
      if (
        !draft ||
        draft.name !== data.name ||
        draft.programme !== data.programme
      ) {
        const next = await request<Draft>("draft", data);
        setDraft(next);
        if (next.reference) return go(3);
      }
      if (advance) go(1);
    });
  }

  function upload(interrupt: boolean) {
    void run("upload", async () => {
      // Check the server first. A previous response may have been lost after a part was stored.
      let next = await request<Draft>("draft");
      setDraft(next);
      if (next.reference) return go(3);
      // Only the supplied synthetic PDF travels through this preview.
      const { parts } = await request<{ parts: string[] }>("draft/transcript");
      while (next.chunks < next.total) {
        const index = next.chunks;
        const part = await request<Draft>("draft/chunk", {
          index,
          part: parts[index],
          interrupt: interrupt && index === 2,
        });
        setDraft(part);
        if (part.chunks <= index)
          throw new Error("Upload paused. Resume to retry this part.");
        next = part;
      }
    });
  }

  function submit() {
    void run("submitting", async () => {
      const result = await request<Draft>("draft/submit", {});
      setDraft(result);
      if (result.reference) go(3);
    });
  }
  function reset() {
    void run("resetting", async () => {
      const result = await request<Draft>("draft/reset", {});
      setDraft(result);
      setFields(prefill(result));
      go(0);
    });
  }

  const failed = error && (
    <div className="fm-alert" role="alert">
      <CloudOff size={19} />
      <span>{error}</span>
    </div>
  );
  const back = (
    <button className="fm-link" onClick={() => go(step - 1)} disabled={busy}>
      <ArrowLeft size={17} />
      Back
    </button>
  );
  const next = (text: string, fn: () => void, disabled = false) => (
    <button className="fm-primary" onClick={fn} disabled={busy || disabled}>
      {busy ? <LoaderCircle className="fm-spin" size={18} /> : null}
      {text}
      <ArrowRight size={17} />
    </button>
  );

  return (
    <main className="fm-portal fm-apply">
      <div className="fm-apply-top">
        <div>
          <p className="fm-brow">Office of Admissions</p>
          <h1>Undergraduate application</h1>
        </div>
        {step < 3 && draft && (
          <span className="fm-save" role="status">
            {action === "saving" ? (
              <>
                <LoaderCircle size={16} className="fm-spin" />
                Saving
              </>
            ) : saved ? (
              <>
                <CloudCheck size={18} />
                Draft saved
              </>
            ) : (
              "Changes save as you go"
            )}
          </span>
        )}
      </div>
      <div className="fm-form">
        <aside>
          <ol aria-label="Application progress">
            {steps.map((label, i) => (
              <li
                key={label}
                aria-current={step === i ? "step" : undefined}
                className={i < step ? "done" : ""}
              >
                <span>{step > i ? <Check size={18} /> : i + 1}</span>
                {label}
              </li>
            ))}
          </ol>
          <p>
            Use the provided applicant profiles and transcript. No personal
            documents or payment are needed.
          </p>
        </aside>
        <section aria-busy={busy}>
          {!draft ? (
            <>
              {failed}
              {error ? (
                <button className="fm-link" onClick={load}>
                  <RotateCcw size={16} />
                  Try again
                </button>
              ) : (
                <p role="status">Opening your application…</p>
              )}
            </>
          ) : (
            <>
              <p className="fm-brow">
                {step < 3
                  ? "Step " + (step + 1) + " of 3"
                  : "Application receipt"}
              </p>
              <h2 ref={title} tabIndex={-1}>
                {
                  [
                    "Your details",
                    "Academic transcript",
                    "Check your application",
                    "Application received",
                  ][step]
                }
              </h2>
              {step === 0 && (
                <>
                  <p>
                    Choose your applicant profile and the programme you would
                    like to study.
                  </p>
                  <div className="fm-fields">
                    <label>
                      Applicant profile
                      <select
                        disabled={busy}
                        value={fields.name}
                        onChange={(e) =>
                          save({ ...fields, name: e.target.value })
                        }
                      >
                        {names.map((name) => (
                          <option key={name}>{name}</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      First choice programme
                      <select
                        disabled={busy}
                        value={fields.programme}
                        onChange={(e) =>
                          save({ ...fields, programme: e.target.value })
                        }
                      >
                        {programmes.map((programme) => (
                          <option key={programme}>{programme}</option>
                        ))}
                      </select>
                    </label>
                  </div>
                  {failed}
                  <div className="fm-actions">
                    {next("Continue to transcript", () => save(fields, true))}
                  </div>
                </>
              )}
              {step === 1 && (
                <>
                  <p>
                    {complete
                      ? "Your document has been saved. Continue to check your application."
                      : "Upload the provided transcript. You can close this page and return in the same browser to resume."}
                  </p>
                  <div className="fm-upload">
                    <div className="fm-file">
                      <FileText size={27} />
                      <div>
                        <strong>{draft.document || "Transcript.pdf"}</strong>
                        <span role="status">
                          {complete
                            ? "Upload complete"
                            : action === "upload"
                              ? "Uploading…"
                              : draft.chunks
                                ? "Upload paused"
                                : "Ready to upload"}
                        </span>
                      </div>
                      {complete && <CircleCheck size={22} />}
                    </div>
                    <progress
                      value={draft.chunks}
                      max={draft.total}
                      aria-label="Transcript upload"
                    />
                    <small>
                      {draft.chunks} of {draft.total} parts saved
                    </small>
                  </div>
                  {failed}
                  {!complete && !draft.chunks && (
                    <button
                      className="fm-link fm-test"
                      disabled={busy}
                      onClick={() => upload(true)}
                    >
                      <CloudOff size={17} />
                      Test an interruption
                    </button>
                  )}
                  <div className="fm-actions">
                    {back}
                    {complete ? (
                      next("Review application", () => go(2))
                    ) : (
                      <button
                        className="fm-primary"
                        disabled={busy}
                        onClick={() => upload(false)}
                      >
                        {busy ? (
                          <LoaderCircle className="fm-spin" size={18} />
                        ) : (
                          <Upload size={17} />
                        )}
                        {busy
                          ? "Uploading…"
                          : draft.chunks
                            ? "Resume upload"
                            : "Upload transcript"}
                      </button>
                    )}
                  </div>
                </>
              )}
              {step >= 2 && (
                <>
                  {step === 3 && (
                    <div className="fm-reference">
                      <CircleCheck size={23} />
                      <div>
                        Application reference<strong>{draft.reference}</strong>
                      </div>
                    </div>
                  )}
                  <dl className="fm-facts">
                    <div>
                      <dt>Applicant</dt>
                      <dd>{draft.name}</dd>
                    </div>
                    <div>
                      <dt>Programme</dt>
                      <dd>{draft.programme}</dd>
                    </div>
                    <div>
                      <dt>Document</dt>
                      <dd>{draft.document}</dd>
                    </div>
                    {draft.status !== "draft" && (
                      <div>
                        <dt>Status</dt>
                        <dd>{labels[draft.status]}</dd>
                      </div>
                    )}
                    {step === 3 && draft.updatedAt && (
                      <div>
                        <dt>Last update</dt>
                        <dd>{updated(draft.updatedAt)} PKT</dd>
                      </div>
                    )}
                  </dl>
                  {step === 2 && (
                    <label className="fm-check">
                      <input
                        type="checkbox"
                        checked={confirmation}
                        onChange={(e) => setConfirmation(e.target.checked)}
                      />
                      I have checked my details and transcript.
                    </label>
                  )}
                  {failed}
                  <div className="fm-actions">
                    {step === 2 ? (
                      <>
                        {back}
                        {next("Submit application", submit, !confirmation)}
                      </>
                    ) : (
                      <>
                        <button
                          className="fm-link"
                          disabled={busy}
                          onClick={reset}
                        >
                          Start another application
                        </button>
                        <a
                          className="fm-primary"
                          href={
                            "/staff?reference=" +
                            encodeURIComponent(draft.reference ?? "")
                          }
                        >
                          View in staff inbox
                          <ArrowRight size={17} />
                        </a>
                      </>
                    )}
                  </div>
                </>
              )}
            </>
          )}
        </section>
      </div>
    </main>
  );
}
