#!/usr/bin/env node

import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { parse } from "@babel/parser";

const root = process.cwd();
const documentPath = path.join(root, "documents/PROJECT_INFRA.md");
const sourceIndexPath = path.join(root, "documents/PROJECT_SOURCE_INDEX.md");
const sourceGroupDirectory = path.join(root, "documents/source-index");
const primaryMarkers = ["<!-- PROJECT-INDEX:START -->", "<!-- PROJECT-INDEX:END -->"];
const sourceMarkers = ["<!-- SOURCE-INDEX:START -->", "<!-- SOURCE-INDEX:END -->"];
const sourceExtensions = new Set([".js", ".mjs", ".cjs", ".jsx", ".ts", ".tsx", ".py", ".java"]);
const indexedExtensions = new Set([...sourceExtensions, ".html", ".css", ".sql", ".sh", ".jsonc", ".yaml", ".yml"]);
const excludedDirectories = new Set([
  ".git", ".wrangler", ".cache", ".pytest_cache", ".mypy_cache", ".next", ".turbo",
  "node_modules", "dist", "build", "coverage", "target", "vendor", "tmp", "temp"
]);
const featurePaths = {
  "APP-SHELL-001": ["frontend/main.tsx", "frontend/ToolCards.tsx", "page-routes.mjs"],
  "IMG-DOC-001": ["app.js", "image-ocr-word-core.mjs", "document-crop-core.mjs", "document-size-controls.js"],
  "IMG-DOC-OCR-001": ["app.js", "image-ocr-word-core.mjs", "ocr.js"],
  "WORD-PDF-001": ["app.js", "text-converter.js"],
  "PDF-WORD-001": ["app.js", "pdf-to-word-core.mjs", "ocr.js"],
  "WORD-EDIT-001": ["frontend/document-editor.ts", "text-converter.js", "app.js"],
  "PDF-EDIT-001": ["pdf-word-editor.js", "backend/document-edit.mjs", "backend/docproc/app.py"],
  "PDF-DIRECT-EDIT-001": ["pdf-preview-editor.js"],
  "PDF-UTILS-001": ["pdf-tools.js", "pdf-advanced-tools.js"],
  "APP-CORE-001": ["app.js"],
  "PDF-MERGE-001": ["pdf-tools.js"],
  "PDF-SPLIT-001": ["pdf-tools.js"],
  "PDF-REORDER-001": ["pdf-tools.js"],
  "PDF-ROTATE-001": ["pdf-tools.js"],
  "PDF-REMOVE-001": ["pdf-tools.js"],
  "PDF-EXTRACT-001": ["pdf-tools.js"],
  "PDF-COMPRESS-001": ["pdf-tools.js"],
  "PDF-RESIZE-001": ["pdf-tools.js", "document-size-core.mjs"],
  "PDF-WATERMARK-001": ["pdf-tools.js"],
  "PDF-FLATTEN-001": ["pdf-tools.js"],
  "PDF-TO-PPTX-001": ["pdf-advanced-tools.js"],
  "PDF-TO-EXCEL-001": ["pdf-advanced-tools.js"],
  "PPTX-TO-PDF-001": ["pdf-advanced-tools.js"],
  "XLSX-TO-PDF-001": ["pdf-advanced-tools.js"],
  "PDF-TO-JPG-001": ["pdf-advanced-tools.js"],
  "PDF-SIGN-001": ["pdf-advanced-tools.js", "signature-account.js"],
  "HTML-TO-PDF-001": ["pdf-advanced-tools.js"],
  "PDF-UNLOCK-001": ["pdf-advanced-tools.js"],
  "PDF-PDFA-001": ["pdf-advanced-tools.js"],
  "PDF-REPAIR-001": ["pdf-advanced-tools.js"],
  "PDF-PAGENUM-001": ["pdf-advanced-tools.js"],
  "PDF-OCR-001": ["pdf-advanced-tools.js", "ocr.js"],
  "PDF-COMPARE-001": ["pdf-advanced-tools.js"],
  "PDF-CROP-001": ["pdf-advanced-tools.js"],
  "PDF-FORMS-001": ["pdf-tools.js", "pdf-word-editor.js", "pdf-preview-editor.js"],
  "PDF-AI-SUMMARY-001": ["pdf-advanced-tools.js", "backend/ai.mjs", "cloudflare-ai.mjs"],
  "PDF-TRANSLATE-001": ["pdf-advanced-tools.js", "backend/ai.mjs", "cloudflare-ai.mjs"],
  "PDF-MARKDOWN-001": ["pdf-advanced-tools.js"],
  "PDF-WORKFLOW-001": ["pdf-advanced-tools.js", "pdf-tools.js"],
  "TEXT-TOOLS-001": ["text-to-word.js", "text-dictation.js", "audio-transcript.js", "speech-transcriber.js"],
  "JSON-COMPARE-001": ["code-tools.js", "code-tools-core.mjs"],
  "RESUME-001": ["resume-builder.js", "resume-builder-core.mjs"],
  "OCR-001": ["ocr.js", "app.js"],
  "FONT-MANAGER-001": ["font-manager.js", "font-manager-core.mjs", "google-font-catalog.mjs"],
  "SIZE-CONTROLS-001": ["document-size-controls.js", "document-size-core.mjs", "pdf-word-editor.js"],
  "AUTH-001": ["backend/email-auth.mjs", "backend/oauth.mjs", "backend/security.mjs", "studio.js"],
  "WORKSPACE-001": ["studio.js", "server.mjs"],
  "PROCESSING-001": ["backend/processing.mjs", "backend/worker.mjs", "backend/converter.py", "backend/docproc/app.py"],
  "SHARED-PREVIEW-001": ["app.js", "pdf-tools.js", "pdf-advanced-tools.js", "pdf-word-editor.js"],
  "SHARED-EXPORT-001": ["app.js", "pdf-tools.js", "pdf-advanced-tools.js", "frontend/document-editor.ts"],
  "SHARED-DOWNLOAD-001": ["app.js", "pdf-tools.js", "pdf-advanced-tools.js", "pdf-word-editor.js", "studio.js"],
  "INFRA-CLOUDFLARE-001": ["wrangler.jsonc", "cloudflare-worker.mjs", "functions/api/ai/[[path]].js", ".github/workflows/platform.yml"],
  "INFRA-API-001": ["server.mjs", "backend/"],
  "INFRA-DATABASE-001": ["backend/db.mjs", "backend/migrate.mjs", "migrations/"],
  "INFRA-CI-001": [".github/workflows/platform.yml"]
};
const sourceGroups = {
  "browser-pdf": (file) => ["pdf-tools.js", "pdf-advanced-tools.js", "pdf-word-editor.js", "pdf-preview-editor.js", "pdf-to-word-core.mjs", "pdf-ai-core.mjs"].includes(file),
  "browser-documents": (file) => ["app.js", "image-ocr-word-core.mjs", "document-crop-core.mjs", "document-size-controls.js", "document-size-core.mjs", "pdf-to-word-core.mjs", "text-converter.js", "text-to-word.js"].includes(file),
  "browser-features": (file) => !file.includes("/") && !["server.mjs", "index.html", "studio.html", "guide.html", "policies.html"].includes(file),
  "frontend-routing": (file) => file.startsWith("frontend/") || file === "page-routes.mjs",
  "backend-services": (file) => file.startsWith("backend/") || file === "server.mjs" || file.startsWith("cloudflare-") || file.startsWith("functions/"),
  "tests-and-poc": (file) => file.startsWith("tests/") || file.startsWith("e2e/") || file.startsWith("poc/"),
  "infrastructure": () => true
};
const routeMounts = {
  "backend/processing.mjs": "/api"
};
const symbolFeatureRules = {
  "pdf-tools.js": [
    [/merge|moveMerge/i, ["PDF-MERGE-001"]],
    [/split/i, ["PDF-SPLIT-001"]],
    [/organize|reorder/i, ["PDF-REORDER-001"]],
    [/rotate/i, ["PDF-ROTATE-001"]],
    [/remove/i, ["PDF-REMOVE-001"]],
    [/extract/i, ["PDF-EXTRACT-001"]],
    [/compress/i, ["PDF-COMPRESS-001"]],
    [/resize|paperSize/i, ["PDF-RESIZE-001"]],
    [/watermark/i, ["PDF-WATERMARK-001"]],
    [/flatten/i, ["PDF-FLATTEN-001"]],
    [/pdfForm|formField|FormFields/i, ["PDF-FORMS-001"]],
    [/selectPdfTool|showPdfToolHome|pdfToolFeatures|loadPdfLib|isPdfFile|parsePdfPageGroups|safePdfOutputName/i, ["PDF-UTILS-001"]],
    [/downloadPdfToolBlob/i, ["PDF-UTILS-001", "SHARED-DOWNLOAD-001"]],
    [/convertPdfToPdf|updatePdfToPdfMode/i, ["PDF-COMPRESS-001", "PDF-RESIZE-001", "PDF-WATERMARK-001", "PDF-FLATTEN-001"]]
  ],
  "pdf-advanced-tools.js": [
    [/convertPdfToPowerPoint/i, ["PDF-TO-PPTX-001"]],
    [/convertPdfToExcel/i, ["PDF-TO-EXCEL-001"]],
    [/convertPresentationToPdf/i, ["PPTX-TO-PDF-001"]],
    [/convertWorkbookToPdf/i, ["XLSX-TO-PDF-001"]],
    [/convertPdfToJpg/i, ["PDF-TO-JPG-001"]],
    [/sign|signature/i, ["PDF-SIGN-001"]],
    [/html|print/i, ["HTML-TO-PDF-001"]],
    [/unlock/i, ["PDF-UNLOCK-001"]],
    [/^pdfa$/i, ["PDF-PDFA-001"]],
    [/repair|rebuildPdfAsImages/i, ["PDF-REPAIR-001", "PDF-UNLOCK-001"]],
    [/numberPdfPages/i, ["PDF-PAGENUM-001"]],
    [/ocr/i, ["PDF-OCR-001"]],
    [/compare/i, ["PDF-COMPARE-001"]],
    [/crop/i, ["PDF-CROP-001"]],
    [/summar|runPdfAi/i, ["PDF-AI-SUMMARY-001"]],
    [/translat|runPdfAi/i, ["PDF-TRANSLATE-001"]],
    [/markdown/i, ["PDF-MARKDOWN-001"]],
    [/workflow/i, ["PDF-WORKFLOW-001"]],
    [/setupAdvancedTool|advancedDescriptions|fileRequirements|loadPdfJsAdvanced|loadPdfLibAdvanced|runAdvancedTool|readPdfPageTexts|loadPdf/i, ["PDF-UTILS-001"]],
    [/downloadAdvancedBlob/i, ["PDF-UTILS-001", "SHARED-DOWNLOAD-001"]]
  ],
  "app.js": [
    [/image|camera|crop|createPdf|createDocx|imageToPdf/i, ["IMG-DOC-001"]],
    [/ocr|recognize/i, ["IMG-DOC-OCR-001", "OCR-001"]],
    [/convertWordToPdf|sanitizeWordPreview|applyWordFontInformation|applyWordTableLayout/i, ["WORD-PDF-001"]],
    [/convertPdfToWord|buildPdfPreview|createWordSectionsFromPreview|extractPdfLines|fitPdfPageToWord|preparePdfOcr/i, ["PDF-WORD-001"]],
    [/convertWordToWord|applyWordFormatting|replaceWordText/i, ["WORD-EDIT-001"]],
    [/downloadBlob/i, ["SHARED-DOWNLOAD-001"]],
    [/Preview|preview/i, ["SHARED-PREVIEW-001"]],
    [/export|buildPdf|createDocx/i, ["SHARED-EXPORT-001"]]
  ],
  "pdf-word-editor.js": [
    [/exportPdfWord/i, ["PDF-EDIT-001", "SHARED-EXPORT-001"]],
    [/renderPdfWordFinalPreview|renderPdfWordSource|renderPdfWordPage/i, ["PDF-EDIT-001", "SHARED-PREVIEW-001"]],
    [/setPdfWordDownload/i, ["PDF-EDIT-001", "SHARED-DOWNLOAD-001"]],
    [/size|paper|target/i, ["SIZE-CONTROLS-001"]],
    [/PdfWord/i, ["PDF-EDIT-001"]]
  ],
  "pdf-preview-editor.js": [
    [/download/i, ["SHARED-DOWNLOAD-001"]],
    [/preview|render/i, ["SHARED-PREVIEW-001"]],
    [/export|generate|reflow/i, ["SHARED-EXPORT-001", "PDF-DIRECT-EDIT-001"]],
    [/form/i, ["PDF-FORMS-001"]],
    [/./, ["PDF-DIRECT-EDIT-001"]]
  ],
  "font-manager.js": [[/./, ["FONT-MANAGER-001"]]],
  "resume-builder.js": [[/download|export/i, ["RESUME-001", "SHARED-DOWNLOAD-001"]], [/./, ["RESUME-001"]]],
  "studio.js": [
    [/auth|login|register|session|csrf|profile/i, ["AUTH-001"]],
    [/download/i, ["WORKSPACE-001", "SHARED-DOWNLOAD-001"]],
    [/./, ["WORKSPACE-001"]]
  ],
  "frontend/document-editor.ts": [[/export/i, ["WORD-EDIT-001", "SHARED-EXPORT-001"]], [/./, ["WORD-EDIT-001"]]]
};
const symbolFeatureFallbacks = {
  "pdf-tools.js": ["PDF-UTILS-001"],
  "pdf-advanced-tools.js": ["PDF-UTILS-001"],
  "app.js": ["APP-CORE-001"]
};

