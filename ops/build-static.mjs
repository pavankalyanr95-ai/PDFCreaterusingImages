import { cp, copyFile, mkdir, mkdtemp, readdir, rename, rm } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "vite";
import { publicAssets } from "../public-assets.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
export async function writePublicAssets(directory) {
  if ((await readdir(directory)).length) throw new Error("Static build destination must be empty.");
  for (const file of [...publicAssets.filter((asset) => !["react-shell.js", "pdf-runtime.js"].includes(asset)), "_headers"]) {
    const destination = join(directory, file);
    await mkdir(dirname(destination), { recursive: true });
    await copyFile(join(root, file), destination);
  }
  await build({
    configFile: join(root, "vite.config.mjs"),
    root,
    build: { outDir: directory, emptyOutDir: false }
  });
  await build({
    configFile: join(root, "vite.pdf-runtime.config.mjs"),
    root,
    build: { outDir: directory, emptyOutDir: false }
  });
  const runtimeDirectory = join(directory, "pdf-runtime");
  await mkdir(runtimeDirectory, { recursive: true });
  await Promise.all([
    copyFile(
      join(root, "node_modules/pdfjs-dist/build/pdf.worker.min.mjs"),
      join(runtimeDirectory, "pdf.worker.min.mjs")
    ),
    copyFile(
      join(root, "node_modules/@pdf-lib/fontkit/dist/fontkit.umd.min.js"),
      join(runtimeDirectory, "fontkit.umd.min.js")
    )
  ]);
  await cp(join(root, "node_modules/pdfjs-dist/cmaps"), join(runtimeDirectory, "cmaps"), { recursive: true });
  await cp(join(root, "node_modules/pdfjs-dist/standard_fonts"), join(runtimeDirectory, "standard_fonts"), { recursive: true });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const output = join(root, "dist");
  const staging = await mkdtemp(join(root, ".dist-"));
  try {
    await writePublicAssets(staging);
    await rm(output, { recursive: true, force: true });
    await rename(staging, output);
    console.log(`Built ${publicAssets.length} public assets and Cloudflare headers in dist/`);
  } finally {
    await rm(staging, { recursive: true, force: true });
  }
}
