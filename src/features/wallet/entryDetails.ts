import type { DetailItem } from '@/components';
import { MINUS, formatNairaShort } from '@/lib/currency';
import { formatDateTime } from '@/lib/dates';
import type { WalletEntry } from './types';

export type EntryLinkHandlers = {
  openCase: (caseId: string) => void;
  openTradeCredit: (id: string) => void;
};

const neg = (kobo: number) => `${MINUS}${formatNairaShort(Math.abs(kobo))}`;
const pos = (kobo: number) => `+${formatNairaShort(kobo)}`;
const fee = (kobo: number) => (kobo === 0 ? 'Free' : formatNairaShort(kobo));

/** Detail rows per entry kind (5.10–5.12, 5.10b–d, 5.18). */
export function entryDetailRows(entry: WalletEntry, links: EntryLinkHandlers): DetailItem[] {
  const tail: DetailItem[] = [
    { label: 'Date', value: formatDateTime(entry.occurredAt) },
    { label: 'Reference', value: entry.reference },
  ];

  switch (entry.kind) {
    case 'recovery_payment': {
      const caseRow: DetailItem = {
        label: 'Case',
        value: entry.caseId,
        tone: 'link',
        onPress: () => links.openCase(entry.caseId),
      };
      const commissionLabel = entry.commissionBaseKobo
        ? `OnCRE commission (${entry.commissionRatePct}% of ${formatNairaShort(entry.commissionBaseKobo)})`
        : `OnCRE commission (${entry.commissionRatePct}%)`;
      const paidInFull = entry.stillOwedKobo === 0 && !entry.owedKobo;

      return [
        caseRow,
        paidInFull ? { label: 'Case now', value: 'Recovered in full', tone: 'success' } : null,
        { label: 'Amount paid', value: formatNairaShort(entry.paidKobo) },
        // Overpaid (5.10c): split the payment first (owed + extra on hold), then
        // commission comes off what was owed — each pair of lines adds up.
        entry.owedKobo ? { label: 'They owed', value: formatNairaShort(entry.owedKobo) } : null,
        entry.heldKobo
          ? { label: 'On hold: paid more than owed', value: formatNairaShort(entry.heldKobo), tone: 'warning' }
          : null,
        { label: commissionLabel, value: neg(entry.commissionKobo) },
        { label: 'You got', value: formatNairaShort(entry.netKobo) },
        !paidInFull && !entry.owedKobo
          ? { label: 'Still owed on the case', value: formatNairaShort(entry.stillOwedKobo) }
          : null,
        !entry.owedKobo ? { label: 'Paid into', value: 'Your Paga account' } : null,
        ...tail,
      ].filter(Boolean) as DetailItem[];
    }
    case 'commission':
      return [
        { label: 'Case', value: entry.caseId, tone: 'link', onPress: () => links.openCase(entry.caseId) },
        { label: 'Rate', value: `${entry.ratePct}%` },
        ...tail,
      ];
    case 'reversal':
      return [
        {
          label: 'Case',
          value: `${entry.caseId}, open again`,
          tone: 'link',
          onPress: () => links.openCase(entry.caseId),
        },
        {
          label: 'Original payment',
          value: `${formatNairaShort(entry.originalAmountKobo)} from ${entry.originalPayerName}`,
        },
        { label: 'Commission returned', value: pos(entry.commissionReturnedKobo) },
        { label: 'Taken from your wallet', value: neg(entry.amountKobo) },
        ...tail,
      ];
    case 'credit_repayment':
      return [
        {
          label: 'Trade Credit',
          value: entry.tradeCreditId,
          tone: 'link',
          onPress: () => links.openTradeCredit(entry.tradeCreditId),
        },
        { label: 'Principal', value: formatNairaShort(entry.principalKobo) },
        { label: 'Interest', value: formatNairaShort(entry.interestKobo) },
        { label: 'Total', value: formatNairaShort(entry.amountKobo) },
        ...tail,
      ];
    case 'withdrawal': {
      const amount = Math.abs(entry.amountKobo);
      return [
        { label: 'Amount', value: formatNairaShort(amount) },
        { label: 'Fee', value: fee(entry.feeKobo) },
        entry.status !== 'failed' ? { label: 'Your bank got', value: formatNairaShort(amount - entry.feeKobo) } : null,
        { label: 'Account name', value: entry.accountName },
        { label: 'Requested', value: formatDateTime(entry.requestedAt) },
        entry.paidAt ? { label: 'Paid', value: formatDateTime(entry.paidAt) } : null,
        { label: 'Reference', value: entry.reference },
      ].filter(Boolean) as DetailItem[];
    }
    case 'money_returned':
      return [{ label: 'Into', value: 'Your Paga account' }, { label: 'Fee', value: 'Free' }, ...tail];
    case 'transfer_in':
      return [
        { label: 'From', value: entry.counterpartyName },
        { label: 'Their bank', value: entry.counterpartyBank },
        { label: 'Into', value: 'Your Paga account' },
        { label: 'Fee', value: fee(entry.feeKobo) },
        ...tail,
      ];
    case 'transfer_out':
      return [
        { label: 'To', value: entry.counterpartyName },
        { label: 'Account number', value: entry.counterpartyAccount },
        entry.note ? { label: 'Note', value: entry.note } : null,
        { label: 'Fee', value: fee(entry.feeKobo) },
        ...tail,
      ].filter(Boolean) as DetailItem[];
    case 'held_payment':
      return tail;
  }
}