const document = await readFile(documentPath, "utf8").catch(() => "");
const sourceIndex = await readFile(sourceIndexPath, "utf8").catch(() => "");
const oldPrimary = extractGenerated(document, primaryMarkers);
const oldSource = extractGenerated(sourceIndex, sourceMarkers);
const oldMetadata = parseGeneratedMetadata(oldPrimary);
const oldSourceMetadata = parseGeneratedMetadata(oldSource);
const oldGroupDocuments = await Promise.all(Object.keys(sourceGroups).map(async (group) => {
  const file = path.join(sourceGroupDirectory, `${group}.md`);
  return [group, await readFile(file, "utf8").catch(() => "")];
}));
const oldGroups = new Map(oldGroupDocuments);
const files = await collectFiles(root);
const parsed = await indexFiles(files);
const packageData = JSON.parse(await readFile(path.join(root, "package.json"), "utf8"));
const lockData = JSON.parse(await readFile(path.join(root, "package-lock.json"), "utf8"));
const commit = safeGit(["rev-parse", "HEAD"]) || "unavailable";
const fingerprint = createHash("sha256")
  .update(files.map((file) => `${file.relative}\0${file.content}\0`).join(""))
  .digest("hex");

const buildSourceIndex = (date, indexedCommit) => renderGenerated({
  files,
  parsed,
  packageData,
  lockData,
  fingerprint,
  date,
  indexedCommit
});
const buildGroupDocuments = (date, indexedCommit) => renderGroups({ files, parsed, fingerprint, date, indexedCommit });
const buildPrimary = (date, indexedCommit) => renderPrimary({ date, indexedCommit, fingerprint, files, parsed });

