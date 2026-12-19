// Tiny zero-dependency dashboard server: serves public/index.html and
// receipts.json (produced by `npm run demo`).
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const port = process.env.PORT || 4173;

http
  .createServer((req, res) => {
    if (req.url === "/receipts.json") {
      const file = path.join(root, "receipts.json");
      if (!fs.existsSync(file)) {
        res.writeHead(404, { "content-type": "application/json" });
        return res.end(JSON.stringify({ error: "run `npm run demo` first" }));
      }
      res.writeHead(200, { "content-type": "application/json" });
      return res.end(fs.readFileSync(file));
    }
    res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    res.end(fs.readFileSync(path.join(root, "public", "index.html")));
  })
  .listen(port, () => console.log(`OrbitPay dashboard: http://localhost:${port}`));
