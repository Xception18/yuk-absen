// Wrapper log akses untuk semua endpoint API.
// Satu entri log per request, dikirim di blok `finally`, jadi tercatat untuk semua jalur:
// sukses, early return (400/401/429/...), maupun exception.
import "../api/_logger.js"; // memasang monkey-patch console.* -> Cloudflare Worker
import { getClientIp } from "./common.js";

function pickLogger(status) {
  if (status >= 500) return console.error;
  if (status >= 400) return console.warn;
  return console.log;
}

export function withLog(endpoint, handler) {
  return async function wrapped(req, ...rest) {
    const startedAt = Date.now();
    let status = 500;
    let error = null;

    try {
      const res = await handler(req, ...rest);
      status = res?.status ?? 200;
      return res;
    } catch (err) {
      // Exception yang lolos dari handler: catat, lalu balas JSON 500 yang rapi.
      error = err;
      status = 500;
      return new Response(JSON.stringify({ error: "Internal server error" }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    } finally {
      // Logging tidak boleh pernah merusak response.
      try {
        const entry = {
          endpoint,
          method: req.method,
          path: new URL(req.url).pathname, // tanpa query string
          status,
          duration_ms: Date.now() - startedAt,
          ip: getClientIp(req),
          vercel_id: req.headers.get("x-vercel-id"),
        };
        if (error) {
          entry.error = String(error?.message ?? error);
          entry.stack = error?.stack?.split("\n").slice(0, 5).join("\n");
        }
        pickLogger(status)("[API]", entry);
      } catch {
        // abaikan
      }
    }
  };
}