const mode = process.argv[2] ?? "update";
if (mode !== "update" && mode !== "--check") {
  console.error("Usage: node scripts/update-project-index.mjs [--check]");
  process.exitCode = 2;
} else if (mode === "--check") {
  if (!oldPrimary || !oldSource) {
    console.error("Project source index is missing; run npm run docs:update.");
    process.exitCode = 1;
  } else {
    const expectedPrimary = buildPrimary(oldMetadata.date, oldMetadata.commit);
    const expectedSource = buildSourceIndex(oldSourceMetadata.date, oldSourceMetadata.commit);
    const expectedGroups = buildGroupDocuments(oldSourceMetadata.date, oldSourceMetadata.commit);
    const metadataMatches = oldMetadata.date === oldSourceMetadata.date
      && oldMetadata.commit === oldSourceMetadata.commit;
    const groupsMatch = expectedGroups.every(({ group, content }) => {
      const current = oldGroups.get(group) ?? "";
      return extractGenerated(current, groupMarkers(group)) === content;
    });
    if (expectedPrimary !== oldPrimary || expectedSource !== oldSource || !metadataMatches || !groupsMatch) {
      console.error("Project source index is stale; run npm run docs:update and review the result.");
      process.exitCode = 1;
    } else {
      console.log(`Project source index is current (${files.length} files, ${parsed.symbols.length} symbols).`);
    }
  }
} else {
  const preservedDate = oldSourceMetadata.date || oldMetadata.date || new Date().toISOString().slice(0, 10);
  const baseCommit = oldSourceMetadata.commit || oldMetadata.commit || commit;
  const currentSource = buildSourceIndex(preservedDate, baseCommit);
  const sourceChanged = !oldSource || currentSource !== oldSource;
  const indexedDate = sourceChanged ? new Date().toISOString().slice(0, 10) : preservedDate;
  const indexedCommit = sourceChanged ? commit : baseCommit;
  const primaryGenerated = buildPrimary(indexedDate, indexedCommit);
  const sourceGenerated = buildSourceIndex(indexedDate, indexedCommit);
  const groupGenerated = buildGroupDocuments(indexedDate, indexedCommit);
  const nextDocument = replaceGenerated(document, primaryGenerated, primaryMarkers, "# KAI Studio Project Infrastructure");
  const nextSource = replaceGenerated(sourceIndex, sourceGenerated, sourceMarkers, "# KAI Studio — Generated source index");
  if (nextDocument !== document) {
    await writeFile(documentPath, nextDocument);
  }
  if (nextSource !== sourceIndex) {
    await writeFile(sourceIndexPath, nextSource);
  }
  let groupsUpdated = false;
  await mkdir(sourceGroupDirectory, { recursive: true });
  for (const { group, content } of groupGenerated) {
    const existing = oldGroups.get(group) ?? "";
    const next = replaceGenerated(existing, content, groupMarkers(group), `# KAI Studio — ${group} source index`);
    if (next !== existing) {
      await writeFile(path.join(sourceGroupDirectory, `${group}.md`), next);
      groupsUpdated = true;
    }
  }
  if (nextDocument !== document || nextSource !== sourceIndex || groupsUpdated) {
    console.log(`Updated source index: ${files.length} files, ${parsed.symbols.length} symbols.`);
  } else {
    console.log(`Source index unchanged: ${files.length} files, ${parsed.symbols.length} symbols.`);
  }
}

