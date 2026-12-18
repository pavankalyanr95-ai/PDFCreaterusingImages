import { writeFile } from "node:fs/promises";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

const outputPath = process.argv[2];
if (!outputPath) throw new Error("Provide an output PDF path.");

const document = await PDFDocument.create();
const regular = await document.embedFont(StandardFonts.Helvetica);
const bold = await document.embedFont(StandardFonts.HelveticaBold);
const firstPage = document.addPage([612, 792]);

firstPage.drawText("KAI STUDIO RECONSTRUCTION POC", {
  x: 72, y: 720, size: 18, font: bold
});
firstPage.drawText("Reference: DOC-001 | Date: 2026-12-15", {
  x: 72, y: 688, size: 11, font: regular
});
firstPage.drawText("Short original paragraph. It includes a date and amount.", {
  x: 72, y: 650, size: 11, font: regular
});
firstPage.drawText("Amount: 12500.00", { x: 72, y: 625, size: 11, font: regular });
firstPage.drawText("1. First numbered item", { x: 84, y: 590, size: 11, font: regular });
firstPage.drawText("2. Second numbered item", { x: 84, y: 570, size: 11, font: regular });
firstPage.drawText("Summary table", { x: 72, y: 530, size: 12, font: bold });

const rows = [
  ["Field", "Value"],
  ["Status", "Approved"],
  ["Amount", "12500.00"]
];
rows.forEach((row, rowIndex) => row.forEach((text, columnIndex) => {
  const x = 72 + columnIndex * 180;
  const y = 500 - rowIndex * 28;
  firstPage.drawRectangle({
    x, y: y - 6, width: 180, height: 28,
    borderColor: rgb(0.3, 0.3, 0.3), borderWidth: 0.6
  });
  firstPage.drawText(text, {
    x: x + 8, y: y + 4, size: 10, font: rowIndex === 0 ? bold : regular
  });
}));

firstPage.drawRectangle({
  x: 470, y: 700, width: 60, height: 35, color: rgb(0.1, 0.4, 0.7)
});
firstPage.drawText("LOGO", {
  x: 479, y: 713, size: 10, font: bold, color: rgb(1, 1, 1)
});

const secondPage = document.addPage([612, 792]);
secondPage.drawText("Page two heading", { x: 72, y: 720, size: 14, font: bold });
secondPage.drawText(
  "Paragraph with a second page marker and repeated content for extraction testing.",
  { x: 72, y: 680, size: 11, font: regular }
);

await writeFile(outputPath, await document.save());
console.log(`Created synthetic PDF: ${outputPath}`);
