// Public routes only. Do not expose arbitrary WordPress or Laravel endpoints.
const routes =
  /^(?:[a-z0-9-]+|before\/[a-z0-9-]+|api\/(?:draft(?:\/(?:transcript|chunk|submit|reset))?|applications(?:\/[A-Z0-9-]+(?:\/document)?)?))$/;
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  const { path, programme, reference } = req.query;
  if (typeof path !== "string" || !routes.test(path) || path.length > 90)
    return res.status(404).end();
  const post = req.method === "POST";
  if (!["GET", "HEAD", "POST"].includes(req.method))
    return res.status(405).end();
  const url = new URL(process.env.FMCU_ORIGIN);
  if (typeof programme === "string" && programme.length <= 100)
    url.searchParams.set("programme", programme);
  if (
    path === "staff" &&
    typeof reference === "string" &&
    /^FMCU-[A-Z0-9-]{1,48}$/.test(reference)
  )
    url.searchParams.set("reference", reference);
  const headers = {
    "x-campus-key": process.env.FMCU_ORIGIN_KEY,
    "x-campus-route": path === "home" ? "/" : "/" + path,
    accept: path.startsWith("api/") ? "application/json" : "text/html",
    cookie: (req.headers.cookie || "")
      .split(/;\s*/)
      .filter((c) => /^(fmcu_session|fmcu_legacy)=/.test(c))
      .join("; "),
  };
  // Let the renderer distinguish an internal navigation from a cold visit.
  if (req.headers["sec-fetch-site"] === "same-origin")
    headers["sec-fetch-site"] = "same-origin";
  let body;
  if (post) {
    const classic = path === "before/apply";
    const media = classic
      ? "application/x-www-form-urlencoded"
      : "application/json";
    if (
      (!classic && !path.startsWith("api/")) ||
      req.headers.origin !== "https://" + req.headers.host ||
      req.headers["content-type"]?.split(";")[0] !== media
    )
      return res.status(403).end();
    headers["content-type"] = media;
    headers["x-csrf-token"] = req.headers["x-csrf-token"] || "";
    body = classic
      ? new URLSearchParams(req.body).toString()
      : JSON.stringify(req.body);
    if (!body || Buffer.byteLength(body) > 12000) return res.status(413).end();
  }
  const upstream = await fetch(url, {
    method: post ? "POST" : "GET",
    headers,
    body,
    redirect: "manual",
    signal: AbortSignal.timeout(16000),
  });
  const cookies = upstream.headers
    .getSetCookie()
    .filter((c) => /^(fmcu_session|fmcu_legacy)=/.test(c));
  if (cookies.length) res.setHeader("Set-Cookie", cookies);
  for (const name of ["content-type", "content-disposition"]) {
    const value = upstream.headers.get(name);
    if (value) res.setHeader(name, value);
  }
  res.status(upstream.status).end(Buffer.from(await upstream.arrayBuffer()));
}