async function collectFiles(directory, relative = "") {
  const entries = await readdir(directory, { withFileTypes: true });
  const results = [];
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    if (entry.isDirectory()) {
      if (excludedDirectories.has(entry.name)) continue;
      results.push(...await collectFiles(path.join(directory, entry.name), path.join(relative, entry.name)));
      continue;
    }
    if (!entry.isFile() || !indexedExtensions.has(path.extname(entry.name).toLowerCase())) continue;
    const fileRelative = path.join(relative, entry.name).split(path.sep).join("/");
    if (fileRelative === "package-lock.json" || fileRelative.startsWith("documents/")) continue;
    if (/^(?:\.env(?:\..*)?|.*\.(?:min\.js|map|lock))$/.test(entry.name)) continue;
    const content = await readFile(path.join(directory, entry.name), "utf8");
    results.push({ relative: fileRelative, content });
  }
  return results;
}

async function indexFiles(sourceFiles) {
  const symbols = [];
  const imports = [];
  const routes = [];
  const pythonFiles = [];
  for (const file of sourceFiles) {
    const extension = path.extname(file.relative).toLowerCase();
    if ([".py"].includes(extension)) {
      pythonFiles.push(file);
    } else if ([".js", ".mjs", ".cjs", ".jsx", ".ts", ".tsx"].includes(extension)) {
      const results = parseTypeScript(file);
      symbols.push(...results.symbols);
      imports.push(...results.imports);
      routes.push(...results.routes);
    } else if (extension === ".java") {
      symbols.push(...parseJava(file));
    }
  }
  if (pythonFiles.length) {
    const pythonResult = parsePython(pythonFiles);
    symbols.push(...pythonResult.symbols);
    imports.push(...pythonResult.imports);
    routes.push(...pythonResult.routes);
  }
  symbols.sort(symbolOrder);
  imports.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line || a.module.localeCompare(b.module));
  routes.sort((a, b) => a.file.localeCompare(b.file) || a.start - b.start);
  return { symbols, imports, routes };
}

