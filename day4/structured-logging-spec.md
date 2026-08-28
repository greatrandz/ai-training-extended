# Day 4 — Structured Logging Specification

## Scope

This specification defines the structured logging approach for the corrected Day 2 refund service.

The purpose is to make production issues easier to detect, investigate, and troubleshoot while avoiding the exposure of sensitive information.

---

## 1. Logging Principles

The refund service should use structured logs instead of relying only on unstructured text messages.

Each log event should include consistent fields that allow events related to the same refund request to be traced.

### Required Fields

| Field | Description |
|---|---|
| timestamp | Time when the event occurred |
| level | Log severity |
| service | Service name |
| event | Event being logged |
| requestId | Unique identifier for the refund request |
| accountId | Account reference |
| attempt | Current retry attempt |
| errorCode | Error identifier, when applicable |

---

## 2. Log Levels

### INFO

Used for normal application events.

Examples:

- Refund processing started
- Refund successfully completed
- Retry attempt started

### WARN

Used for unexpected conditions that may recover.

Examples:

- Network request failed and will be retried
- Retry attempt started

### ERROR

Used when refund processing fails or requires investigation.

Examples:

- Ledger credit failed
- Refund request failed after all retry attempts
- Unexpected processing error

---

## 3. Refund Events

### Event: `refund_started`

Logged when refund processing begins.

**Example**

```json
{
  "level": "info",
  "service": "refund-service",
  "event": "refund_started",
  "requestId": "req_123",
  "accountId": "account_456",
  "attempt": 1
}
```

### Event: `refund_credit_started`

Logged before calling the ledger service.

**Example**

```json
{
  "level": "info",
  "service": "refund-service",
  "event": "refund_credit_started",
  "requestId": "req_123",
  "accountId": "account_456",
  "attempt": 1
}
```

### Event: `refund_completed`

Logged when the refund is successfully completed.

**Example**

```json
{
  "level": "info",
  "service": "refund-service",
  "event": "refund_completed",
  "requestId": "req_123",
  "accountId": "account_456",
  "attempt": 1
}
```

### Event: `refund_retry`

Logged before retrying a failed network operation.

**Example**

```json
{
  "level": "warn",
  "service": "refund-service",
  "event": "refund_retry",
  "requestId": "req_123",
  "accountId": "account_456",
  "attempt": 2,
  "errorCode": "NETWORK_ERROR"
}
```

### Event: `refund_failed`

Logged when the refund operation cannot be completed.

**Example**

```json
{
  "level": "error",
  "service": "refund-service",
  "event": "refund_failed",
  "requestId": "req_123",
  "accountId": "account_456",
  "attempt": 3,
  "errorCode": "LEDGER_ERROR"
}
```

---

## 4. Request Correlation

The `requestId` should be included in all refund-related logs.

This allows multiple events belonging to the same refund request to be correlated during an investigation.

**Example Flow**

```
requestId: req_123

refund_started
       ↓
refund_credit_started
       ↓
refund_retry
       ↓
refund_completed
```

---

## 5. Security and Data Protection

The following information must not be included in logs:

- Authentication tokens
- API keys
- Passwords
- Full payment card information
- CVV values
- Raw sensitive customer data

Sensitive information should be redacted before logging.

**Example**

```
accessToken=[REDACTED]
```

The log fields should contain only the information required for debugging and incident investigation.

---

## 6. Metrics vs Logs

Logs provide detailed context for individual refund requests.

Metrics should be used to identify trends, such as:

- Refund success rate
- Refund failure rate
- Retry count
- Processing duration

A significant increase in failures should trigger an alert for investigation.

---

## 7. Observability Outcome

This structured logging approach supports incident response by allowing engineers to:

- Search events using `requestId`
- Identify where refund processing failed
- Track retry attempts
- Correlate failures across systems
- Investigate production incidents without exposing sensitive data
