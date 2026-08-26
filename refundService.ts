// refundService.ts
// Day 2 corrected version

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

export async function processRefund(
  req: RefundRequest
): Promise<RefundResult> {
  // FIX: Validate that the refund amount is a positive finite number.
  if (!Number.isFinite(req.amountDollars) || req.amountDollars <= 0) {
    throw new Error("Refund amount must be a positive number.");
  }

  // FIX: Convert dollars to cents and round the result to avoid
  // floating-point precision issues before sending the amount to the ledger.
  const refundCents = Math.round(req.amountDollars * 100);

  try {
    // FIX: Await the balance lookup so asynchronous operations complete
    // before the function continues.
    const balance = await ledgerClient.getBalance(req.accountId);

    // FIX: Validate that the balance lookup returned a valid value.
    if (typeof balance !== "number") {
      throw new Error("Unable to retrieve a valid account balance.");
    }

    // FIX: Pass requestId as the idempotency key so the same refund
    // request can be safely identified across retry attempts.
    const creditResult = await ledgerClient.credit(
      req.accountId,
      refundCents,
      req.requestId
    );

    if (!creditResult) {
      throw new Error("Ledger failed to process the refund.");
    }

    // FIX: Await the notification so notification failures are handled
    // within the same asynchronous flow.
    await notifyClient(
      req.accountId,
      `Refund of $${req.amountDollars.toFixed(2)} processed.`
    );

    // FIX: Return the actual successful result after all operations complete.
    return {
      success: true,
      refundedAmount: refundCents / 100,
    };
  } catch (error) {
    // FIX: Do not silently ignore asynchronous errors.
    // Re-throw the error so the caller or retry logic can handle it.
    throw error;
  }
}

export async function retryFailedRefund(
  req: RefundRequest,
  maxAttempts: number = 3
): Promise<RefundResult> {
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      // FIX: Wait for the current refund attempt to finish before
      // deciding whether another attempt is necessary.
      return await processRefund(req);
    } catch (error) {
      lastError = error;

      if (attempt === maxAttempts) {
        break;
      }

      // FIX: Add exponential backoff between retry attempts instead
      // of retrying immediately.
      const delayMs = 1000 * 2 ** (attempt - 1);

      await new Promise<void>((resolve) => {
        setTimeout(resolve, delayMs);
      });
    }
  }

  // FIX: Preserve the failure instead of returning a false result
  // that hides the actual error.
  throw lastError;
}

export async function batchRefund(
  requests: RefundRequest[]
): Promise<RefundResult[]> {
  // FIX: Wait for all refund operations to finish and return their results.
  // Promise.allSettled prevents one failed request from stopping the entire batch.
  const results = await Promise.allSettled(
    requests.map((req) => processRefund(req))
  );

  return results.map((result, index) => {
    if (result.status === "fulfilled") {
      return result.value;
    }

    // FIX: Return a result for failed requests instead of silently
    // swallowing the error.
    console.error(
      `Refund failed for request ${requests[index].requestId}:`,
      result.reason
    );

    return {
      success: false,
      refundedAmount: 0,
    };
  });
}