# KAI Studio — infrastructure source index

<!-- SYMBOL-GROUP:infrastructure:START -->
## infrastructure — generated source mapping

- Last indexed: 2026-12-17
- Indexed Git Commit: `d54094928ab460399d8b0e78fb0b1d3ff92e0647`
- Index Schema Version: 1
- Source Index Status: 95b342771a570e5000eeb90720ca91e7cfbe372d9fc97ac85d38de8da5c7cb21
- Files: 20; symbols: 54; imports: 24; HTTP routes: 0

### Source-file lookup

| File | Lines | Feature IDs |
|---|---:|---|
| [`.github/workflows/platform.yml`](../../.github/workflows/platform.yml) | 69 | INFRA-CLOUDFLARE-001, INFRA-CI-001 |
| [`guide.html`](../../guide.html) | 91 | — |
| [`index.html`](../../index.html) | 1685 | — |
| [`migrations/001_identity.sql`](../../migrations/001_identity.sql) | 66 | INFRA-DATABASE-001 |
| [`migrations/002_processing.sql`](../../migrations/002_processing.sql) | 41 | INFRA-DATABASE-001 |
| [`ops/backup.sh`](../../ops/backup.sh) | 18 | — |
| [`ops/build-static.mjs`](../../ops/build-static.mjs) | 67 | — |
| [`ops/init-db.sh`](../../ops/init-db.sh) | 17 | — |
| [`ops/init-secrets.mjs`](../../ops/init-secrets.mjs) | 26 | — |
| [`ops/local-defaults.mjs`](../../ops/local-defaults.mjs) | 4 | — |
| [`ops/local.sh`](../../ops/local.sh) | 72 | — |
| [`ops/onlyoffice-entrypoint.sh`](../../ops/onlyoffice-entrypoint.sh) | 11 | — |
| [`ops/preview.mjs`](../../ops/preview.mjs) | 83 | — |
| [`ops/restore.sh`](../../ops/restore.sh) | 13 | — |
| [`ops/scheduled-backup.sh`](../../ops/scheduled-backup.sh) | 9 | — |
| [`ops/update-google-font-catalog.mjs`](../../ops/update-google-font-catalog.mjs) | 38 | — |
| [`policies.html`](../../policies.html) | 79 | — |
| [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs) | 749 | — |
| [`src/Main.java`](../../src/Main.java) | 204 | — |
| [`studio.html`](../../studio.html) | 134 | — |

### Function and symbol lookup

Source locations are 1-based inclusive. The Python and Java parser limitations are stated in the primary index. Import sites are static syntax only; runtime dispatch and dynamic browser wiring are not a complete call graph.

