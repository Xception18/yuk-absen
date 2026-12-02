export default {
  async fetch(request, env) {
    if (request.method !== "POST") {
      return new Response("Method Not Allowed", { status: 405 });
    }

    const authHeader = request.headers.get("Authorization");
    if (!env.LOG_SECRET || authHeader !== `Bearer ${env.LOG_SECRET}`) {
      return new Response("Unauthorized", { status: 401 });
    }

    try {
      const payload = await request.json();

      const logEntry = {
        ...(payload.meta || {}),
        message: payload.message || "",
      };

      if (payload.level === "error") {
        console.error(logEntry);
      } else if (payload.level === "warn") {
        console.warn(logEntry);
      } else {
        console.log(logEntry);
      }

      return Response.json({ ok: true }, { status: 200 });
    } catch (err) {
      console.error("Invalid JSON log payload:", err.message);
      return new Response("Bad Request", { status: 400 });
    }
  },
};