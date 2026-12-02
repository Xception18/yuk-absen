import { waitUntil } from "@vercel/functions";

const originalConsole = {
  log: console.log.bind(console),
  info: console.info.bind(console),
  warn: console.warn.bind(console),
  error: console.error.bind(console),
};

function formatValue(val, indent = 0, seen = new WeakSet()) {
  if (val === null) return "null";
  if (val === undefined) return "undefined";
  if (typeof val === "string") return indent === 0 ? val : JSON.stringify(val);
  if (typeof val === "number" || typeof val === "boolean" || typeof val === "bigint") {
    return String(val);
  }
  if (typeof val === "function") return `[Function: ${val.name || "anonymous"}]`;
  if (val instanceof Error) {
    return val.stack || `${val.name}: ${val.message}`;
  }
  if (typeof val === "object") {
    if (seen.has(val)) return "[Circular]";
    seen.add(val);

    const pad = "  ".repeat(indent + 1);
    const closePad = "  ".repeat(indent);

    if (Array.isArray(val)) {
      if (val.length === 0) return "[]";
      const items = val.map((item) => `${pad}${formatValue(item, indent + 1, seen)}`);
      return `[\n${items.join(",\n")}\n${closePad}]`;
    }

    const keys = Object.keys(val);
    if (keys.length === 0) return "{}";

    const entries = keys.map((k) => {
      const safeKey = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(k) ? k : JSON.stringify(k);
      return `${pad}${safeKey}: ${formatValue(val[k], indent + 1, seen)}`;
    });

    return `{\n${entries.join(",\n")}\n${closePad}}`;
  }
  return String(val);
}

function extractStructuredData(args) {
  const data = {};

  // Ambil label awal seperti "[ABSEN]" atau "[LOGIN]" menjadi tag: "ABSEN"
  if (typeof args[0] === "string" && /^\[.+\]$/.test(args[0].trim())) {
    data.tag = args[0].trim().slice(1, -1);
  }

  for (const arg of args) {
    if (arg && typeof arg === "object" && !Array.isArray(arg) && !(arg instanceof Error)) {
      for (const [k, v] of Object.entries(arg)) {
        // Ubah undefined ke null agar key (seperti detail) tidak hilang saat JSON.stringify
        data[k] = v === undefined ? null : v;
      }
    }
  }

  return data;
}

function forwardToCloudflare(level, args) {
  const rawUrl = process.env.CF_WORKER_LOG_URL?.trim();
  const workerSecret = process.env.CF_WORKER_LOG_SECRET?.trim();

  if (!rawUrl || !workerSecret) {
    originalConsole.error("[CF-Logger] CF_WORKER_LOG_URL atau CF_WORKER_LOG_SECRET belum terbaca.");
    return;
  }

  const workerUrl =
    rawUrl.startsWith("http://") || rawUrl.startsWith("https://")
      ? rawUrl
      : `https://${rawUrl}`;

  const payload = {
    app: "yuk-absen-vercel",
    environment: process.env.VERCEL_ENV || "development",
    timestamp: new Date().toISOString(),
    level,
    message: args.map((arg) => formatValue(arg, 0)).join(" "),
    meta: extractStructuredData(args),
  };

  const logRequest = fetch(workerUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${workerSecret}`,
    },
    body: JSON.stringify(payload),
  })
    .then(async (res) => {
      if (!res.ok) {
        const text = await res.text().catch(() => "");
        originalConsole.error(`[CF-Logger] Ditolak Worker (HTTP ${res.status}): ${text}`);
      }
    })
    .catch((err) => {
      originalConsole.error(`[CF-Logger] Gagal koneksi ke Worker: ${err.message}`);
    });

  try {
    waitUntil(logRequest);
  } catch {
    // Fallback aman jika dijalankan di luar runtime Vercel
  }
}

console.log = (...args) => {
  originalConsole.log(...args);
  forwardToCloudflare("info", args);
};

console.info = (...args) => {
  originalConsole.info(...args);
  forwardToCloudflare("info", args);
};

console.warn = (...args) => {
  originalConsole.warn(...args);
  forwardToCloudflare("warn", args);
};

console.error = (...args) => {
  originalConsole.error(...args);
  forwardToCloudflare("error", args);
};