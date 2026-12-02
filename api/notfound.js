import { withLog } from "../lib/withLog.js";
export const config = { runtime: "edge" };

// ponytail: bypass apple-touch-icon dan /favicon.ico (sama seperti worker: plain 404)
function handler() {
  return new Response("Not Found", { status: 404 });
}

export default withLog("/api/notfound", handler);
