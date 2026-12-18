import { createReadStream, statSync } from "node:fs";
import { createServer } from "node:http";
import { fileURLToPath } from "node:url";
import { extname, resolve } from "node:path";
import { publicAssets } from "../public-assets.mjs";
import { pageRoutes } from "../page-routes.mjs";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const port = Number(process.env.PORT ?? 8001);
const publicFiles = new Set(publicAssets);
const contentTypes = new Map([
  [".css", "text/css; charset=utf-8"],
  [".html", "text/html; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"],
  [".mjs", "text/javascript; charset=utf-8"],
  [".bcmap", "application/octet-stream"],
  [".xml", "application/xml; charset=utf-8"],
  [".png", "image/png"],
  [".svg", "image/svg+xml"],
  [".txt", "text/plain; charset=utf-8"],
  [".webmanifest", "application/manifest+json"]
]);

const server = createServer((request, response) => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }

  let relativePath;
  try {
    const pathname = new URL(request.url, "http://127.0.0.1").pathname;
    relativePath = pageRoutes.get(pathname) ?? decodeURIComponent(pathname).slice(1);
  } catch {
    response.writeHead(400).end();
    return;
  }
  const isPdfRuntimeAsset = relativePath.startsWith("pdf-runtime/");
  if (relativePath.includes("\\")
      || relativePath.split("/").some((part) => part.startsWith("."))
      || (!publicFiles.has(relativePath) && !isPdfRuntimeAsset)) {
    response.writeHead(404).end();
    return;
  }

  const filePath = ["react-shell.js", "pdf-runtime.js", "document-editor.js"].includes(relativePath)
    ? resolve(root, "dist", relativePath)
    : relativePath.startsWith("pdf-runtime/")
      ? resolve(root, "dist", relativePath)
      : resolve(root, relativePath);
  if (relativePath.startsWith("pdf-runtime/")
      && !filePath.startsWith(resolve(root, "dist/pdf-runtime") + "/")) {
    response.writeHead(404).end();
    return;
  }
  let size;
  try {
    const stats = statSync(filePath);
    if (!stats.isFile()) throw new Error("Not a public file.");
    size = stats.size;
  } catch {
    response.writeHead(404).end();
    return;
  }

  response.writeHead(200, {
    "Cache-Control": "no-store",
    "Content-Length": size,
    "Content-Type": contentTypes.get(extname(filePath)) || "application/octet-stream",
    "Referrer-Policy": "no-referrer",
    "X-Content-Type-Options": "nosniff"
  });
  if (request.method === "HEAD") {
    response.end();
    return;
  }
  createReadStream(filePath).pipe(response);
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Safe browser preview listening at http://127.0.0.1:${port}`);
});
