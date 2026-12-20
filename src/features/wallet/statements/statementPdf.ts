import { formatNairaShort } from '@/lib/currency';
import { formatDateSpan } from '@/lib/dates';
import { buildSimplePdf, pdfToBinaryString, type PdfTextLine } from '@/lib/pdf';
import { presentCachedFile, writeTextToCache } from '@/lib/download';
import type { Statement } from '../types';

/** Lines of the placeholder statement, mirroring the totals on 5.16. */
function statementLines(statement: Statement): PdfTextLine[] {
  const span = formatDateSpan(statement.from, statement.to);
  return [
    { text: `Period: ${span}` },
    { text: '' },
    { text: 'Opening balance', bold: true },
    { text: `  ${formatNairaShort(statement.openingKobo)}` },
    { text: 'Money in', bold: true },
    { text: `  +${formatNairaShort(statement.moneyInKobo)}` },
    { text: 'Money out', bold: true },
    { text: `  -${formatNairaShort(statement.moneyOutKobo)}` },
    { text: 'Closing balance', bold: true },
    { text: `  ${formatNairaShort(statement.closingKobo)}` },
    { text: `Of which on hold: ${formatNairaShort(statement.onHoldKobo)}` },
    { text: '' },
    { text: `${statement.entryCount} entries across ${statement.pages} pages.` },
    { text: 'This is a placeholder generated on the device.' },
  ];
}

/**
 * Build the statement PDF, write it to the cache, then open the OS save/share
 * sheet. Returns the file path. When the server starts returning a real file,
 * swap the build+write for `downloadToCache(statement.url, statement.fileName)`.
 */
export async function presentStatement(statement: Statement): Promise<string> {
  const bytes = buildSimplePdf('OnCRE statement', statementLines(statement));
  const path = await writeTextToCache(statement.fileName, pdfToBinaryString(bytes));
  await presentCachedFile(path, statement.fileName);
  return path;
}
