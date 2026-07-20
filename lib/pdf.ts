import { PDFDocument, PDFFont, PDFPage, rgb } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import { readFile } from "fs/promises";
import path from "path";
import type { Contract } from "./types";
import { buildContractSections, formatCurrency, formatDate, CONTRACT_TITLE, PARTY_A } from "./contractText";

const W = 595;
const H = 842;
const MARGIN = 50;
const CONTENT_WIDTH = W - MARGIN * 2;

const teal = rgb(0.055, 0.576, 0.502);
const dark = rgb(0.122, 0.161, 0.243);
const gray = rgb(0.45, 0.49, 0.56);

async function loadFont(filename: string) {
  try {
    return await readFile(path.join(process.cwd(), "public", "fonts", filename));
  } catch {
    // pdf-lib/fontkit needs a raw TTF/OTF font program — not WOFF (which wraps
    // sfnt data in a compressed container FreeType-based renderers reject).
    const urls: Record<string, string> = {
      "BeVietnamPro-Regular.ttf":
        "https://raw.githubusercontent.com/google/fonts/main/ofl/bevietnampro/BeVietnamPro-Regular.ttf",
      "BeVietnamPro-Bold.ttf":
        "https://raw.githubusercontent.com/google/fonts/main/ofl/bevietnampro/BeVietnamPro-Bold.ttf",
    };
    const res = await fetch(urls[filename]);
    return Buffer.from(await res.arrayBuffer());
  }
}

function wrapText(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, size) > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines;
}

class Cursor {
  doc: PDFDocument;
  page: PDFPage;
  y: number;
  regular: PDFFont;
  bold: PDFFont;

  constructor(doc: PDFDocument, regular: PDFFont, bold: PDFFont) {
    this.doc = doc;
    this.regular = regular;
    this.bold = bold;
    this.page = doc.addPage([W, H]);
    this.y = H - MARGIN;
  }

  ensureSpace(needed: number) {
    if (this.y - needed < MARGIN + 40) {
      this.page = this.doc.addPage([W, H]);
      this.y = H - MARGIN;
    }
  }

  text(str: string, { size = 11, font, color = dark, lineGap = 5, indent = 0 }: { size?: number; font?: PDFFont; color?: ReturnType<typeof rgb>; lineGap?: number; indent?: number } = {}) {
    const f = font ?? this.regular;
    const lines = wrapText(str, f, size, CONTENT_WIDTH - indent);
    for (const line of lines) {
      this.ensureSpace(size + lineGap);
      this.page.drawText(line, { x: MARGIN + indent, y: this.y, size, font: f, color });
      this.y -= size + lineGap;
    }
  }

  spacer(h: number) {
    this.y -= h;
  }
}

export async function generateContractPdf(contract: Contract): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  pdfDoc.registerFontkit(fontkit);

  const [regularBytes, boldBytes] = await Promise.all([
    loadFont("BeVietnamPro-Regular.ttf"),
    loadFont("BeVietnamPro-Bold.ttf"),
  ]);
  const regular = await pdfDoc.embedFont(regularBytes);
  const bold = await pdfDoc.embedFont(boldBytes);

  const cur = new Cursor(pdfDoc, regular, bold);

  // Header band
  cur.page.drawRectangle({ x: 0, y: H - 90, width: W, height: 90, color: teal });
  cur.page.drawText(CONTRACT_TITLE, { x: MARGIN, y: H - 45, size: 17, font: bold, color: rgb(1, 1, 1) });
  cur.page.drawText(`Số hợp đồng: ${contract.id.slice(0, 8).toUpperCase()}`, {
    x: MARGIN,
    y: H - 68,
    size: 9,
    font: regular,
    color: rgb(0.85, 1, 0.95),
  });
  cur.y = H - 115;

  cur.text(`Lập ngày: ${formatDate(contract.created_at)}`, { size: 10, color: gray });
  cur.spacer(10);

  for (const section of buildContractSections(contract)) {
    cur.ensureSpace(30);
    cur.text(section.heading, { size: 12.5, font: bold, color: teal });
    cur.spacer(4);
    for (const p of section.paragraphs) {
      cur.text(p, { size: 10.5, indent: 0 });
      cur.spacer(4);
    }
    cur.spacer(6);
  }

  // Signature block
  cur.ensureSpace(220);
  cur.spacer(10);
  const sigTop = cur.y;
  cur.page.drawText("BÊN A", { x: MARGIN, y: sigTop, size: 11, font: bold, color: dark });
  cur.page.drawText("(Đại diện Sang Tên VN)", { x: MARGIN, y: sigTop - 14, size: 9, font: regular, color: gray });
  cur.page.drawText(PARTY_A.representative, { x: MARGIN, y: sigTop - 90, size: 10.5, font: bold, color: dark });

  const rightX = MARGIN + CONTENT_WIDTH / 2 + 20;
  cur.page.drawText("BÊN B", { x: rightX, y: sigTop, size: 11, font: bold, color: dark });
  cur.page.drawText("(Đã ký điện tử)", { x: rightX, y: sigTop - 14, size: 9, font: regular, color: gray });

  if (contract.signature_data_url) {
    try {
      const base64 = contract.signature_data_url.split(",")[1];
      const bytes = Buffer.from(base64, "base64");
      const sigImage = contract.signature_data_url.startsWith("data:image/png")
        ? await pdfDoc.embedPng(bytes)
        : await pdfDoc.embedJpg(bytes);
      const sigWidth = 160;
      const sigHeight = (sigImage.height / sigImage.width) * sigWidth;
      cur.page.drawImage(sigImage, {
        x: rightX,
        y: sigTop - 30 - sigHeight,
        width: sigWidth,
        height: sigHeight,
      });
    } catch {
      // If signature image fails to embed, still proceed without blocking PDF generation.
    }
  }
  cur.page.drawText(contract.customer_name, { x: rightX, y: sigTop - 90, size: 10.5, font: bold, color: dark });
  cur.y = sigTop - 110;

  // Audit trail footer
  cur.ensureSpace(60);
  cur.page.drawLine({
    start: { x: MARGIN, y: cur.y },
    end: { x: W - MARGIN, y: cur.y },
    thickness: 0.5,
    color: rgb(0.8, 0.85, 0.85),
  });
  cur.spacer(14);
  const auditLine = contract.signed_at
    ? `Ký điện tử ${formatDate(contract.signed_at)} từ địa chỉ IP ${contract.signer_ip ?? "không xác định"}.`
    : "Chưa ký.";
  cur.text(auditLine, { size: 8.5, color: gray });
  cur.text(`Phí dịch vụ: ${formatCurrency(contract.service_fee)}`, { size: 8.5, color: gray });
  cur.text("Văn bản này được tạo tự động bởi hệ thống hd.sangten.net.", { size: 8.5, color: gray });

  return pdfDoc.save();
}
