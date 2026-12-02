import { withLog } from "../lib/withLog.js";
import { NARADAYA_URL, checkRateLimit, getClientIp, json, preflight } from "../lib/common.js";

export const config = { runtime: "edge" };

// Isi asli handler. `entry` diisi bertahap supaya log [LOGIN] di bawah memuat
// apa pun yang sudah diketahui, di jalur mana pun request berhenti.
async function loginInner(req, entry) {
  // ponytail: rate limit login attempts (prevent brute force)
  if (!checkRateLimit(entry.ip, "login")) {
    entry.outcome = "rate_limited";
    return json({ error: "Too many requests" }, 429);
  }

  const body = await req.json();
  entry.username = body.login; // password sengaja tidak pernah dicatat

  const res = await fetch(`${NARADAYA_URL}/api/v1/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ login: body.login, password: body.password }),
  });
  entry.backend_http_status = res.status;

  let data;
  try {
    data = await res.json();
  } catch {
    entry.outcome = "backend_error";
    return json({ error: "Backend error" }, 502);
  }

  entry.status = data.status;
  entry.has_access_token = !!data.access_token;
  entry.has_refresh_token = !!data.refresh_token;
  entry.nama = data.data?.nama_karyawan;
  entry.unit = data.data?.unit_kerja;
  entry.penugasan = data.data?.penugasan;

  if (!res.ok) {
    entry.outcome = "failed";
    return json(data, res.status);
  }

  entry.outcome = "success";

  const headers = { "Content-Type": "application/json" };
  const cookies = res.headers.get("set-cookie");
  if (cookies) headers["Set-Cookie"] = cookies;

  return new Response(JSON.stringify(data), { headers });
}

async function handler(req) {
  if (req.method === "OPTIONS") return preflight();

  const entry = { outcome: "exception", ip: getClientIp(req) };
  let res;
  try {
    res = await loginInner(req, entry);
    return res;
  } finally {
    // Dijalankan untuk sukses, 401/429/502, maupun exception.
    entry.http_status = res?.status ?? 500;
    (entry.http_status >= 400 ? console.warn : console.log)("[LOGIN]", entry);
  }
}

export default withLog("/api/login", handler);