function parseTypeScript(file) {
  const extension = path.extname(file.relative).toLowerCase();
  const symbols = [];
  const imports = [];
  const routes = [];
  const plugins = ["jsx", "importAttributes"];
  if ([".ts", ".tsx"].includes(extension)) plugins.push("typescript");
  let ast;
  try {
    ast = parse(file.content, { sourceType: "unambiguous", sourceFilename: file.relative, plugins });
  } catch (error) {
    throw new Error(`Syntax error while indexing ${file.relative}: ${error.message}`);
  }
  const addSymbol = (node, name, type, signature = "", exported = false, component = false) => {
    if (!name || name === "default") return;
    symbols.push({
      file: file.relative,
      name,
      type: type === "Function" && component
        ? "Component or function"
        : type,
      start: node.loc.start.line,
      end: node.loc.end.line,
      signature: signature.replace(/\s+/g, " ").slice(0, 180),
      exported,
      features: symbolFeatureIds(file.relative, name)
    });
  };
  const importRecord = (module, node, imported) => {
    imports.push({
      file: file.relative,
      module,
      line: node.loc.start.line,
      imported: imported.join(", ")
    });
  };
  const signature = (node, name) => {
    const parameters = (node.params ?? []).map((parameter) => file.content.slice(parameter.start, parameter.end)).join(", ");
    const result = node.returnType ? file.content.slice(node.returnType.start, node.returnType.end) : "";
    return `${name}(${parameters})${result}`;
  };
  const sourceName = (node) => {
    if (!node) return "";
    if (node.type === "Identifier") return node.name;
    if (node.type === "StringLiteral") return node.value;
    if (node.type === "PrivateName") return `#${node.id.name}`;
    return file.content.slice(node.start, node.end);
  };
  const hasJsx = (node) => {
    let found = false;
    const walk = (child) => {
      if (!child || found || typeof child !== "object") return;
      if (child.type === "JSXElement" || child.type === "JSXFragment") {
        found = true;
        return;
      }
      for (const [key, value] of Object.entries(child)) {
        if (key === "loc" || key === "start" || key === "end" || key === "tokens" || key === "comments") continue;
        if (Array.isArray(value)) value.forEach(walk);
        else if (value && typeof value === "object") walk(value);
      }
    };
    walk(node);
    return found;
  };
  const visit = (node, exported = false, owner = "") => {
    if (!node || typeof node !== "object" || typeof node.type !== "string") return;
    if (node.type === "ImportDeclaration" || node.type === "ExportNamedDeclaration" || node.type === "ExportAllDeclaration") {
      if (node.source) {
        const names = (node.specifiers ?? []).map((specifier) =>
          sourceName(specifier.imported ?? specifier.local ?? specifier.exported)
        );
        importRecord(node.source.value, node, names);
      }
      if (node.declaration) visit(node.declaration, true, owner);
      return;
    }
    if (node.type === "CallExpression" && ["get", "post", "put", "patch", "delete"].includes(node.callee?.property?.name)
      && ["app", "router"].includes(node.callee?.object?.name) && node.arguments[0]?.type === "StringLiteral") {
      const method = node.callee.property.name.toUpperCase();
      const handler = node.arguments.at(-1);
      routes.push({
        file: file.relative,
        method,
        path: node.arguments[0].value,
        start: node.loc.start.line,
        end: node.loc.end.line,
        handler: handler?.type === "Identifier" ? handler.name
          : handler?.type === "CallExpression" ? `${handler.callee?.name ?? "wrapped callback"} (inline callback)`
            : "inline callback"
      });
    }
    if (node.type === "FunctionDeclaration") {
      const name = sourceName(node.id);
      addSymbol(node, name, "Function", signature(node, name), exported, /^[A-Z]/.test(name) && hasJsx(node.body));
    } else if (node.type === "ClassDeclaration" || node.type === "ClassExpression") {
      const name = sourceName(node.id) || "(anonymous class)";
      addSymbol(node, name, "Class", name, exported);
      owner = name;
    } else if (node.type === "ClassMethod" || node.type === "ClassPrivateMethod" || node.type === "ObjectMethod") {
      const name = sourceName(node.key);
      const fullName = node.kind === "constructor" ? `${owner || "class"}.constructor` : owner ? `${owner}.${name}` : name;
      addSymbol(node, fullName, node.kind === "constructor" ? "Constructor" : "Method", signature(node, name), exported);
    } else if (node.type === "TSInterfaceDeclaration" || node.type === "TSTypeAliasDeclaration" || node.type === "TSEnumDeclaration") {
      addSymbol(node, sourceName(node.id), node.type === "TSInterfaceDeclaration" ? "Interface" : node.type === "TSEnumDeclaration" ? "Enum" : "Type", "", exported);
    } else if (node.type === "VariableDeclaration") {
      for (const declaration of node.declarations) {
        if (!declaration.init) continue;
        if (declaration.id.type === "ArrayPattern" && declaration.init.type === "CallExpression"
          && declaration.init.callee?.type === "Identifier" && /^use[A-Z]/.test(declaration.init.callee.name)) {
          for (const binding of declaration.id.elements) {
            if (binding?.type === "Identifier") addSymbol(declaration, binding.name, "State binding", "", exported);
          }
          continue;
        }
        if (declaration.id.type !== "Identifier") continue;
        const name = declaration.id.name;
        if (declaration.init.type === "ArrowFunctionExpression" || declaration.init.type === "FunctionExpression") {
          addSymbol(declaration, name, "Function", signature(declaration.init, name), exported, /^[A-Z]/.test(name) && hasJsx(declaration.init.body));
        } else if ((node.kind === "const" && (/^[A-Z][A-Z0-9_]*$/.test(name)
          || exported || declaration.init.type === "ObjectExpression"
          || /(?:config|routes|features|tools|limits|bytes|count|version|state|store|cache|url)$/i.test(name)))
          || /(?:state|store)$/i.test(name)) {
          addSymbol(declaration, name, "Constant/configuration", "", exported);
        }
      }
    } else if (node.type === "ObjectProperty" && (node.value?.type === "ArrowFunctionExpression" || node.value?.type === "FunctionExpression")) {
      const name = sourceName(node.key);
      addSymbol(node, owner ? `${owner}.${name}` : name, "Function property", signature(node.value, name), exported);
    } else if (node.type === "TSMethodSignature" || node.type === "ClassProperty" || node.type === "PropertyDefinition") {
      if (node.type === "TSMethodSignature") {
        const name = sourceName(node.key);
        addSymbol(node, owner ? `${owner}.${name}` : name, "Method signature", signature(node, name), exported);
      }
    } else if (node.type === "CallExpression" && node.arguments[0]?.type === "StringLiteral") {
      const callee = node.callee?.type === "Identifier" ? node.callee.name : node.callee?.type;
      if (callee === "require" || callee === "Import") importRecord(node.arguments[0].value, node, []);
    }
    for (const [key, value] of Object.entries(node)) {
      if (key === "loc" || key === "start" || key === "end" || key === "tokens" || key === "comments") continue;
      if (Array.isArray(value)) value.forEach((child) => visit(child, false, owner));
      else if (value && typeof value === "object" && typeof value.type === "string") visit(value, false, owner);
    }
  };
  for (const statement of ast.program.body) visit(statement);
  return { symbols, imports, routes };
}

