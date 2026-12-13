/**
 * Minimal, valid single-page PDF builder — a placeholder until the server
 * returns the real statement file. Enough to exercise open/save/share end to
 * end: correct header, page object, one text object and a cross-reference
 * table, byte offsets included (a PDF with a wrong xref won't open).
 *
 * Kept in pure TypeScript so it works in tests and on both platforms.
 */

export type PdfTextLine = { text: string; bold?: boolean };

/** A safe file name: no path separators or characters the filesystems reject. */
export function sanitizeFileName(name: string): string {
  const safe = name.replace(/[/\\:*?"<>|]+/g, '-').trim();
  return safe.length > 0 ? safe : 'document.pdf';
}

/** UTF-8 bytes of a string. Hermes has no TextEncoder, and our content is
 *  ASCII, but this stays correct for anything that isn't. Bitwise ops are the
 *  point here, so silence the style rule for this function. */
/* eslint-disable no-bitwise -- byte assembly is the purpose of this function */
function utf8(text: string): Uint8Array {
  const out: number[] = [];
  for (let i = 0; i < text.length; i++) {
    let code = text.charCodeAt(i);
    if (code < 0x80) {
      out.push(code);
    } else if (code < 0x800) {
      out.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
    } else if (code >= 0xd800 && code <= 0xdbff) {
      code = 0x10000 + ((code & 0x3ff) << 10) + (text.charCodeAt(++i) & 0x3ff);
      out.push(0xe0 | (code >> 18), 0x80 | ((code >> 12) & 0x3f), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
    } else {
      out.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
    }
  }
  return Uint8Array.from(out);
}
/* eslint-enable no-bitwise */

/** Escape the characters that would otherwise break a PDF string. */
const escape = (text: string) =>
  text
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/[^\x20-\x7E]/g, '?'); // keep it WinAnsi-safe; ₦/• become '?'

/** Build the page's text stream: one line per entry, 18pt apart, top-down. */
function contentStream(lines: PdfTextLine[]): string {
  const body = lines
    .map((line, i) => {
      const y = 800 - i * 18;
      const font = line.bold ? '/F2' : '/F1';
      return `BT ${font} 11 Tf 56 ${y} Td (${escape(line.text)}) Tj ET`;
    })
    .join('\n');
  return `/Length ${body.length}\nstream\n${body}\nendstream`;
}

/** Build a valid one-page PDF from lines of text. */
export function buildSimplePdf(title: string, lines: PdfTextLine[]): Uint8Array {
  const all: PdfTextLine[] = [{ text: title, bold: true }, ...lines];
  const content = contentStream(all);

  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> /Contents 4 0 R >>',
    content,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [];

  objects.forEach((obj, i) => {
    offsets[i] = utf8(pdf).length;
    pdf += `${i + 1} 0 obj\n${obj}\nendobj\n`;
  });

  const xrefOffset = utf8(pdf).length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (const offset of offsets) {
    pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return utf8(pdf);
}

/**
 * Render our bytes as a single Latin-1 string for React Native Blob Util,
 * whose `fs.writeFile(..., 'ascii')` takes a string. A PDF of ASCII text and
 * ASCII xref offsets is byte-for-byte identical in Latin-1, so nothing is lost.
 */
export function pdfToBinaryString(bytes: Uint8Array): string {
  let out = '';
  const chunk = 8192;
  for (let i = 0; i < bytes.length; i += chunk) {
    out += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return out;
}
