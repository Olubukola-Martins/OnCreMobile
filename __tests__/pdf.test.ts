import { buildSimplePdf, pdfToBinaryString, sanitizeFileName } from '@/lib/pdf';

const decode = (bytes: Uint8Array) => String.fromCharCode(...Array.from(bytes));

test('builds a PDF with a header, one page, fonts and a valid xref', () => {
  const pdf = decode(buildSimplePdf('OnCRE statement', [{ text: 'Opening balance' }]));

  expect(pdf.startsWith('%PDF-1.4')).toBe(true);
  expect(pdf).toContain('/Type /Catalog');
  expect(pdf).toContain('/Type /Pages');
  expect(pdf).toContain('/Type /Page ');
  expect(pdf).toContain('/BaseFont /Helvetica');
  expect(pdf.trimEnd().endsWith('%%EOF')).toBe(true);

  // startxref must point at the real byte offset of the xref table.
  const startxref = Number(/startxref\s+(\d+)/.exec(pdf)![1]);
  expect(pdf.slice(startxref, startxref + 4)).toBe('xref');
});

test('escapes parentheses so text cannot break the stream', () => {
  const pdf = decode(buildSimplePdf('x', [{ text: 'Fee (₦50) \\ test' }]));
  expect(pdf).toContain('\\(?50\\)');
});

test('binary string is Latin-1 identical for our ASCII PDFs', () => {
  const bytes = buildSimplePdf('t', [{ text: 'abc' }]);
  const bin = pdfToBinaryString(bytes);
  expect(bin.length).toBe(bytes.length);
  expect(bin.charCodeAt(0)).toBe(0x25); // '%'
});

test('sanitizes file names', () => {
  expect(sanitizeFileName('Statement 1 to 3 Dec.pdf')).toBe('Statement 1 to 3 Dec.pdf');
  expect(sanitizeFileName('a/b:c*d?.pdf')).toBe('a-b-c-d-.pdf');
  expect(sanitizeFileName('   ')).toBe('document.pdf');
});