function parsePython(filesToParse) {
  const helper = [
    "import ast, json, sys",
    "files = json.load(sys.stdin)",
    "symbols, imports, routes = [], [], []",
    "for item in files:",
    "  tree = ast.parse(item['content'], filename=item['path'])",
    "  def visit(node, parent=''):",
    "    if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):",
    "      kind = 'Class' if isinstance(node, ast.ClassDef) else ('Method' if parent else 'Function')",
    "      name = (parent + '.' if parent and kind == 'Method' else '') + node.name",
    "      args = ast.unparse(node.args) if hasattr(node, 'args') and hasattr(ast, 'unparse') else ''",
    "      symbols.append({'file': item['path'], 'name': name, 'type': kind, 'start': node.lineno, 'end': getattr(node, 'end_lineno', node.lineno), 'signature': (node.name + '(' + args + ')')[:180], 'exported': not node.name.startswith('_'), 'features': []})",
    "      next_parent = node.name if isinstance(node, ast.ClassDef) else parent",
    "      if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):",
    "        for decorator in node.decorator_list:",
    "          if isinstance(decorator, ast.Call) and isinstance(decorator.func, ast.Attribute) and decorator.func.attr in ('get','post','put','patch','delete') and decorator.args and isinstance(decorator.args[0], ast.Constant) and isinstance(decorator.args[0].value, str):",
    "            routes.append({'file': item['path'], 'method': decorator.func.attr.upper(), 'path': decorator.args[0].value, 'start': decorator.lineno, 'end': getattr(node, 'end_lineno', node.lineno), 'handler': node.name})",
    "      for child in node.body: visit(child, next_parent)",
    "      return",
    "    if isinstance(node, (ast.Import, ast.ImportFrom)):",
    "      module = getattr(node, 'module', None) or ','.join(n.name for n in node.names)",
    "      imports.append({'file': item['path'], 'module': module, 'line': node.lineno, 'imported': ', '.join(n.name for n in node.names)})",
    "    for child in ast.iter_child_nodes(node): visit(child, parent)",
    "  visit(tree)",
    "print(json.dumps({'symbols': symbols, 'imports': imports, 'routes': routes}))"
  ].join("\n");
  let result;
  try {
    result = execFileSync("python3", ["-c", helper], {
      input: JSON.stringify(filesToParse.map(({ relative, content }) => ({ path: relative, content }))),
      encoding: "utf8",
      maxBuffer: 32 * 1024 * 1024
    });
  } catch (error) {
    throw new Error(`Could not AST-index Python sources (python3 is required): ${error.message}`);
  }
  const data = JSON.parse(result);
  for (const symbol of data.symbols) symbol.features = symbolFeatureIds(symbol.file, symbol.name);
  return data;
}

function parseJava(file) {
  const symbols = [];
  const lines = file.content.split(/\r?\n/);
  const classMatch = file.content.match(/\b(class|interface|enum)\s+([A-Za-z_$][\w$]*)/);
  if (classMatch) {
    const start = file.content.slice(0, classMatch.index).split(/\r?\n/).length;
    symbols.push({ file: file.relative, name: classMatch[2], type: "Class", start, end: lines.length, signature: classMatch[2], exported: true, features: featureIds(file.relative) });
  }
  return symbols;
}

function renderPrimary({ date, indexedCommit, fingerprint, files: sourceFiles, parsed }) {
  const rows = Object.entries(featurePaths).map(([id, paths]) => {
    const existing = paths.filter((candidate) => candidate.endsWith("/")
      ? sourceFiles.some((file) => file.relative.startsWith(candidate))
      : sourceFiles.some((file) => file.relative === candidate));
    const symbols = parsed.symbols.filter((symbol) => symbol.features.includes(id));
    return `| ${id} | ${existing.map((file) => sourceLink(file)).join(", ") || "No indexed source path"} | ${symbols.length} |`;
  }).join("\n");
  return [
    `- Last indexed: ${date}`,
    `- Indexed Git Commit: \`${indexedCommit}\` (base revision; indexed content also includes current working-tree changes)`,
    `- Index Schema Version: 1`,
    `- Source Index Status: ${fingerprint}`,
    `- Indexed files: ${sourceFiles.length}; AST symbols: ${parsed.symbols.length}; imports: ${parsed.imports.length}; HTTP routes: ${parsed.routes.length}`,
    `- Full [source-file, symbol, import and dependency index](PROJECT_SOURCE_INDEX.md#source-file-lookup) is maintained separately to keep this primary navigation document focused.`,
    "",
    "### Feature-to-source lookup",
    "",
    "| Feature ID | Indexed source paths | Indexed symbols |",
    "|---|---|---:|",
    rows
  ].join("\n");
}

