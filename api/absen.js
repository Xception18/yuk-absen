import { withLog } from "../lib/withLog.js";
import {
  NARADAYA_URL,
  backendHeaders,
  checkRateLimit,
  checkTimeRestriction,
  decodeJWT,
  getAddress,
  getClientIp,
  json,
  preflight,
} from "../lib/common.js";

export const config = { runtime: "edge" };

// Isi asli handler. `entry` diisi bertahap supaya log [ABSEN] di bawah memuat
// apa pun yang sudah diketahui, di jalur mana pun request berhenti.
async function absenInner(req, entry) {
  // ponytail: rate limit absen (prevent spam)
  if (!checkRateLimit(entry.ip, "absen")) {
    entry.outcome = "rate_limited";
    return json({ error: "Too many requests" }, 429);
  }

  const body = await req.formData();
  const foto = body.get("foto");
  const token = body.get("token");
  const lat = body.get("latitude");
  const lon = body.get("longitude");

  // Identitas dari payload JWT (token itu sendiri tidak dicatat)
  const userInfo = (token && decodeJWT(token)) || {};
  Object.assign(entry, {
    user_id: userInfo.id || userInfo.user_id || body.get("user_id"),
    username: userInfo.username || body.get("username"),
    nama: userInfo.nama_karyawan || body.get("nama"),
    unit: userInfo.unit_kerja || body.get("unit"),
    penugasan: userInfo.penugasan || body.get("penugasan"),
    jabatan: userInfo.jabatan || body.get("jabatan"),
    no_hp: userInfo.no_hp || body.get("no_hp"),
    latitude: lat,
    longitude: lon,
  });

  if (!token || !lat || !lon || !foto) {
    entry.outcome = "missing_fields";
    return json({ error: "Missing fields" }, 400);
  }

  // Check time restriction for specific users
  const timeCheck = checkTimeRestriction(entry.user_id);
  if (!timeCheck.allowed) {
    entry.outcome = "time_restricted";
    entry.restriction_reason = timeCheck.reason;
    entry.restriction_detail = timeCheck.detail;
    entry.restriction_hour = timeCheck.hour;
    entry.restriction_minute = timeCheck.minute;
    return json({ 
      error: timeCheck.reason,
      detail: timeCheck.detail 
    }, 403);
  }

  // ponytail: validate coordinates range
  const latNum = Number(lat);
  const lonNum = Number(lon);
  if (isNaN(latNum) || isNaN(lonNum) || latNum < -90 || latNum > 90 || lonNum < -180 || lonNum > 180) {
    entry.outcome = "invalid_coordinates";
    return json({ error: "Invalid coordinates" }, 400);
  }

  // ponytail: validate file size (5MB limit)
  if (foto.size > 5 * 1024 * 1024) {
    entry.outcome = "file_too_large";
    return json({ error: "File too large (max 5MB)" }, 400);
  }

  const addr = await getAddress(lat, lon);

  const formData = new FormData();
  formData.append("foto", foto, "selfie.jpg");
  formData.append("latitude", lat);
  formData.append("longitude", lon);
  formData.append("accuracy", "35");
  formData.append("alamat", addr);
  formData.append("timezone", "Asia/Jakarta");

  // ponytail: forward client cookies to backend
  const res = await fetch(`${NARADAYA_URL}/api/v1/absensi/hit`, {
    method: "POST",
    headers: backendHeaders(token, req),
    body: formData,
  });

  const responseText = await res.text();

  // Parse response
  let parsedResponse = {};
  try {
    parsedResponse = JSON.parse(responseText);
  } catch {
    // Response not JSON
  }

  entry.outcome = res.ok ? "success" : "backend_rejected";
  entry.status = res.status;
  entry.response_status = parsedResponse.status;
  entry.keterangan = parsedResponse.keterangan;
  entry.detail = parsedResponse.detail; // ponytail: include API detail field

  return new Response(
    JSON.stringify({
      status: res.status,
      response: parsedResponse,
    }),
    { headers: { "Content-Type": "application/json" } }
  );
}

async function handler(req) {
  if (req.method === "OPTIONS") return preflight();

  const entry = { outcome: "exception", ip: getClientIp(req) };
  let res;
  try {
    res = await absenInner(req, entry);
    return res;
  } finally {
    // Dijalankan untuk sukses, 400/429, error backend, maupun exception.
    entry.http_status = res?.status ?? 500;
    (entry.http_status >= 400 ? console.warn : console.log)("[ABSEN]", entry);
  }
}

export default withLog("/api/absen", handler);
