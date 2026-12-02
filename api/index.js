import "./_logger.js";

// Contoh penerapan di dalam handler endpoint api/index.js:
export default async function handler(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathname = url.pathname;

  try {
    // 1. Contoh pada endpoint /api/login
    if (pathname === "/api/login" && req.method === "POST") {
      // ... proses autentikasi ke Naradaya ...
      logger.info("Login berhasil", {
        endpoint: "/api/login",
        username: req.body?.username || "unknown",
      });
      // return res.status(200).json(...);
    }

    // 2. Contoh pada endpoint /api/absen (geocoding + hit API absensi)
    if (pathname === "/api/absen" && req.method === "POST") {
      // ... proses reverse geocoding Nominatim & submit absensi ...
      logger.info("Submit absensi diproses", {
        endpoint: "/api/absen",
        tipe: req.body?.tipe, // mis. masuk / pulang
        status: "success",
      });
      // return res.status(200).json(...);
    }

    // 3. Contoh pada endpoint /api/refresh
    if (pathname === "/api/refresh" && req.method === "POST") {
      logger.info("Refresh token dieksekusi", {
        endpoint: "/api/refresh",
      });
    }

    // ... handler endpoint lainnya (/api/status, /api/hari-ini, /api/profile, /health)
  } catch (error) {
    logger.error("Terjadi kesalahan pada serverless function", {
      endpoint: pathname,
      method: req.method,
      error,
    });

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
}