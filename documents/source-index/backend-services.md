# KAI Studio — backend-services source index

<!-- SYMBOL-GROUP:backend-services:START -->
## backend-services — generated source mapping

- Last indexed: 2026-12-18
- Indexed Git Commit: `21a19d1d2f7ad4de14c496ff08e814080a8b7d22`
- Index Schema Version: 1
- Source Index Status: d703e8f4799d8f84dcf09b2637104959a89fd839248ce6889850f22bf3dee3d5
- Files: 17; symbols: 153; imports: 102; HTTP routes: 53

### Source-file lookup

| File | Lines | Feature IDs |
|---|---:|---|
| [`backend/ai_service.py`](../../backend/ai_service.py) | 224 | INFRA-API-001 |
| [`backend/ai.mjs`](../../backend/ai.mjs) | 53 | PDF-AI-SUMMARY-001, PDF-TRANSLATE-001, INFRA-API-001 |
| [`backend/converter.py`](../../backend/converter.py) | 96 | PROCESSING-001, INFRA-API-001 |
| [`backend/db.mjs`](../../backend/db.mjs) | 39 | INFRA-API-001, INFRA-DATABASE-001 |
| [`backend/docproc/app.py`](../../backend/docproc/app.py) | 869 | PDF-EDIT-001, PROCESSING-001, INFRA-API-001 |
| [`backend/document-edit.mjs`](../../backend/document-edit.mjs) | 427 | PDF-EDIT-001, INFRA-API-001 |
| [`backend/email-auth.mjs`](../../backend/email-auth.mjs) | 140 | AUTH-001, INFRA-API-001 |
| [`backend/import-sqlite.mjs`](../../backend/import-sqlite.mjs) | 26 | INFRA-API-001 |
| [`backend/migrate.mjs`](../../backend/migrate.mjs) | 33 | INFRA-API-001, INFRA-DATABASE-001 |
| [`backend/oauth.mjs`](../../backend/oauth.mjs) | 155 | AUTH-001, INFRA-API-001 |
| [`backend/processing.mjs`](../../backend/processing.mjs) | 168 | PROCESSING-001, INFRA-API-001 |
| [`backend/security.mjs`](../../backend/security.mjs) | 87 | AUTH-001, INFRA-API-001 |
| [`backend/set-admin.mjs`](../../backend/set-admin.mjs) | 12 | INFRA-API-001 |
| [`backend/signatures.mjs`](../../backend/signatures.mjs) | 59 | INFRA-API-001 |
| [`backend/worker.mjs`](../../backend/worker.mjs) | 179 | PROCESSING-001, INFRA-API-001 |
| [`functions/api/ai/[[path]].js`](../../functions/api/ai/%5B%5Bpath%5D%5D.js) | 6 | INFRA-CLOUDFLARE-001 |
| [`server.mjs`](../../server.mjs) | 146 | WORKSPACE-001, INFRA-API-001 |

### Function and symbol lookup

Source locations are 1-based inclusive. The Python and Java parser limitations are stated in the primary index. Import sites are static syntax only; runtime dispatch and dynamic browser wiring are not a complete call graph.

