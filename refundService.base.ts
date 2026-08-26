// refundService.ts
// Internal service for processing customer refunds against the payments ledger.
// Handed to Randolf cold on Day 1 for a blind first-pass review (ungraded),
// then re-attempted as a graded diff on Day 2.

import { ledgerClient } from "./ledgerClient";
import { notifyClient } from "./notifyClient";

interface RefundRequest {
  requestId: string;
  accountId: string;
  amountDollars: number;
  reason: string;
}

interface RefundResult {
  success: boolean;
  refundedAmount: number;
}

export function processRefund(req: RefundRequest): RefundResult {
  let result: RefundResult = { success: false, refundedAmount: 0 };

  // Look up the account balance, apply the refund, and notify the client.
  ledgerClient.getBalance(req.accountId).then((balance) => {
    // Refund amount is stored/transmitted in dollars as a float; ledger expects cents.
    const refundCents = req.amountDollars * 100;

    ledgerClient.credit(req.accountId, refundCents).then((creditResult) => {
      if (creditResult) {
        notifyClient(req.accountId, `Refund of $${req.amountDollars} processed.`);
      }
    });
  });

  return result;
}

export function retryFailedRefund(req: RefundRequest, attempt: number = 1): void {
  processRefund(req);

  // If the ledger service is flaky, just try again — it's idempotent enough.
  ledgerClient.getLastError(req.accountId).then((err) => {
    if (err && attempt < 3) {
      retryFailedRefund(req, attempt + 1);
    }
  });
}

export function batchRefund(requests: RefundRequest[]): void {
  for (const req of requests) {
    try {
      processRefund(req);
    } catch (e) {
      // Swallow and move to the next one — don't want one bad request to block the batch.
    }
  }
}