| Symbol | Type | File | Lines | Feature IDs | Visibility / signature |
|---|---|---|---|---|---|
| writePublicAssets | Function | [`ops/build-static.mjs`](../../ops/build-static.mjs#L9) | 9–53 | — | Exported<br>`writePublicAssets(directory)` |
| catalogUrl | Constant/configuration | [`ops/update-google-font-catalog.mjs`](../../ops/update-google-font-catalog.mjs#L4) | 4–4 | — | Internal |
| outputUrl | Constant/configuration | [`ops/update-google-font-catalog.mjs`](../../ops/update-google-font-catalog.mjs#L5) | 5–5 | — | Internal |
| featurePaths | Constant/configuration | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L22) | 22–78 | — | Internal |
| sourceGroups | Constant/configuration | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L79) | 79–87 | — | Internal |
| browser-pdf | Function property | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L80) | 80–80 | — | Internal<br>`browser-pdf(file)` |
| browser-documents | Function property | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L81) | 81–81 | — | Internal<br>`browser-documents(file)` |
| browser-features | Function property | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L82) | 82–82 | — | Internal<br>`browser-features(file)` |
| frontend-routing | Function property | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L83) | 83–83 | — | Internal<br>`frontend-routing(file)` |
| backend-services | Function property | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L84) | 84–84 | — | Internal<br>`backend-services(file)` |
| tests-and-poc | Function property | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L85) | 85–85 | — | Internal<br>`tests-and-poc(file)` |
| infrastructure | Function property | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L86) | 86–86 | — | Internal<br>`infrastructure()` |
| routeMounts | Constant/configuration | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L88) | 88–90 | — | Internal |
| symbolFeatureRules | Constant/configuration | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L91) | 91–162 | — | Internal |
| symbolFeatureFallbacks | Constant/configuration | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L163) | 163–167 | — | Internal |
| buildSourceIndex | Function | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L189) | 189–197 | — | Internal<br>`buildSourceIndex(date, indexedCommit)` |
| buildGroupDocuments | Function | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L198) | 198–198 | — | Internal<br>`buildGroupDocuments(date, indexedCommit)` |
| buildPrimary | Function | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L199) | 199–199 | — | Internal<br>`buildPrimary(date, indexedCommit)` |
| collectFiles | Function | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L261) | 261–278 | — | Internal<br>`collectFiles(directory, relative = "")` |
| indexFiles | Function | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L280) | 280–308 | — | Internal<br>`indexFiles(sourceFiles)` |
| routes | Constant/configuration | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L283) | 283–283 | — | Internal |
| parseTypeScript | Function | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L310) | 310–456 | — | Internal<br>`parseTypeScript(file)` |
| routes | Constant/configuration | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L314) | 314–314 | — | Internal |
| addSymbol | Function | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L323) | 323–337 | — | Internal<br>`addSymbol(node, name, type, signature = "", exported = false, component = false)` |
| importRecord | Function | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L338) | 338–345 | — | Internal<br>`importRecord(module, node, imported)` |
| signature | Function | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L346) | 346–350 | — | Internal<br>`signature(node, name)` |
| sourceName | Function | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L351) | 351–357 | — | Internal<br>`sourceName(node)` |
| hasJsx | Function | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L358) | 358–374 | — | Internal<br>`hasJsx(node)` |
| walk | Function | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L360) | 360–371 | — | Internal<br>`walk(child)` |
| visit | Function | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L375) | 375–453 | — | Internal<br>`visit(node, exported = false, owner = "")` |
| parsePython | Function | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L458) | 458–498 | — | Internal<br>`parsePython(filesToParse)` |
| parseJava | Function | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L500) | 500–509 | — | Internal<br>`parseJava(file)` |
| renderPrimary | Function | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L511) | 511–533 | — | Internal<br>`renderPrimary({ date, indexedCommit, fingerprint, files: sourceFiles, parsed })` |
| renderGenerated | Function | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L535) | 535–608 | — | Internal<br>`renderGenerated({ files: sourceFiles, parsed, packageData, lockData, fingerprint, date, indexedCommit })` |
| lineCount | Constant/configuration | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L536) | 536–536 | — | Internal |
| features | Constant/configuration | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L538) | 538–538 | — | Internal |
| symbolCount | Constant/configuration | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L566) | 566–566 | — | Internal |
| importCount | Constant/configuration | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L567) | 567–567 | — | Internal |
| routeCount | Constant/configuration | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L568) | 568–568 | — | Internal |
| renderGroups | Function | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L610) | 610–670 | — | Internal<br>`renderGroups({ files: sourceFiles, parsed, fingerprint, date, indexedCommit })` |
| routes | Constant/configuration | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L616) | 616–616 | — | Internal |
| groupForFile | Function | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L672) | 672–677 | — | Internal<br>`groupForFile(file)` |
| featureIds | Function | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L679) | 679–685 | — | Internal<br>`featureIds(file)` |
| symbolFeatureIds | Function | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L687) | 687–692 | — | Internal<br>`symbolFeatureIds(file, name)` |
| packageForImport | Function | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L694) | 694–698 | — | Internal<br>`packageForImport(module, dependencies = {}, devDependencies = {})` |
| sourceLink | Function | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L700) | 700–703 | — | Internal<br>`sourceLink(file, line, prefix = "../")` |
| groupMarkers | Function | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L705) | 705–707 | — | Internal<br>`groupMarkers(group)` |
| symbolOrder | Function | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L709) | 709–711 | — | Internal<br>`symbolOrder(a, b)` |
| safeGit | Function | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L713) | 713–719 | — | Internal<br>`safeGit(args)` |
| extractGenerated | Function | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L721) | 721–726 | — | Internal<br>`extractGenerated(document, [startMarker, endMarker])` |
| parseGeneratedMetadata | Function | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L728) | 728–733 | — | Internal<br>`parseGeneratedMetadata(generated)` |
| replaceGenerated | Function | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L735) | 735–744 | — | Internal<br>`replaceGenerated(document, generated, [startMarker, endMarker], title)` |
| escapeCell | Function | [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L746) | 746–748 | — | Internal<br>`escapeCell(value)` |
| Main | Class | [`src/Main.java`](../../src/Main.java#L21) | 21–204 | — | Exported<br>`Main` |

### Static import lookup

| Importing file | Line | Module | Imported names |
|---|---:|---|---|
| [`ops/build-static.mjs`](../../ops/build-static.mjs#L1) | 1 | `node:fs/promises` | cp, copyFile, mkdir, mkdtemp, readdir, rename, rm, writeFile |
| [`ops/build-static.mjs`](../../ops/build-static.mjs#L2) | 2 | `node:path` | dirname, join |
| [`ops/build-static.mjs`](../../ops/build-static.mjs#L3) | 3 | `node:url` | fileURLToPath, pathToFileURL |
| [`ops/build-static.mjs`](../../ops/build-static.mjs#L4) | 4 | `vite` | build |
| [`ops/build-static.mjs`](../../ops/build-static.mjs#L5) | 5 | `../public-assets.mjs` | publicAssets |
| [`ops/build-static.mjs`](../../ops/build-static.mjs#L6) | 6 | `../page-routes.mjs` | pageRoutes |
| [`ops/init-secrets.mjs`](../../ops/init-secrets.mjs#L1) | 1 | `node:crypto` | randomBytes |
| [`ops/init-secrets.mjs`](../../ops/init-secrets.mjs#L2) | 2 | `node:fs` | chmodSync, lstatSync, mkdirSync, writeFileSync |
| [`ops/init-secrets.mjs`](../../ops/init-secrets.mjs#L3) | 3 | `node:os` | os |
| [`ops/init-secrets.mjs`](../../ops/init-secrets.mjs#L4) | 4 | `node:path` | path |
| [`ops/preview.mjs`](../../ops/preview.mjs#L1) | 1 | `node:fs` | createReadStream, statSync |
| [`ops/preview.mjs`](../../ops/preview.mjs#L2) | 2 | `node:http` | createServer |
| [`ops/preview.mjs`](../../ops/preview.mjs#L3) | 3 | `node:url` | fileURLToPath |
| [`ops/preview.mjs`](../../ops/preview.mjs#L4) | 4 | `node:path` | extname, resolve |
| [`ops/preview.mjs`](../../ops/preview.mjs#L5) | 5 | `../public-assets.mjs` | publicAssets |
| [`ops/preview.mjs`](../../ops/preview.mjs#L6) | 6 | `../page-routes.mjs` | pageRoutes |
| [`ops/update-google-font-catalog.mjs`](../../ops/update-google-font-catalog.mjs#L1) | 1 | `node:fs/promises` | writeFile |
| [`ops/update-google-font-catalog.mjs`](../../ops/update-google-font-catalog.mjs#L2) | 2 | `node:url` | fileURLToPath |
| [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L3) | 3 | `node:crypto` | createHash |
| [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L4) | 4 | `node:child_process` | execFileSync |
| [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L5) | 5 | `node:fs/promises` | mkdir, readFile, readdir, writeFile |
| [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L6) | 6 | `node:path` | path |
| [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L7) | 7 | `node:process` | process |
| [`scripts/update-project-index.mjs`](../../scripts/update-project-index.mjs#L8) | 8 | `@babel/parser` | parse |

### HTTP route registrations

Routes are statically identified from Express `app`/`router` registrations and FastAPI decorators. Express mount prefixes are combined only where explicitly mapped; callback behavior, request/response schemas and middleware semantics still require reading the handler.

| Method | Path | Handler file | Registration / handler lines | Handler |
|---|---|---|---:|---|

<!-- SYMBOL-GROUP:infrastructure:END -->