function renderGenerated({ files: sourceFiles, parsed, packageData, lockData, fingerprint, date, indexedCommit }) {
  const lineCount = new Map(sourceFiles.map((file) => [file.relative, file.content.split(/\r?\n/).length]));
  const fileRows = sourceFiles.map((file) => {
    const features = featureIds(file.relative);
    const suffix = features.length ? features.join(", ") : "—";
    return `| ${sourceLink(file.relative)} | ${lineCount.get(file.relative)} | ${suffix} |`;
  }).join("\n");
  const deps = Object.entries({ ...packageData.dependencies, ...packageData.devDependencies })
    .map(([name, declared]) => {
      const packageInfo = lockData.packages?.[`node_modules/${name}`];
      const uses = parsed.imports.filter((item) => packageForImport(item.module, packageData.dependencies, packageData.devDependencies) === name);
      const locations = [...new Set(uses.map((item) => item.file))];
      const type = packageData.dependencies?.[name] ? "Runtime dependency" : "Development dependency";
      const commandUse = name === "typescript" && Object.values(packageData.scripts ?? {}).some((command) => /\btsc\b/.test(command));
      const typeSupport = name.startsWith("@types/");
      const usage = uses.length ? "Imported"
        : commandUse ? "Invoked by package script"
          : typeSupport ? "Type declarations/configuration"
            : "No static imports or script use detected";
      return `| \`${name}\` | ${packageInfo?.version ?? declared} (declared ${declared}) | ${type} | ${uses.length ? locations.map((file) => sourceLink(file)).join(", ") : "No static imports"} | ${usage} |`;
    }).join("\n");
  const featureRows = Object.entries(featurePaths).map(([id, paths]) => {
    const existing = paths.filter((candidate) => {
      if (candidate.endsWith("/")) return sourceFiles.some((file) => file.relative.startsWith(candidate));
      return lineCount.has(candidate);
    });
    const symbols = parsed.symbols.filter((symbol) => symbol.features.includes(id));
    return `| ${id} | ${existing.map((file) => sourceLink(file)).join(", ") || "No indexed source path"} | ${symbols.length} indexed symbols |`;
  }).join("\n");
  const grouped = Object.keys(sourceGroups).map((group) => {
    const members = sourceFiles.filter((file) => groupForFile(file.relative) === group);
    const symbolCount = parsed.symbols.filter((symbol) => groupForFile(symbol.file) === group).length;
    const importCount = parsed.imports.filter((item) => groupForFile(item.file) === group).length;
    const routeCount = parsed.routes.filter((item) => groupForFile(item.file) === group).length;
    return `| [${group}](source-index/${group}.md#function-and-symbol-lookup) | ${members.length} | ${symbolCount} | ${importCount} | ${routeCount} |`;
  }).join("\n");
  return [
    "# KAI Studio — Generated source index",
    "",
    "This concise lookup is generated. Start with the relevant feature ID in [`PROJECT_INFRA.md`](PROJECT_INFRA.md#feature-lookup), then open only its matching source-group index. The group files contain complete symbol and import rows; do not read unrelated groups.",
    "",
    `- Last indexed: ${date}`,
    `- Indexed Git Commit: \`${indexedCommit}\` (base revision; indexed content also includes current working-tree changes)`,
    `- Index Schema Version: 1`,
    `- Source Index Status: ${fingerprint}`,
    `- Indexed files: ${sourceFiles.length}; AST symbols: ${parsed.symbols.length}; imports: ${parsed.imports.length}; HTTP routes: ${parsed.routes.length}`,
    "",
    "### Targeted source-group indexes",
    "",
    "| Source group | Files | Symbols | Import sites | HTTP routes |",
    "|---|---:|---:|---:|---:|",
    grouped,
    "",
    "### Feature-to-source lookup",
    "",
    "| Feature ID | Indexed source paths | Indexed symbols |",
    "|---|---|---:|",
    featureRows,
    "",
    "### Source-file lookup",
    "",
    "| File path | Lines | Feature IDs |",
    "|---|---:|---|",
    fileRows,
    "",
    "### Direct npm dependency inventory",
    "",
    "Resolved versions come from `package-lock.json`; runtime installation state is not asserted by this index. Browser libraries loaded from CDNs are listed in the manually maintained external runtime dependency notes above.",
    "",
    "| Package | Resolved / declared version | Dependency type | Static import sites | Usage status |",
    "|---|---|---|---|---|",
    deps
  ].join("\n");
}

