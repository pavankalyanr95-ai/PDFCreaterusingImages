import * as pdfjs from "pdfjs-dist/build/pdf.mjs";
import * as pdfLib from "pdf-lib";

const runtimeScript = document.querySelector<HTMLScriptElement>('script[src*="pdf-runtime.js"]');
if (!runtimeScript) throw new Error("The local PDF runtime script tag is missing.");
const runtimeUrl = new URL("./pdf-runtime/", runtimeScript.src);

pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdf.worker.min.mjs", runtimeUrl).href;

Object.assign(window, {
  PDFLib: pdfLib,
  KaiPdfRuntime: Object.freeze({
    pdfjs,
    cMapUrl: new URL("cmaps/", runtimeUrl).href,
    standardFontDataUrl: new URL("standard_fonts/", runtimeUrl).href,
    documentOptions: Object.freeze({
      cMapUrl: new URL("cmaps/", runtimeUrl).href,
      cMapPacked: true,
      standardFontDataUrl: new URL("standard_fonts/", runtimeUrl).href
    })
  })
});
