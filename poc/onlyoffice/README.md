# ONLYOFFICE document-editing evaluation PoC

This PoC evaluates the PDF-to-editable-DOCX reconstruction stage that would
feed an embedded ONLYOFFICE editor. It does **not** embed or run ONLYOFFICE
Document Server. Docker is not installed in the evaluation environment, so
the editor, DOCX-to-PDF rendering, and ONLYOFFICE callback workflow could not
be exercised here.

The sample PDF is generated locally by `generate-sample.mjs`; it contains
synthetic text, dates, amounts, a numbered list, a simple table and a vector
logo. It contains no user documents or externally sourced material.

## Run

From the repository root, with the existing npm dependencies installed:

```sh
python3.12 -m venv .venv-pdf-poc
.venv-pdf-poc/bin/python -m pip install -r poc/onlyoffice/requirements.txt
node poc/onlyoffice/generate-sample.mjs /tmp/kai-reconstruction-sample.pdf
.venv-pdf-poc/bin/python poc/onlyoffice/evaluate-pdf-to-docx.py \
  /tmp/kai-reconstruction-sample.pdf /tmp/kai-reconstruction-sample.docx
```

The evaluator writes a JSON report to stdout and the converted DOCX to the
requested path. Token recall, page dimensions, source font names, DOCX font
families, tables, images, and source vector-object counts are diagnostic
signals, not a fidelity certification. Run the returned DOCX through the
proposed ONLYOFFICE PDF conversion and PDF.js visual-diff workflow before
accepting any production reconstruction.

## Measured result in this environment

- PyMuPDF 1.26.7 and pdf2docx 0.5.8 converted the generated two-page sample.
- The output retained US Letter section dimensions (8.5 × 11 inches). DOCX
  pagination was not measured without an office renderer.
- It retained 50 of 51 normalized source tokens (98.04%); the vector logo
  label was missing.
- The converter produced the expected three-row table plus an additional
  table-like title block.
- The output used the Helvetica family name and represented bold runs, but
  the font was not embedded or rendered for visual comparison.
- This conversion did not validate paragraph reflow, final pagination after
  edits, embedded font availability, image preservation, final PDF preview,
  or a downloaded ONLYOFFICE artifact.

PyMuPDF is dual-licensed under AGPL-3.0 or a commercial license. The separate
PoC requirements file is not part of the production application dependency
set.