function renderGroups({ files: sourceFiles, parsed, fingerprint, date, indexedCommit }) {
  return Object.keys(sourceGroups).map((group) => {
    const groupFiles = sourceFiles.filter((file) => groupForFile(file.relative) === group);
    const fileSet = new Set(groupFiles.map((file) => file.relative));
    const symbols = parsed.symbols.filter((symbol) => fileSet.has(symbol.file));
    const imports = parsed.imports.filter((item) => fileSet.has(item.file));
    const routes = parsed.routes.filter((item) => fileSet.has(item.file));
    const fileRows = groupFiles.map((file) =>
      `| ${sourceLink(file.relative, undefined, "../../")} | ${file.content.split(/\r?\n/).length} | ${featureIds(file.relative).join(", ") || "—"} |`
    ).join("\n");
    const symbolRows = symbols.map((symbol) =>
      `| ${escapeCell(symbol.name)} | ${escapeCell(symbol.type)} | ${sourceLink(symbol.file, symbol.start, "../../")} | ${symbol.start}–${symbol.end} | ${symbol.features.join(", ") || "—"} | ${symbol.exported ? "Exported" : "Internal"}${symbol.signature ? `<br>\`${escapeCell(symbol.signature)}\`` : ""} |`
    ).join("\n");
    const importRows = imports.map((item) =>
      `| ${sourceLink(item.file, item.line, "../../")} | ${item.line} | \`${escapeCell(item.module)}\` | ${escapeCell(item.imported) || "side effect/dynamic"} |`
    ).join("\n");
    const routeRows = routes.map((route) => {
      const base = routeMounts[route.file] ?? "";
      const fullPath = base ? `${base}${route.path === "/" ? "" : route.path}` : route.path;
      return `| ${route.method} | \`${escapeCell(fullPath)}\` | ${sourceLink(route.file, route.start, "../../")} | ${route.start}–${route.end} | ${escapeCell(route.handler)} |`;
    }).join("\n");
    const content = [
      `## ${group} — generated source mapping`,
      "",
      `- Last indexed: ${date}`,
      `- Indexed Git Commit: \`${indexedCommit}\``,
      `- Index Schema Version: 1`,
      `- Source Index Status: ${fingerprint}`,
      `- Files: ${groupFiles.length}; symbols: ${symbols.length}; imports: ${imports.length}; HTTP routes: ${routes.length}`,
      "",
      "### Source-file lookup",
      "",
      "| File | Lines | Feature IDs |",
      "|---|---:|---|",
      fileRows,
      "",
      "### Function and symbol lookup",
      "",
      "Source locations are 1-based inclusive. The Python and Java parser limitations are stated in the primary index. Import sites are static syntax only; runtime dispatch and dynamic browser wiring are not a complete call graph.",
      "",
      "| Symbol | Type | File | Lines | Feature IDs | Visibility / signature |",
      "|---|---|---|---|---|---|",
      symbolRows,
      "",
      "### Static import lookup",
      "",
      "| Importing file | Line | Module | Imported names |",
      "|---|---:|---|---|",
      importRows,
      "",
      "### HTTP route registrations",
      "",
      "Routes are statically identified from Express `app`/`router` registrations and FastAPI decorators. Express mount prefixes are combined only where explicitly mapped; callback behavior, request/response schemas and middleware semantics still require reading the handler.",
      "",
      "| Method | Path | Handler file | Registration / handler lines | Handler |",
      "|---|---|---|---:|---|",
      routeRows
    ].join("\n");
    return { group, content };
  });
}

function groupForFile(file) {
  for (const [group, matches] of Object.entries(sourceGroups)) {
    if (group !== "infrastructure" && matches(file)) return group;
  }
  return "infrastructure";
}

function featureIds(file) {
  return Object.entries(featurePaths)
    .filter(([, paths]) => paths.some((candidate) => candidate.endsWith("/")
      ? file.startsWith(candidate)
      : file === candidate))
    .map(([id]) => id);
}

function symbolFeatureIds(file, name) {
  const rules = symbolFeatureRules[file];
  if (!rules) return featureIds(file);
  const matched = rules.filter(([pattern]) => pattern.test(name)).flatMap(([, ids]) => ids);
  return [...new Set(matched.length ? matched : symbolFeatureFallbacks[file] ?? featureIds(file))];
}

function packageForImport(module, dependencies = {}, devDependencies = {}) {
  if (!module || module.startsWith(".") || module.startsWith("/") || module.startsWith("node:")) return "";
  const name = module.startsWith("@") ? module.split("/").slice(0, 2).join("/") : module.split("/")[0];
  return Object.hasOwn(dependencies, name) || Object.hasOwn(devDependencies, name) ? name : "";
}

function sourceLink(file, line, prefix = "../") {
  const target = file.split("/").map(encodeURIComponent).join("/");
  return `[\`${escapeCell(file)}\`](${prefix}${target}${line ? `#L${line}` : ""})`;
}

function groupMarkers(group) {
  return [`<!-- SYMBOL-GROUP:${group}:START -->`, `<!-- SYMBOL-GROUP:${group}:END -->`];
}

function symbolOrder(a, b) {
  return a.file.localeCompare(b.file) || a.start - b.start || a.name.localeCompare(b.name);
}

function safeGit(args) {
  try {
    return execFileSync("git", args, { cwd: root, encoding: "utf8" }).trim();
  } catch {
    return "";
  }
}

function extractGenerated(document, [startMarker, endMarker]) {
  const start = document.indexOf(startMarker);
  const end = document.indexOf(endMarker);
  if (start < 0 || end < start) return "";
  return document.slice(start + startMarker.length, end).replace(/^\n/, "").replace(/\n$/, "");
}

function parseGeneratedMetadata(generated) {
  return {
    date: generated.match(/^- Last indexed: (.+)$/m)?.[1] ?? "",
    commit: generated.match(/^- Indexed Git Commit: `([^`]+)`/m)?.[1] ?? ""
  };
}

function replaceGenerated(document, generated, [startMarker, endMarker], title) {
  const hasMarkers = document.includes(startMarker) && document.includes(endMarker);
  if (hasMarkers) {
    const start = document.indexOf(startMarker) + startMarker.length;
    const end = document.indexOf(endMarker);
    return `${document.slice(0, start)}\n${generated}\n${document.slice(end)}`;
  }
  const body = document || `${title}\n`;
  return `${body.trimEnd()}\n\n${startMarker}\n${generated}\n${endMarker}\n`;
}

function escapeCell(value) {
  return String(value ?? "").replaceAll("|", "\\|").replaceAll("\n", " ").replaceAll("`", "'");
}
