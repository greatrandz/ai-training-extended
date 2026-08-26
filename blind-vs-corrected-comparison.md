# Day 2 — Blind vs. Corrected Comparison

## Purpose

This document compares my initial Day 1 blind review findings with the issues I confirmed and corrected during the Day 2 Async/Debugging Re-Attempt.

The Day 1 review was completed without modifying the code or using external hints. On Day 2, I revisited the same snippet, traced the asynchronous execution flow more closely, and applied the corrections documented below.

---

## 1. Async/Return Handling

### Day 1 — What I Caught Blind

I observed that `processRefund` returned a `RefundResult` while the actual refund operations were still running asynchronously.

The original function returned:

```ts
return result;
```

while the refund flow continued through Promise callbacks.

### Day 2 — What I Confirmed and Fixed

I confirmed that the initial result:

```ts
{
  success: false,
  refundedAmount: 0,
}
```

was returned before the balance lookup and credit operation were guaranteed to complete.

I corrected this by:

- changing `processRefund` to an `async` function
- returning `Promise<RefundResult>`
- awaiting the asynchronous operations
- returning the final result only after successful completion

### Learning

I learned that an asynchronous function should expose its asynchronous behavior through its return type and should not return a final result before the underlying asynchronous work has completed.

---

## 2. Promise Error Handling

### Day 1 — What I Caught Blind

I observed that the code used `.then()` for asynchronous operations but did not show clear handling for rejected Promises.

### Day 2 — What I Confirmed and Fixed

I confirmed that failures from the asynchronous operations did not have a structured failure path within `processRefund`.

I corrected this by:

- using `async/await`
- adding `try/catch`
- propagating errors to the caller or retry logic

### Learning

Async failures need a clear and consistent error path. Swallowing or ignoring errors makes it difficult for callers to determine the actual result of an operation.

---

## 3. Refund Amount Handling

### Day 1 — What I Caught Blind

I observed that the refund amount was represented as a floating-point JavaScript number and converted to cents by directly multiplying it by `100`.

### Day 2 — What I Confirmed and Fixed

I confirmed that the amount should be validated and normalized before it is sent to the ledger.

I corrected this by:

- validating that the amount is finite
- requiring a positive refund amount
- converting the amount to an integer cent value using `Math.round()`

### Learning

Financial values should be validated and normalized before they are passed to a payment or ledger service.

---

## 4. Retry Logic

### Day 1 — What I Caught Blind

I observed that `retryFailedRefund` called `processRefund(req)` and immediately checked the ledger error state without clearly waiting for the refund operation to complete.

I also observed that retries happened without visible backoff.

### Day 2 — What I Confirmed and Fixed

I confirmed that the retry logic should be based directly on the result of the current refund attempt.

I corrected this by:

- awaiting each refund attempt
- retrying only after an actual failure
- limiting the number of attempts
- adding exponential backoff between attempts
- preserving the final error after all attempts fail

### Learning

Retry decisions should be based on the actual result of an operation rather than an external error check that may run before the asynchronous operation completes.

---

## 5. Batch Processing

### Day 1 — What I Caught Blind

I observed that `batchRefund` used a synchronous `try/catch` around a function that performed asynchronous work.

I also noted that the function returned `void`, so the caller could not directly determine the status of each refund.

### Day 2 — What I Confirmed and Fixed

I confirmed that the batch needed to wait for the asynchronous refund operations to complete.

I corrected this by:

- making `batchRefund` asynchronous
- using `Promise.allSettled()`
- waiting for all refund operations to complete
- returning a result for each request
- allowing one failed request to avoid stopping the entire batch

### Learning

Batch operations should explicitly wait for asynchronous work and provide clear information about the result of each item.

---

## 6. Request/Idempotency Handling

### Day 1 — What I Caught Blind

I observed that `RefundRequest` included a `requestId`, but the original refund operation did not visibly use it.

I identified this as important because the service included retry behavior.

### Day 2 — What I Confirmed

I confirmed that retrying a financial operation requires careful handling of duplicate requests.

The existing `ledgerClient.credit()` call does not visibly include an idempotency key in the provided code:

```ts
ledgerClient.credit(req.accountId, refundCents);
```

### Day 2 Recommendation

The stable `requestId` should be used as an idempotency key if the actual downstream ledger API supports this behavior.

For example:

```ts
ledgerClient.credit(
  req.accountId,
  refundCents,
  req.requestId
);
```

However, this should only be implemented after confirming that the actual `ledgerClient` contract supports the additional parameter.

### Learning

Retrying a financial operation requires a stable request identifier or another reliable idempotency mechanism to reduce the risk of duplicate processing.

---

# Overall Comparison

| Review Area | Day 1 Blind Review | Day 2 Result |
| --- | --- | --- |
| Async/Return Handling | Identified a possible premature return | Confirmed and corrected with `async/await` |
| Promise Error Handling | Identified missing rejection handling | Confirmed and added structured error propagation |
| Refund Amount Handling | Identified floating-point and validation concerns | Confirmed and added validation and cent normalization |
| Retry Logic | Identified timing and immediate retry concerns | Confirmed and added awaited retries with backoff |
| Batch Processing | Identified limitations with async error handling | Confirmed and used `Promise.allSettled()` |
| Request/Idempotency | Identified that `requestId` was not visibly used | Confirmed as a risk requiring downstream idempotency support |

---

# Reflection

My Day 1 blind review helped me identify the major risk areas without making changes to the code.

The Day 2 review allowed me to trace the asynchronous flow in more detail and confirm how the function return values, Promise failures, retry behavior, and batch processing actually affected the service.

The main difference between my Day 1 and Day 2 work was moving from identifying potential issues to validating the actual execution flow and applying targeted code corrections with inline explanations.
