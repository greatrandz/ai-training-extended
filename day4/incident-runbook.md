# Day 4 — First-Hour Incident Response Runbook

## Scenario

A production release passes CI but crashes for a subset of users after deployment.

---

# 0–5 Minutes: Detect and Assess

## 1. Acknowledge the Incident

Confirm the production alert and begin the investigation.

Record:

- Time the incident was detected
- Application version
- Platform affected
- Current crash rate
- Baseline crash rate
- Percentage of users affected

## 2. Check the Crash Monitoring Tool

Identify:

- Top crash signature
- Stack trace
- Affected application version
- Affected operating system versions
- Number of affected users
- Whether the crash started after the latest release

## 3. Determine Release Correlation

Compare the affected release with the previous stable release.

Questions:

- Did the crash begin after deployment?
- Is the issue isolated to one release?
- Is the crash isolated to one platform?
- Are users on the previous release unaffected?

---

# 5–15 Minutes: Stop the Impact

## 4. Hold the Rollout

If a staged rollout is still in progress and the new release is strongly correlated with a significant crash increase:

- Stop or hold the rollout immediately.
- Prevent additional users from receiving the affected release.

## 5. Decide Whether to Roll Back

Consider a rollback when:

- Crash impact is significant.
- The issue is strongly correlated with the latest release.
- The previous version is stable.
- A quick fix cannot be safely deployed.

## 6. Check for a Kill-Switch

If the affected functionality can be disabled remotely:

- Enable the kill-switch.
- Confirm whether the crash rate decreases.

---

# 15–30 Minutes: Investigate Impact

## 7. Determine the Affected User Flow

Identify:

- The screen or feature where the crash occurs
- User actions before the crash
- Platform and OS versions affected
- Release version

## 8. Check Backend and Transaction State

For payment or refund-related incidents:

- Verify whether the request reached the backend.
- Check the request ID.
- Verify the transaction status.
- Check ledger records.
- Confirm whether the operation completed.
- Verify idempotency behavior.

Do not assume that an application crash means the backend operation failed.

---

# 30–45 Minutes: Communicate

## 9. Provide an Initial Stakeholder Update

Provide an update containing:

- What is known
- Who is affected
- What action has been taken
- What is currently being investigated

Example:

> We have identified an elevated crash rate affecting a subset of iOS users on the latest release. The rollout has been stopped while we investigate. The crash appears to be isolated to the latest version and a specific user flow. We are also verifying whether any affected refund transactions completed successfully. We will provide another update as the investigation progresses.

Do not speculate about the root cause.

---

# 45–60 Minutes: Stabilize and Document

## 10. Confirm Recovery

After mitigation:

- Monitor the crash rate.
- Confirm that new users are not receiving the affected version.
- Confirm rollback or kill-switch effectiveness.
- Continue monitoring for additional issues.

## 11. Record the Incident Timeline

Document:

- Alert time
- Investigation actions
- Evidence collected
- Decisions made
- Mitigation actions
- Stakeholder communication

---

# Decision Principles

## Hold the Rollout

Use when the issue may be caused by the release and further investigation is required.

## Roll Back

Use when there is strong evidence that the new release is causing significant production impact and the previous version is stable.

## Continue the Rollout

Do not continue the rollout when a significant unexplained crash increase is actively affecting users.

---

# Refund-Specific Safety Check

If a user reports:

> "The app crashed after I confirmed my refund."

Check the transaction state before asking the user to retry.

Verify:

1. Request ID
2. Backend processing status
3. Ledger status
4. Refund completion status
5. Idempotency status

This helps prevent duplicate refund processing.