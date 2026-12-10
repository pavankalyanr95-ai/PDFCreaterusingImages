# 12 — Animation and processing feedback

## Existing implementation

There is **no dedicated animated processing popup**, cat-and-mouse chase, animation asset, or loader settings module in the current repository. Existing visual motion consists of CSS entry transitions/animations in `styles.css` and native progress bars in `studio.js`/`studio.css`. Local OCR can report progress to status elements through `KaiOcr` callbacks. The server workspace polls persisted job progress (about 1.2 seconds while a job is active) and displays `<progress>` plus status text.

These are not equivalent to the requested animated overlay. The requested loader is classified **planned**, not implemented. Do not claim existing animation behavior beyond the elements above.

## Future design proposal (not implemented)

If approved as a feature, build an accessible dialog/popup owned by the UI layer and driven by conversion/OCR progress events. Keep its rendering independent of PDF/OCR conversion engines: define a small UI contract such as `start(label)`, `setProgress(percent, stage, completed, total)`, `complete()`, `fail(message)`, and `cancel()`. The engine reports progress; UI must not simulate completion or infer that the work is done.

Suggested behaviors:

- Centered responsive dialog, progress bar with accessible label/value, stage text, elapsed duration and completed/remaining page count only when the engine can report them.
- Original vector/CSS animation or appropriately licensed asset, local to the app (no character IP copied from protected works); honor `prefers-reduced-motion`, keyboard focus, escape/cancel policy and screen-reader status.
- Explicit states: queued, processing/OCR, completed, failure, cancellation. Avoid presenting a false percentage or claiming cancellation until the job state confirms it.
- Render animation and actual progress independently. Ensure animation keeps running while async work proceeds without blocking the main browser thread.
- Optimize for mobile, low-memory devices, background tabs and reduced-motion preference. Keep all assets versioned with the app and covered by UI/accessibility tests.

No separate image/GIF/Lottie asset format or animator dependency is currently configured. Adding animation packages or asset tooling would require a separate decision and dependency/license review.