| Symbol | Type | File | Lines | Feature IDs | Visibility / signature |
|---|---|---|---|---|---|
| BoundedHTTPServer | Class | [`backend/ai_service.py`](../../backend/ai_service.py#L30) | 30–51 | INFRA-API-001 | Exported<br>`BoundedHTTPServer()` |
| BoundedHTTPServer.__init__ | Method | [`backend/ai_service.py`](../../backend/ai_service.py#L33) | 33–35 | INFRA-API-001 | Internal<br>`__init__(self, address, handler)` |
| BoundedHTTPServer.process_request | Method | [`backend/ai_service.py`](../../backend/ai_service.py#L37) | 37–45 | INFRA-API-001 | Exported<br>`process_request(self, request, client_address)` |
| BoundedHTTPServer.process_request_thread | Method | [`backend/ai_service.py`](../../backend/ai_service.py#L47) | 47–51 | INFRA-API-001 | Exported<br>`process_request_thread(self, request, client_address)` |
| split_text | Function | [`backend/ai_service.py`](../../backend/ai_service.py#L54) | 54–74 | INFRA-API-001 | Exported<br>`split_text(text, limit)` |
| _get_summary_pipeline | Function | [`backend/ai_service.py`](../../backend/ai_service.py#L77) | 77–87 | INFRA-API-001 | Internal<br>`_get_summary_pipeline()` |
| _get_translation_model | Function | [`backend/ai_service.py`](../../backend/ai_service.py#L90) | 90–98 | INFRA-API-001 | Internal<br>`_get_translation_model()` |
| summarize | Function | [`backend/ai_service.py`](../../backend/ai_service.py#L101) | 101–124 | INFRA-API-001 | Exported<br>`summarize(text)` |
| translate | Function | [`backend/ai_service.py`](../../backend/ai_service.py#L127) | 127–151 | INFRA-API-001 | Exported<br>`translate(text, source, target)` |
| handle_request | Function | [`backend/ai_service.py`](../../backend/ai_service.py#L154) | 154–166 | INFRA-API-001 | Exported<br>`handle_request(path, body)` |
| Handler | Class | [`backend/ai_service.py`](../../backend/ai_service.py#L169) | 169–211 | INFRA-API-001 | Exported<br>`Handler()` |
| Handler.log_message | Method | [`backend/ai_service.py`](../../backend/ai_service.py#L172) | 172–173 | INFRA-API-001 | Exported<br>`log_message(self, _format, *_args)` |
| Handler._send | Method | [`backend/ai_service.py`](../../backend/ai_service.py#L175) | 175–182 | INFRA-API-001 | Internal<br>`_send(self, status, payload)` |
| Handler.do_GET | Method | [`backend/ai_service.py`](../../backend/ai_service.py#L184) | 184–188 | INFRA-API-001 | Exported<br>`do_GET(self)` |
| Handler.do_POST | Method | [`backend/ai_service.py`](../../backend/ai_service.py#L190) | 190–211 | INFRA-API-001 | Exported<br>`do_POST(self)` |
| main | Function | [`backend/ai_service.py`](../../backend/ai_service.py#L214) | 214–219 | INFRA-API-001 | Exported<br>`main()` |
| mountAi | Function | [`backend/ai.mjs`](../../backend/ai.mjs#L6) | 6–52 | PDF-AI-SUMMARY-001, PDF-TRANSLATE-001, INFRA-API-001 | Exported<br>`mountAi(app, { requireSameOrigin, rateLimit, asyncRoute, serviceUrl = process.env.AI_SERVICE_URL \|\| 'http://127.0.0.1:8001', fetchImpl = fetch })` |
| progress | Function | [`backend/converter.py`](../../backend/converter.py#L18) | 18–19 | PROCESSING-001, INFRA-API-001 | Exported<br>`progress(value)` |
| command | Function | [`backend/converter.py`](../../backend/converter.py#L22) | 22–24 | PROCESSING-001, INFRA-API-001 | Exported<br>`command(*args)` |
| page_count | Function | [`backend/converter.py`](../../backend/converter.py#L27) | 27–32 | PROCESSING-001, INFRA-API-001 | Exported<br>`page_count(source)` |
| convert | Function | [`backend/converter.py`](../../backend/converter.py#L35) | 35–78 | PROCESSING-001, INFRA-API-001 | Exported<br>`convert(kind, mime, source, dest)` |
| secret | Function | [`backend/db.mjs`](../../backend/db.mjs#L5) | 5–9 | INFRA-API-001, INFRA-DATABASE-001 | Exported<br>`secret(name)` |
| pool | Constant/configuration | [`backend/db.mjs`](../../backend/db.mjs#L11) | 11–18 | INFRA-API-001, INFRA-DATABASE-001 | Exported |
| transaction | Function | [`backend/db.mjs`](../../backend/db.mjs#L21) | 21–34 | INFRA-API-001, INFRA-DATABASE-001 | Exported<br>`transaction(fn)` |
| audit | Function | [`backend/db.mjs`](../../backend/db.mjs#L36) | 36–38 | INFRA-API-001, INFRA-DATABASE-001 | Exported<br>`audit(client, userId, action)` |
| lifespan | Function | [`backend/docproc/app.py`](../../backend/docproc/app.py#L45) | 45–54 | PDF-EDIT-001, PROCESSING-001, INFRA-API-001 | Exported<br>`lifespan(_app: FastAPI)` |
| installed_font_families | Function | [`backend/docproc/app.py`](../../backend/docproc/app.py#L69) | 69–85 | PDF-EDIT-001, PROCESSING-001, INFRA-API-001 | Exported<br>`installed_font_families()` |
| normalized_pdf_font_name | Function | [`backend/docproc/app.py`](../../backend/docproc/app.py#L88) | 88–89 | PDF-EDIT-001, PROCESSING-001, INFRA-API-001 | Exported<br>`normalized_pdf_font_name(name: str)` |
| _name_table_value | Function | [`backend/docproc/app.py`](../../backend/docproc/app.py#L92) | 92–105 | PDF-EDIT-001, PROCESSING-001, INFRA-API-001 | Internal<br>`_name_table_value(font_file: fontTools.ttLib.TTFont, name_ids: tuple[int, ...])` |
| _unicode_ranges | Function | [`backend/docproc/app.py`](../../backend/docproc/app.py#L108) | 108–124 | PDF-EDIT-001, PROCESSING-001, INFRA-API-001 | Internal<br>`_unicode_ranges(codepoints: set[int], limit: int=64)` |
| inspect_embedded_font | Function | [`backend/docproc/app.py`](../../backend/docproc/app.py#L127) | 127–254 | PDF-EDIT-001, PROCESSING-001, INFRA-API-001 | Exported<br>`inspect_embedded_font(font_data: bytes, pdf_name: str)` |
| internal_token | Function | [`backend/docproc/app.py`](../../backend/docproc/app.py#L257) | 257–261 | PDF-EDIT-001, PROCESSING-001, INFRA-API-001 | Exported<br>`internal_token()` |
| read_bounded_body | Function | [`backend/docproc/app.py`](../../backend/docproc/app.py#L264) | 264–280 | PDF-EDIT-001, PROCESSING-001, INFRA-API-001 | Exported<br>`read_bounded_body(request: Request, limit: int, label: str)` |
| require_internal_token | Function | [`backend/docproc/app.py`](../../backend/docproc/app.py#L283) | 283–289 | PDF-EDIT-001, PROCESSING-001, INFRA-API-001 | Exported<br>`require_internal_token(credentials: Annotated[HTTPAuthorizationCredentials \| None, Depends(bearer)])` |
| session_dir | Function | [`backend/docproc/app.py`](../../backend/docproc/app.py#L292) | 292–300 | PDF-EDIT-001, PROCESSING-001, INFRA-API-001 | Exported<br>`session_dir(session_id: str)` |
| load_metadata | Function | [`backend/docproc/app.py`](../../backend/docproc/app.py#L303) | 303–310 | PDF-EDIT-001, PROCESSING-001, INFRA-API-001 | Exported<br>`load_metadata(directory: Path, owner_id: str)` |
| analyze_pdf | Function | [`backend/docproc/app.py`](../../backend/docproc/app.py#L313) | 313–447 | PDF-EDIT-001, PROCESSING-001, INFRA-API-001 | Exported<br>`analyze_pdf(data: bytes)` |
| create_docx | Function | [`backend/docproc/app.py`](../../backend/docproc/app.py#L450) | 450–458 | PDF-EDIT-001, PROCESSING-001, INFRA-API-001 | Exported<br>`create_docx(source_path: Path, output_path: Path)` |
| persist_session | Function | [`backend/docproc/app.py`](../../backend/docproc/app.py#L461) | 461–493 | PDF-EDIT-001, PROCESSING-001, INFRA-API-001 | Exported<br>`persist_session(raw_pdf: bytes, owner_id: str)` |
| public_metadata | Function | [`backend/docproc/app.py`](../../backend/docproc/app.py#L496) | 496–502 | PDF-EDIT-001, PROCESSING-001, INFRA-API-001 | Exported<br>`public_metadata(metadata: dict)` |
| cleanup_expired | Function | [`backend/docproc/app.py`](../../backend/docproc/app.py#L505) | 505–520 | PDF-EDIT-001, PROCESSING-001, INFRA-API-001 | Exported<br>`cleanup_expired()` |
| expiry_sweep | Function | [`backend/docproc/app.py`](../../backend/docproc/app.py#L523) | 523–529 | PDF-EDIT-001, PROCESSING-001, INFRA-API-001 | Exported<br>`expiry_sweep()` |
| health | Function | [`backend/docproc/app.py`](../../backend/docproc/app.py#L533) | 533–534 | PDF-EDIT-001, PROCESSING-001, INFRA-API-001 | Exported<br>`health()` |
| create_session | Function | [`backend/docproc/app.py`](../../backend/docproc/app.py#L538) | 538–544 | PDF-EDIT-001, PROCESSING-001, INFRA-API-001 | Exported<br>`create_session(request: Request, x_kai_owner_id: Annotated[str, Header(min_length=1, max_length=128)])` |
| get_session | Function | [`backend/docproc/app.py`](../../backend/docproc/app.py#L548) | 548–553 | PDF-EDIT-001, PROCESSING-001, INFRA-API-001 | Exported<br>`get_session(session_id: str, x_kai_owner_id: Annotated[str, Header(min_length=1, max_length=128)])` |
| EditorKey | Class | [`backend/docproc/app.py`](../../backend/docproc/app.py#L556) | 556–557 | PDF-EDIT-001, PROCESSING-001, INFRA-API-001 | Exported<br>`EditorKey()` |
| set_editor_key | Function | [`backend/docproc/app.py`](../../backend/docproc/app.py#L561) | 561–572 | PDF-EDIT-001, PROCESSING-001, INFRA-API-001 | Exported<br>`set_editor_key(session_id: str, editor_key: EditorKey, x_kai_owner_id: Annotated[str, Header(min_length=1, max_length=128)])` |
| get_editor_key | Function | [`backend/docproc/app.py`](../../backend/docproc/app.py#L576) | 576–583 | PDF-EDIT-001, PROCESSING-001, INFRA-API-001 | Exported<br>`get_editor_key(session_id: str, x_kai_owner_id: Annotated[str, Header(min_length=1, max_length=128)])` |
| get_source | Function | [`backend/docproc/app.py`](../../backend/docproc/app.py#L587) | 587–593 | PDF-EDIT-001, PROCESSING-001, INFRA-API-001 | Exported<br>`get_source(session_id: str, x_kai_owner_id: Annotated[str, Header(min_length=1, max_length=128)])` |
| get_docx | Function | [`backend/docproc/app.py`](../../backend/docproc/app.py#L597) | 597–609 | PDF-EDIT-001, PROCESSING-001, INFRA-API-001 | Exported<br>`get_docx(session_id: str, x_kai_owner_id: Annotated[str, Header(min_length=1, max_length=128)])` |
| save_docx | Function | [`backend/docproc/app.py`](../../backend/docproc/app.py#L613) | 613–635 | PDF-EDIT-001, PROCESSING-001, INFRA-API-001 | Exported<br>`save_docx(session_id: str, request: Request, x_kai_owner_id: Annotated[str, Header(min_length=1, max_length=128)])` |
| LayoutSettings | Class | [`backend/docproc/app.py`](../../backend/docproc/app.py#L638) | 638–640 | PDF-EDIT-001, PROCESSING-001, INFRA-API-001 | Exported<br>`LayoutSettings()` |
| set_layout | Function | [`backend/docproc/app.py`](../../backend/docproc/app.py#L644) | 644–679 | PDF-EDIT-001, PROCESSING-001, INFRA-API-001 | Exported<br>`set_layout(session_id: str, settings: LayoutSettings, x_kai_owner_id: Annotated[str, Header(min_length=1, max_length=128)])` |
| update_layout | Function | [`backend/docproc/app.py`](../../backend/docproc/app.py#L658) | 658–668 | PDF-EDIT-001, PROCESSING-001, INFRA-API-001 | Exported<br>`update_layout()` |
| delete_session | Function | [`backend/docproc/app.py`](../../backend/docproc/app.py#L683) | 683–690 | PDF-EDIT-001, PROCESSING-001, INFRA-API-001 | Exported<br>`delete_session(session_id: str, x_kai_owner_id: Annotated[str, Header(min_length=1, max_length=128)])` |
| ocr_session | Function | [`backend/docproc/app.py`](../../backend/docproc/app.py#L694) | 694–774 | PDF-EDIT-001, PROCESSING-001, INFRA-API-001 | Exported<br>`ocr_session(session_id: str, x_kai_owner_id: Annotated[str, Header(min_length=1, max_length=128)])` |
| run_ocr | Function | [`backend/docproc/app.py`](../../backend/docproc/app.py#L705) | 705–744 | PDF-EDIT-001, PROCESSING-001, INFRA-API-001 | Exported<br>`run_ocr()` |
| optimize_pdf_upload | Function | [`backend/docproc/app.py`](../../backend/docproc/app.py#L778) | 778–834 | PDF-EDIT-001, PROCESSING-001, INFRA-API-001 | Exported<br>`optimize_pdf_upload(request: Request)` |
| optimize | Function | [`backend/docproc/app.py`](../../backend/docproc/app.py#L786) | 786–813 | PDF-EDIT-001, PROCESSING-001, INFRA-API-001 | Exported<br>`optimize()` |
| optimize_pdf | Function | [`backend/docproc/app.py`](../../backend/docproc/app.py#L838) | 838–868 | PDF-EDIT-001, PROCESSING-001, INFRA-API-001 | Exported<br>`optimize_pdf(session_id: str, x_kai_owner_id: Annotated[str, Header(min_length=1, max_length=128)])` |
| optimize | Function | [`backend/docproc/app.py`](../../backend/docproc/app.py#L847) | 847–865 | PDF-EDIT-001, PROCESSING-001, INFRA-API-001 | Exported<br>`optimize()` |
| MAX_FILE_BYTES | Constant/configuration | [`backend/document-edit.mjs`](../../backend/document-edit.mjs#L4) | 4–4 | PDF-EDIT-001, INFRA-API-001 | Internal |
| DOCX_MIME | Constant/configuration | [`backend/document-edit.mjs`](../../backend/document-edit.mjs#L5) | 5–5 | PDF-EDIT-001, INFRA-API-001 | Internal |
| documentSecret | Function | [`backend/document-edit.mjs`](../../backend/document-edit.mjs#L7) | 7–10 | PDF-EDIT-001, INFRA-API-001 | Internal<br>`documentSecret(value, name)` |
| safeFilename | Function | [`backend/document-edit.mjs`](../../backend/document-edit.mjs#L12) | 12–20 | PDF-EDIT-001, INFRA-API-001 | Internal<br>`safeFilename(value, extension)` |
| readBoundedBody | Function | [`backend/document-edit.mjs`](../../backend/document-edit.mjs#L22) | 22–38 | PDF-EDIT-001, INFRA-API-001 | Internal<br>`readBoundedBody(response, limit)` |
| mountDocumentEdit | Function | [`backend/document-edit.mjs`](../../backend/document-edit.mjs#L40) | 40–426 | PDF-EDIT-001, INFRA-API-001 | Exported<br>`mountDocumentEdit(app, { requireSameOrigin, requireSession, requireCsrf, rateLimit, asyncRoute, fail, secret, fetchImpl = fetch })` |
| processorUrl | Constant/configuration | [`backend/document-edit.mjs`](../../backend/document-edit.mjs#L50) | 50–50 | PDF-EDIT-001, INFRA-API-001 | Internal |
| editorPublicUrl | Constant/configuration | [`backend/document-edit.mjs`](../../backend/document-edit.mjs#L54) | 54–54 | PDF-EDIT-001, INFRA-API-001 | Internal |
| editorInternalUrl | Constant/configuration | [`backend/document-edit.mjs`](../../backend/document-edit.mjs#L55) | 55–55 | PDF-EDIT-001, INFRA-API-001 | Internal |
| apiInternalUrl | Constant/configuration | [`backend/document-edit.mjs`](../../backend/document-edit.mjs#L56) | 56–56 | PDF-EDIT-001, INFRA-API-001 | Internal |
| processorRequest | Function | [`backend/document-edit.mjs`](../../backend/document-edit.mjs#L61) | 61–85 | PDF-EDIT-001, INFRA-API-001 | Internal<br>`processorRequest(path, { ownerId, timeoutMs = 300_000, ...options } = {})` |
| signServiceToken | Function | [`backend/document-edit.mjs`](../../backend/document-edit.mjs#L87) | 87–91 | PDF-EDIT-001, INFRA-API-001 | Internal<br>`signServiceToken(payload, expiresIn = '10m')` |
| verifyServiceToken | Function | [`backend/document-edit.mjs`](../../backend/document-edit.mjs#L93) | 93–104 | PDF-EDIT-001, INFRA-API-001 | Internal<br>`verifyServiceToken(token, purpose, sessionId)` |
| callbackUrl | Constant/configuration | [`backend/document-edit.mjs`](../../backend/document-edit.mjs#L212) | 212–212 | PDF-EDIT-001, INFRA-API-001 | Internal |
| config | Constant/configuration | [`backend/document-edit.mjs`](../../backend/document-edit.mjs#L214) | 214–229 | PDF-EDIT-001, INFRA-API-001 | Internal |
| fileUrl | Constant/configuration | [`backend/document-edit.mjs`](../../backend/document-edit.mjs#L270) | 270–270 | PDF-EDIT-001, INFRA-API-001 | Internal |
| bytes | Constant/configuration | [`backend/document-edit.mjs`](../../backend/document-edit.mjs#L284) | 284–284 | PDF-EDIT-001, INFRA-API-001 | Internal |
| forceSaveCommand | Constant/configuration | [`backend/document-edit.mjs`](../../backend/document-edit.mjs#L323) | 323–323 | PDF-EDIT-001, INFRA-API-001 | Internal |
| conversion | Constant/configuration | [`backend/document-edit.mjs`](../../backend/document-edit.mjs#L365) | 365–372 | PDF-EDIT-001, INFRA-API-001 | Internal |
| convertedUrl | Constant/configuration | [`backend/document-edit.mjs`](../../backend/document-edit.mjs#L390) | 390–390 | PDF-EDIT-001, INFRA-API-001 | Internal |
| convertedBytes | Constant/configuration | [`backend/document-edit.mjs`](../../backend/document-edit.mjs#L399) | 399–399 | PDF-EDIT-001, INFRA-API-001 | Internal |
| emailInput | Function | [`backend/email-auth.mjs`](../../backend/email-auth.mjs#L11) | 11–14 | AUTH-001, INFRA-API-001 | Exported<br>`emailInput(value)` |
| nameInput | Function | [`backend/email-auth.mjs`](../../backend/email-auth.mjs#L15) | 15–18 | AUTH-001, INFRA-API-001 | Exported<br>`nameInput(value)` |
| passwordInput | Function | [`backend/email-auth.mjs`](../../backend/email-auth.mjs#L19) | 19–22 | AUTH-001, INFRA-API-001 | Exported<br>`passwordInput(value)` |
| smtpUrl | Constant/configuration | [`backend/email-auth.mjs`](../../backend/email-auth.mjs#L24) | 24–24 | AUTH-001, INFRA-API-001 | Internal |
| sendEmail | Function | [`backend/email-auth.mjs`](../../backend/email-auth.mjs#L27) | 27–30 | AUTH-001, INFRA-API-001 | Internal<br>`sendEmail({ email, code, purpose })` |
| digest | Function | [`backend/email-auth.mjs`](../../backend/email-auth.mjs#L33) | 33–35 | AUTH-001, INFRA-API-001 | Internal<br>`digest(userId, purpose, code, binding)` |
| issue | Function | [`backend/email-auth.mjs`](../../backend/email-auth.mjs#L36) | 36–42 | AUTH-001, INFRA-API-001 | Internal<br>`issue(client, userId, purpose, binding)` |
| consume | Function | [`backend/email-auth.mjs`](../../backend/email-auth.mjs#L44) | 44–51 | AUTH-001, INFRA-API-001 | Internal<br>`consume(client, user, purpose, code, binding)` |
| mountEmailAuth | Function | [`backend/email-auth.mjs`](../../backend/email-auth.mjs#L54) | 54–139 | AUTH-001, INFRA-API-001 | Exported<br>`mountEmailAuth(app, deliver = sendEmail)` |
| emailService | Function | [`backend/email-auth.mjs`](../../backend/email-auth.mjs#L56) | 56–61 | AUTH-001, INFRA-API-001 | Internal<br>`emailService(req, res, next)` |
| migrationFiles | Function | [`backend/migrate.mjs`](../../backend/migrate.mjs#L7) | 7–9 | INFRA-API-001, INFRA-DATABASE-001 | Exported<br>`migrationFiles()` |
| migrate | Function | [`backend/migrate.mjs`](../../backend/migrate.mjs#L11) | 11–29 | INFRA-API-001, INFRA-DATABASE-001 | Exported<br>`migrate()` |
| providers | Constant/configuration | [`backend/oauth.mjs`](../../backend/oauth.mjs#L7) | 7–26 | AUTH-001, INFRA-API-001 | Internal |
| providerIsConfigured | Function | [`backend/oauth.mjs`](../../backend/oauth.mjs#L28) | 28–33 | AUTH-001, INFRA-API-001 | Internal<br>`providerIsConfigured(provider)` |
| configuredProviders | Constant/configuration | [`backend/oauth.mjs`](../../backend/oauth.mjs#L35) | 35–35 | AUTH-001, INFRA-API-001 | Exported |
| callbackUrl | Function | [`backend/oauth.mjs`](../../backend/oauth.mjs#L37) | 37–37 | AUTH-001, INFRA-API-001 | Internal<br>`callbackUrl(provider)` |
| appleClientSecret | Function | [`backend/oauth.mjs`](../../backend/oauth.mjs#L38) | 38–48 | AUTH-001, INFRA-API-001 | Internal<br>`appleClientSecret(provider)` |
| exchangeAuthorizationCode | Function | [`backend/oauth.mjs`](../../backend/oauth.mjs#L50) | 50–95 | AUTH-001, INFRA-API-001 | Internal<br>`exchangeAuthorizationCode(providerName, provider, code, flow)` |
| mountOAuth | Function | [`backend/oauth.mjs`](../../backend/oauth.mjs#L97) | 97–154 | AUTH-001, INFRA-API-001 | Exported<br>`mountOAuth(app)` |
| state | Constant/configuration | [`backend/oauth.mjs`](../../backend/oauth.mjs#L101) | 101–101 | AUTH-001, INFRA-API-001 | Internal |
| url | Constant/configuration | [`backend/oauth.mjs`](../../backend/oauth.mjs#L110) | 110–110 | AUTH-001, INFRA-API-001 | Internal |
| browserState | Constant/configuration | [`backend/oauth.mjs`](../../backend/oauth.mjs#L124) | 124–124 | AUTH-001, INFRA-API-001 | Internal |
| MAX_FILE_BYTES | Constant/configuration | [`backend/processing.mjs`](../../backend/processing.mjs#L4) | 4–4 | PROCESSING-001, INFRA-API-001 | Exported |
| conversions | Constant/configuration | [`backend/processing.mjs`](../../backend/processing.mjs#L5) | 5–10 | PROCESSING-001, INFRA-API-001 | Exported |
| httpError | Function | [`backend/processing.mjs`](../../backend/processing.mjs#L16) | 16–18 | PROCESSING-001, INFRA-API-001 | Internal<br>`httpError(status, message)` |
| uuid | Function | [`backend/processing.mjs`](../../backend/processing.mjs#L20) | 20–23 | PROCESSING-001, INFRA-API-001 | Internal<br>`uuid(value)` |
| validateUpload | Function | [`backend/processing.mjs`](../../backend/processing.mjs#L25) | 25–39 | PROCESSING-001, INFRA-API-001 | Exported<br>`validateUpload(nameHeader, mime, body)` |
| lockAccount | Function | [`backend/processing.mjs`](../../backend/processing.mjs#L41) | 41–44 | PROCESSING-001, INFRA-API-001 | Exported<br>`lockAccount(client, userId)` |
| insertFile | Function | [`backend/processing.mjs`](../../backend/processing.mjs#L46) | 46–54 | PROCESSING-001, INFRA-API-001 | Exported<br>`insertFile(client, userId, name, mime, content)` |
| offset | Function | [`backend/processing.mjs`](../../backend/processing.mjs#L56) | 56–60 | PROCESSING-001, INFRA-API-001 | Internal<br>`offset(req)` |
| checkQueueLimit | Function | [`backend/processing.mjs`](../../backend/processing.mjs#L62) | 62–65 | PROCESSING-001, INFRA-API-001 | Internal<br>`checkQueueLimit(client, owner)` |
| mountProcessing | Function | [`backend/processing.mjs`](../../backend/processing.mjs#L67) | 67–167 | PROCESSING-001, INFRA-API-001 | Exported<br>`mountProcessing(app, {pool, requireSession, requireCsrf, requireSameOrigin, asyncRoute})` |
| originUrl | Constant/configuration | [`backend/security.mjs`](../../backend/security.mjs#L4) | 4–4 | AUTH-001, INFRA-API-001 | Internal |
| production | Constant/configuration | [`backend/security.mjs`](../../backend/security.mjs#L5) | 5–5 | AUTH-001, INFRA-API-001 | Exported |
| origin | Constant/configuration | [`backend/security.mjs`](../../backend/security.mjs#L9) | 9–9 | AUTH-001, INFRA-API-001 | Exported |
| hash | Function | [`backend/security.mjs`](../../backend/security.mjs#L10) | 10–10 | AUTH-001, INFRA-API-001 | Exported<br>`hash(value)` |
| randomToken | Function | [`backend/security.mjs`](../../backend/security.mjs#L11) | 11–11 | AUTH-001, INFRA-API-001 | Exported<br>`randomToken()` |
| cookieName | Function | [`backend/security.mjs`](../../backend/security.mjs#L12) | 12–12 | AUTH-001, INFRA-API-001 | Exported<br>`cookieName(key)` |
| cookieOptions | Constant/configuration | [`backend/security.mjs`](../../backend/security.mjs#L13) | 13–13 | AUTH-001, INFRA-API-001 | Exported |
| readCookie | Function | [`backend/security.mjs`](../../backend/security.mjs#L14) | 14–17 | AUTH-001, INFRA-API-001 | Exported<br>`readCookie(req, key)` |
| equalSecret | Function | [`backend/security.mjs`](../../backend/security.mjs#L18) | 18–23 | AUTH-001, INFRA-API-001 | Exported<br>`equalSecret(a, b)` |
| fail | Function | [`backend/security.mjs`](../../backend/security.mjs#L24) | 24–24 | AUTH-001, INFRA-API-001 | Exported<br>`fail(status, message)` |
| asyncRoute | Function | [`backend/security.mjs`](../../backend/security.mjs#L25) | 25–25 | AUTH-001, INFRA-API-001 | Exported<br>`asyncRoute(fn)` |
| requireSameOrigin | Function | [`backend/security.mjs`](../../backend/security.mjs#L26) | 26–31 | AUTH-001, INFRA-API-001 | Exported<br>`requireSameOrigin(req, res, next)` |
| requireSession | Constant/configuration | [`backend/security.mjs`](../../backend/security.mjs#L32) | 32–41 | AUTH-001, INFRA-API-001 | Exported |
| requireCsrf | Function | [`backend/security.mjs`](../../backend/security.mjs#L42) | 42–47 | AUTH-001, INFRA-API-001 | Exported<br>`requireCsrf(req, res, next)` |
| publicSession | Function | [`backend/security.mjs`](../../backend/security.mjs#L48) | 48–51 | AUTH-001, INFRA-API-001 | Exported<br>`publicSession(session)` |
| newSession | Function | [`backend/security.mjs`](../../backend/security.mjs#L52) | 52–61 | AUTH-001, INFRA-API-001 | Exported<br>`newSession(client, req, user)` |
| sendSession | Function | [`backend/security.mjs`](../../backend/security.mjs#L62) | 62–64 | AUTH-001, INFRA-API-001 | Exported<br>`sendSession(res, session)` |
| rateLimit | Function | [`backend/security.mjs`](../../backend/security.mjs#L65) | 65–80 | AUTH-001, INFRA-API-001 | Exported<br>`rateLimit(group, max, byEmail = false)` |
| safeReturnPath | Function | [`backend/security.mjs`](../../backend/security.mjs#L81) | 81–86 | AUTH-001, INFRA-API-001 | Exported<br>`safeReturnPath(value)` |
| maxSignatureBytes | Constant/configuration | [`backend/signatures.mjs`](../../backend/signatures.mjs#L3) | 3–3 | INFRA-API-001 | Internal |
| validateSignature | Function | [`backend/signatures.mjs`](../../backend/signatures.mjs#L4) | 4–28 | INFRA-API-001 | Exported<br>`validateSignature(request)` |
| dataUrl | Constant/configuration | [`backend/signatures.mjs`](../../backend/signatures.mjs#L6) | 6–6 | INFRA-API-001 | Internal |
| bytes | Constant/configuration | [`backend/signatures.mjs`](../../backend/signatures.mjs#L14) | 14–14 | INFRA-API-001 | Internal |
| mountSignatures | Function | [`backend/signatures.mjs`](../../backend/signatures.mjs#L29) | 29–58 | INFRA-API-001 | Exported<br>`mountSignatures(app)` |
| count | Constant/configuration | [`backend/signatures.mjs`](../../backend/signatures.mjs#L40) | 40–40 | INFRA-API-001 | Internal |
| positiveNumber | Function | [`backend/worker.mjs`](../../backend/worker.mjs#L13) | 13–17 | PROCESSING-001, INFRA-API-001 | Internal<br>`positiveNumber(value, fallback, name)` |
| expireLeases | Function | [`backend/worker.mjs`](../../backend/worker.mjs#L21) | 21–28 | PROCESSING-001, INFRA-API-001 | Internal<br>`expireLeases()` |
| claim | Function | [`backend/worker.mjs`](../../backend/worker.mjs#L30) | 30–36 | PROCESSING-001, INFRA-API-001 | Exported<br>`claim()` |
| cleanScratch | Function | [`backend/worker.mjs`](../../backend/worker.mjs#L38) | 38–50 | PROCESSING-001, INFRA-API-001 | Exported<br>`cleanScratch()` |
| runConverter | Function | [`backend/worker.mjs`](../../backend/worker.mjs#L52) | 52–86 | PROCESSING-001, INFRA-API-001 | Exported<br>`runConverter(kind, mime, dir, onProgress, signal)` |
| stop | Function | [`backend/worker.mjs`](../../backend/worker.mjs#L64) | 64–67 | PROCESSING-001, INFRA-API-001 | Internal<br>`stop()` |
| finish | Function | [`backend/worker.mjs`](../../backend/worker.mjs#L88) | 88–103 | PROCESSING-001, INFRA-API-001 | Internal<br>`finish(job, bytes)` |
| processJob | Function | [`backend/worker.mjs`](../../backend/worker.mjs#L105) | 105–149 | PROCESSING-001, INFRA-API-001 | Exported<br>`processJob(job, shutdownSignal = new AbortController().signal)` |
| main | Function | [`backend/worker.mjs`](../../backend/worker.mjs#L151) | 151–174 | PROCESSING-001, INFRA-API-001 | Internal<br>`main()` |
| onRequest | Function | [`functions/api/ai/[[path]].js`](../../functions/api/ai/%5B%5Bpath%5D%5D.js#L3) | 3–5 | INFRA-CLOUDFLARE-001 | Exported<br>`onRequest({request, env})` |
| ready | Function | [`server.mjs`](../../server.mjs#L20) | 20–24 | WORKSPACE-001, INFRA-API-001 | Internal<br>`ready()` |
| createApp | Function | [`server.mjs`](../../server.mjs#L26) | 26–123 | WORKSPACE-001, INFRA-API-001 | Exported<br>`createApp({ deliverCode } = {})` |
| cleanExpired | Function | [`server.mjs`](../../server.mjs#L125) | 125–132 | WORKSPACE-001, INFRA-API-001 | Internal<br>`cleanExpired()` |
| stop | Function | [`server.mjs`](../../server.mjs#L139) | 139–142 | WORKSPACE-001, INFRA-API-001 | Internal<br>`stop()` |

### Static import lookup

| Importing file | Line | Module | Imported names |
|---|---:|---|---|
| [`backend/ai_service.py`](../../backend/ai_service.py#L2) | 2 | `json` | json |
| [`backend/ai_service.py`](../../backend/ai_service.py#L3) | 3 | `os` | os |
| [`backend/ai_service.py`](../../backend/ai_service.py#L4) | 4 | `threading` | threading |
| [`backend/ai_service.py`](../../backend/ai_service.py#L5) | 5 | `http.server` | BaseHTTPRequestHandler, ThreadingHTTPServer |
| [`backend/ai_service.py`](../../backend/ai_service.py#L80) | 80 | `transformers` | pipeline |
| [`backend/ai_service.py`](../../backend/ai_service.py#L93) | 93 | `transformers` | AutoModelForSeq2SeqLM, AutoTokenizer |
| [`backend/ai_service.py`](../../backend/ai_service.py#L135) | 135 | `torch` | torch |
| [`backend/ai.mjs`](../../backend/ai.mjs#L1) | 1 | `../pdf-ai-core.mjs` | pdfAiModels, pdfAiLanguages |
| [`backend/ai.mjs`](../../backend/ai.mjs#L2) | 2 | `./security.mjs` | fail |
| [`backend/converter.py`](../../backend/converter.py#L2) | 2 | `os` | os |
| [`backend/converter.py`](../../backend/converter.py#L3) | 3 | `re` | re |
| [`backend/converter.py`](../../backend/converter.py#L4) | 4 | `resource` | resource |
| [`backend/converter.py`](../../backend/converter.py#L5) | 5 | `subprocess` | subprocess |
| [`backend/converter.py`](../../backend/converter.py#L6) | 6 | `sys` | sys |
| [`backend/converter.py`](../../backend/converter.py#L7) | 7 | `warnings` | warnings |
| [`backend/converter.py`](../../backend/converter.py#L8) | 8 | `pathlib` | Path |
| [`backend/converter.py`](../../backend/converter.py#L10) | 10 | `PIL` | Image, ImageOps, UnidentifiedImageError |
| [`backend/db.mjs`](../../backend/db.mjs#L1) | 1 | `dotenv/config` | side effect/dynamic |
| [`backend/db.mjs`](../../backend/db.mjs#L2) | 2 | `node:fs` | readFileSync |
| [`backend/db.mjs`](../../backend/db.mjs#L3) | 3 | `pg` | pg |
| [`backend/docproc/app.py`](../../backend/docproc/app.py#L1) | 1 | `__future__` | annotations |
| [`backend/docproc/app.py`](../../backend/docproc/app.py#L3) | 3 | `hmac` | hmac |
| [`backend/docproc/app.py`](../../backend/docproc/app.py#L4) | 4 | `asyncio` | asyncio |
| [`backend/docproc/app.py`](../../backend/docproc/app.py#L5) | 5 | `json` | json |
| [`backend/docproc/app.py`](../../backend/docproc/app.py#L6) | 6 | `logging` | logging |
| [`backend/docproc/app.py`](../../backend/docproc/app.py#L7) | 7 | `os` | os |
| [`backend/docproc/app.py`](../../backend/docproc/app.py#L8) | 8 | `re` | re |
| [`backend/docproc/app.py`](../../backend/docproc/app.py#L9) | 9 | `shutil` | shutil |
| [`backend/docproc/app.py`](../../backend/docproc/app.py#L10) | 10 | `subprocess` | subprocess |
| [`backend/docproc/app.py`](../../backend/docproc/app.py#L11) | 11 | `time` | time |
| [`backend/docproc/app.py`](../../backend/docproc/app.py#L12) | 12 | `zipfile` | zipfile |
| [`backend/docproc/app.py`](../../backend/docproc/app.py#L13) | 13 | `io` | BytesIO |
| [`backend/docproc/app.py`](../../backend/docproc/app.py#L14) | 14 | `functools` | lru_cache |
| [`backend/docproc/app.py`](../../backend/docproc/app.py#L15) | 15 | `pathlib` | Path |
| [`backend/docproc/app.py`](../../backend/docproc/app.py#L16) | 16 | `typing` | Annotated |
| [`backend/docproc/app.py`](../../backend/docproc/app.py#L17) | 17 | `uuid` | UUID, uuid4 |
| [`backend/docproc/app.py`](../../backend/docproc/app.py#L19) | 19 | `fitz` | fitz |
| [`backend/docproc/app.py`](../../backend/docproc/app.py#L20) | 20 | `fontTools.ttLib` | fontTools.ttLib |
| [`backend/docproc/app.py`](../../backend/docproc/app.py#L21) | 21 | `pikepdf` | pikepdf |
| [`backend/docproc/app.py`](../../backend/docproc/app.py#L22) | 22 | `docx` | Document |
| [`backend/docproc/app.py`](../../backend/docproc/app.py#L23) | 23 | `docx.shared` | Mm |
| [`backend/docproc/app.py`](../../backend/docproc/app.py#L24) | 24 | `contextlib` | asynccontextmanager |
| [`backend/docproc/app.py`](../../backend/docproc/app.py#L25) | 25 | `fastapi` | Depends, FastAPI, Header, HTTPException, Request, Response |
| [`backend/docproc/app.py`](../../backend/docproc/app.py#L26) | 26 | `pydantic` | BaseModel, Field |
| [`backend/docproc/app.py`](../../backend/docproc/app.py#L27) | 27 | `fastapi.responses` | FileResponse |
| [`backend/docproc/app.py`](../../backend/docproc/app.py#L28) | 28 | `fastapi.security` | HTTPAuthorizationCredentials, HTTPBearer |
| [`backend/docproc/app.py`](../../backend/docproc/app.py#L29) | 29 | `pdf2docx` | Converter |
| [`backend/docproc/app.py`](../../backend/docproc/app.py#L30) | 30 | `starlette.concurrency` | run_in_threadpool |
| [`backend/docproc/app.py`](../../backend/docproc/app.py#L701) | 701 | `paddleocr` | PaddleOCR |
| [`backend/docproc/app.py`](../../backend/docproc/app.py#L706) | 706 | `numpy` | numpy |
| [`backend/docproc/app.py`](../../backend/docproc/app.py#L707) | 707 | `PIL` | Image |
| [`backend/docproc/app.py`](../../backend/docproc/app.py#L708) | 708 | `io` | BytesIO |
| [`backend/document-edit.mjs`](../../backend/document-edit.mjs#L1) | 1 | `express` | express |
| [`backend/document-edit.mjs`](../../backend/document-edit.mjs#L2) | 2 | `jose` | SignJWT, jwtVerify |
| [`backend/email-auth.mjs`](../../backend/email-auth.mjs#L1) | 1 | `node:crypto` | createHmac, randomInt |
| [`backend/email-auth.mjs`](../../backend/email-auth.mjs#L2) | 2 | `bcryptjs` | bcrypt |
| [`backend/email-auth.mjs`](../../backend/email-auth.mjs#L3) | 3 | `nodemailer` | nodemailer |
| [`backend/email-auth.mjs`](../../backend/email-auth.mjs#L4) | 4 | `./db.mjs` | pool, transaction, secret, audit |
| [`backend/email-auth.mjs`](../../backend/email-auth.mjs#L5) | 5 | `./security.mjs` | asyncRoute, fail, cookieName, cookieOptions, readCookie, randomToken, rateLimit, equalSecret, requireSameOrigin, newSession, sendSession |
| [`backend/import-sqlite.mjs`](../../backend/import-sqlite.mjs#L1) | 1 | `node:sqlite` | DatabaseSync |
| [`backend/import-sqlite.mjs`](../../backend/import-sqlite.mjs#L2) | 2 | `./db.mjs` | pool, transaction, audit |
| [`backend/migrate.mjs`](../../backend/migrate.mjs#L1) | 1 | `node:crypto` | createHash |
| [`backend/migrate.mjs`](../../backend/migrate.mjs#L2) | 2 | `node:fs/promises` | readdir, readFile |
| [`backend/migrate.mjs`](../../backend/migrate.mjs#L3) | 3 | `node:url` | pathToFileURL |
| [`backend/migrate.mjs`](../../backend/migrate.mjs#L4) | 4 | `./db.mjs` | pool, transaction |
| [`backend/oauth.mjs`](../../backend/oauth.mjs#L1) | 1 | `node:crypto` | createHash |
| [`backend/oauth.mjs`](../../backend/oauth.mjs#L2) | 2 | `express` | express |
| [`backend/oauth.mjs`](../../backend/oauth.mjs#L3) | 3 | `jose` | createRemoteJWKSet, importPKCS8, jwtVerify, SignJWT |
| [`backend/oauth.mjs`](../../backend/oauth.mjs#L4) | 4 | `./db.mjs` | pool, secret, transaction, audit |
| [`backend/oauth.mjs`](../../backend/oauth.mjs#L5) | 5 | `./security.mjs` | origin, production, fail, asyncRoute, rateLimit, randomToken, safeReturnPath, cookieOptions, cookieName, readCookie, equalSecret, newSession, sendSession |
| [`backend/processing.mjs`](../../backend/processing.mjs#L1) | 1 | `express` | express |
| [`backend/processing.mjs`](../../backend/processing.mjs#L2) | 2 | `./db.mjs` | audit, transaction |
| [`backend/security.mjs`](../../backend/security.mjs#L1) | 1 | `node:crypto` | createHash, randomBytes, timingSafeEqual |
| [`backend/security.mjs`](../../backend/security.mjs#L2) | 2 | `./db.mjs` | pool, audit |
| [`backend/set-admin.mjs`](../../backend/set-admin.mjs#L1) | 1 | `./db.mjs` | pool, transaction, audit |
| [`backend/signatures.mjs`](../../backend/signatures.mjs#L1) | 1 | `./db.mjs` | pool, transaction, audit |
| [`backend/signatures.mjs`](../../backend/signatures.mjs#L2) | 2 | `./security.mjs` | asyncRoute, fail, rateLimit, requireSameOrigin, requireCsrf, requireSession |
| [`backend/worker.mjs`](../../backend/worker.mjs#L1) | 1 | `node:child_process` | spawn |
| [`backend/worker.mjs`](../../backend/worker.mjs#L2) | 2 | `node:fs/promises` | mkdtemp, mkdir, readFile, writeFile, readdir, rm, lstat |
| [`backend/worker.mjs`](../../backend/worker.mjs#L3) | 3 | `node:os` | tmpdir |
| [`backend/worker.mjs`](../../backend/worker.mjs#L4) | 4 | `node:path` | path |
| [`backend/worker.mjs`](../../backend/worker.mjs#L5) | 5 | `node:readline` | createInterface |
| [`backend/worker.mjs`](../../backend/worker.mjs#L6) | 6 | `node:url` | fileURLToPath, pathToFileURL |
| [`backend/worker.mjs`](../../backend/worker.mjs#L7) | 7 | `node:timers/promises` | setTimeout |
| [`backend/worker.mjs`](../../backend/worker.mjs#L8) | 8 | `./db.mjs` | pool, transaction, audit |
| [`backend/worker.mjs`](../../backend/worker.mjs#L9) | 9 | `./processing.mjs` | conversions, insertFile, lockAccount, MAX_FILE_BYTES |
| [`functions/api/ai/[[path]].js`](../../functions/api/ai/%5B%5Bpath%5D%5D.js#L1) | 1 | `../../../cloudflare-ai.mjs` | handleAiRequest |
| [`server.mjs`](../../server.mjs#L1) | 1 | `node:path` | path |
| [`server.mjs`](../../server.mjs#L2) | 2 | `node:url` | fileURLToPath, pathToFileURL |
| [`server.mjs`](../../server.mjs#L3) | 3 | `node:os` | os |
| [`server.mjs`](../../server.mjs#L4) | 4 | `express` | express |
| [`server.mjs`](../../server.mjs#L5) | 5 | `./public-assets.mjs` | publicAssets |
| [`server.mjs`](../../server.mjs#L6) | 6 | `./page-routes.mjs` | pageRoutes |
| [`server.mjs`](../../server.mjs#L7) | 7 | `./backend/db.mjs` | pool, transaction, audit, secret |
| [`server.mjs`](../../server.mjs#L8) | 8 | `./backend/migrate.mjs` | migrationFiles |
| [`server.mjs`](../../server.mjs#L9) | 9 | `./backend/email-auth.mjs` | mountEmailAuth, nameInput |
| [`server.mjs`](../../server.mjs#L10) | 10 | `./backend/oauth.mjs` | mountOAuth, configuredProviders |
| [`server.mjs`](../../server.mjs#L11) | 11 | `./backend/signatures.mjs` | mountSignatures |
| [`server.mjs`](../../server.mjs#L12) | 12 | `./backend/ai.mjs` | mountAi |
| [`server.mjs`](../../server.mjs#L13) | 13 | `./backend/processing.mjs` | mountProcessing |
| [`server.mjs`](../../server.mjs#L14) | 14 | `./backend/document-edit.mjs` | mountDocumentEdit |
| [`server.mjs`](../../server.mjs#L15) | 15 | `./backend/security.mjs` | asyncRoute, cookieOptions, cookieName, publicSession, requireSession, requireSameOrigin, requireCsrf, rateLimit, fail |

### HTTP route registrations

Routes are statically identified from Express `app`/`router` registrations and FastAPI decorators. Express mount prefixes are combined only where explicitly mapped; callback behavior, request/response schemas and middleware semantics still require reading the handler.

| Method | Path | Handler file | Registration / handler lines | Handler |
|---|---|---|---:|---|
| POST | `/api/ai/:feature` | [`backend/ai.mjs`](../../backend/ai.mjs#L13) | 13–51 | asyncRoute (inline callback) |
| GET | `/health` | [`backend/docproc/app.py`](../../backend/docproc/app.py#L532) | 532–534 | health |
| POST | `/internal/sessions` | [`backend/docproc/app.py`](../../backend/docproc/app.py#L537) | 537–544 | create_session |
| GET | `/internal/sessions/{session_id}` | [`backend/docproc/app.py`](../../backend/docproc/app.py#L547) | 547–553 | get_session |
| PUT | `/internal/sessions/{session_id}/editor-key` | [`backend/docproc/app.py`](../../backend/docproc/app.py#L560) | 560–572 | set_editor_key |
| GET | `/internal/sessions/{session_id}/editor-key` | [`backend/docproc/app.py`](../../backend/docproc/app.py#L575) | 575–583 | get_editor_key |
| GET | `/internal/sessions/{session_id}/source` | [`backend/docproc/app.py`](../../backend/docproc/app.py#L586) | 586–593 | get_source |
| GET | `/internal/sessions/{session_id}/docx` | [`backend/docproc/app.py`](../../backend/docproc/app.py#L596) | 596–609 | get_docx |
| PUT | `/internal/sessions/{session_id}/docx` | [`backend/docproc/app.py`](../../backend/docproc/app.py#L612) | 612–635 | save_docx |
| POST | `/internal/sessions/{session_id}/layout` | [`backend/docproc/app.py`](../../backend/docproc/app.py#L643) | 643–679 | set_layout |
| DELETE | `/internal/sessions/{session_id}` | [`backend/docproc/app.py`](../../backend/docproc/app.py#L682) | 682–690 | delete_session |
| POST | `/internal/sessions/{session_id}/ocr` | [`backend/docproc/app.py`](../../backend/docproc/app.py#L693) | 693–774 | ocr_session |
| POST | `/internal/optimize` | [`backend/docproc/app.py`](../../backend/docproc/app.py#L777) | 777–834 | optimize_pdf_upload |
| POST | `/internal/sessions/{session_id}/optimize` | [`backend/docproc/app.py`](../../backend/docproc/app.py#L837) | 837–868 | optimize_pdf |
| GET | `/api/document-edit/availability` | [`backend/document-edit.mjs`](../../backend/document-edit.mjs#L106) | 106–114 | inline callback |
| POST | `/api/document-edit/sessions` | [`backend/document-edit.mjs`](../../backend/document-edit.mjs#L116) | 116–134 | asyncRoute (inline callback) |
| GET | `/api/document-edit/sessions/:sessionId` | [`backend/document-edit.mjs`](../../backend/document-edit.mjs#L136) | 136–144 | asyncRoute (inline callback) |
| DELETE | `/api/document-edit/sessions/:sessionId` | [`backend/document-edit.mjs`](../../backend/document-edit.mjs#L146) | 146–156 | asyncRoute (inline callback) |
| POST | `/api/document-edit/sessions/:sessionId/ocr` | [`backend/document-edit.mjs`](../../backend/document-edit.mjs#L158) | 158–169 | asyncRoute (inline callback) |
| POST | `/api/document-edit/sessions/:sessionId/layout` | [`backend/document-edit.mjs`](../../backend/document-edit.mjs#L171) | 171–191 | asyncRoute (inline callback) |
| GET | `/api/document-edit/sessions/:sessionId/editor-config` | [`backend/document-edit.mjs`](../../backend/document-edit.mjs#L193) | 193–237 | asyncRoute (inline callback) |
| GET | `/api/document-edit/engine/:sessionId/docx` | [`backend/document-edit.mjs`](../../backend/document-edit.mjs#L239) | 239–249 | asyncRoute (inline callback) |
| POST | `/api/document-edit/sessions/:sessionId/callback` | [`backend/document-edit.mjs`](../../backend/document-edit.mjs#L251) | 251–292 | asyncRoute (inline callback) |
| POST | `/api/document-edit/sessions/:sessionId/export` | [`backend/document-edit.mjs`](../../backend/document-edit.mjs#L294) | 294–425 | asyncRoute (inline callback) |
| POST | `/api/auth/register` | [`backend/email-auth.mjs`](../../backend/email-auth.mjs#L62) | 62–79 | asyncRoute (inline callback) |
| POST | `/api/auth/verify` | [`backend/email-auth.mjs`](../../backend/email-auth.mjs#L80) | 80–95 | asyncRoute (inline callback) |
| POST | `/api/auth/login` | [`backend/email-auth.mjs`](../../backend/email-auth.mjs#L96) | 96–113 | asyncRoute (inline callback) |
| POST | `/api/auth/forgot` | [`backend/email-auth.mjs`](../../backend/email-auth.mjs#L114) | 114–124 | asyncRoute (inline callback) |
| POST | `/api/auth/reset` | [`backend/email-auth.mjs`](../../backend/email-auth.mjs#L125) | 125–138 | asyncRoute (inline callback) |
| GET | `/api/auth/:provider` | [`backend/oauth.mjs`](../../backend/oauth.mjs#L98) | 98–118 | asyncRoute (inline callback) |
| GET | `/api/auth/:provider/callback` | [`backend/oauth.mjs`](../../backend/oauth.mjs#L152) | 152–152 | callback |
| POST | `/api/auth/:provider/callback` | [`backend/oauth.mjs`](../../backend/oauth.mjs#L153) | 153–153 | callback |
| POST | `/api/files` | [`backend/processing.mjs`](../../backend/processing.mjs#L76) | 76–90 | asyncRoute (inline callback) |
| GET | `/api/files` | [`backend/processing.mjs`](../../backend/processing.mjs#L91) | 91–95 | asyncRoute (inline callback) |
| GET | `/api/files/:id/download` | [`backend/processing.mjs`](../../backend/processing.mjs#L96) | 96–103 | asyncRoute (inline callback) |
| DELETE | `/api/files/:id` | [`backend/processing.mjs`](../../backend/processing.mjs#L104) | 104–115 | asyncRoute (inline callback) |
| POST | `/api/jobs` | [`backend/processing.mjs`](../../backend/processing.mjs#L116) | 116–131 | asyncRoute (inline callback) |
| GET | `/api/jobs` | [`backend/processing.mjs`](../../backend/processing.mjs#L132) | 132–136 | asyncRoute (inline callback) |
| GET | `/api/jobs/:id` | [`backend/processing.mjs`](../../backend/processing.mjs#L137) | 137–141 | asyncRoute (inline callback) |
| POST | `/api/jobs/:id/:action(cancel\|retry)` | [`backend/processing.mjs`](../../backend/processing.mjs#L142) | 142–164 | asyncRoute (inline callback) |
| GET | `/api/signatures` | [`backend/signatures.mjs`](../../backend/signatures.mjs#L30) | 30–33 | asyncRoute (inline callback) |
| POST | `/api/signatures` | [`backend/signatures.mjs`](../../backend/signatures.mjs#L35) | 35–47 | asyncRoute (inline callback) |
| DELETE | `/api/signatures/:id` | [`backend/signatures.mjs`](../../backend/signatures.mjs#L48) | 48–57 | asyncRoute (inline callback) |
| GET | `/signature-config.js` | [`server.mjs`](../../server.mjs#L41) | 41–44 | inline callback |
| GET | `/api/health` | [`server.mjs`](../../server.mjs#L46) | 46–50 | inline callback |
| GET | `/api/auth/session` | [`server.mjs`](../../server.mjs#L53) | 53–53 | inline callback |
| POST | `/api/auth/logout` | [`server.mjs`](../../server.mjs#L54) | 54–60 | asyncRoute (inline callback) |
| PATCH | `/api/profile` | [`server.mjs`](../../server.mjs#L67) | 67–74 | asyncRoute (inline callback) |
| DELETE | `/api/profile` | [`server.mjs`](../../server.mjs#L75) | 75–82 | asyncRoute (inline callback) |
| GET | `/api/admin/overview` | [`server.mjs`](../../server.mjs#L83) | 83–92 | asyncRoute (inline callback) |
| GET | `/react-shell.js` | [`server.mjs`](../../server.mjs#L94) | 94–96 | inline callback |
| GET | `/pdf-runtime.js` | [`server.mjs`](../../server.mjs#L97) | 97–99 | inline callback |
| GET | `/document-editor.js` | [`server.mjs`](../../server.mjs#L100) | 100–102 | inline callback |
<!-- SYMBOL-GROUP:backend-services:END -->
