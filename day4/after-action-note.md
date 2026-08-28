# Day 4 — Incident Drill After-Action Note

## Incident Summary

During the self-run incident drill, I investigated an increased crash rate affecting the iOS checkout flow.

The alert showed that the crash rate increased from 0.2% to 6.8% shortly after `release-4.31.0` was deployed to 25% of users.

Android users were not affected.

---

# Timeline and Actions Taken

## T+0:00 — Initial Alert

I received an alert showing that the crash rate for the iOS checkout flow increased from 0.2% to 6.8%.

The issue began shortly after `release-4.31.0` completed its staged rollout to 25% of users.

My first action was to investigate the production crash data and confirm:

- The affected platform
- The application version
- The current crash rate
- The affected user percentage
- Whether the issue correlated with the latest release

I also considered the staged rollout as an immediate containment mechanism.

---

## T+0:05 — Crash Signature Review

The crash tool showed:

- Crash signature: `NSInvalidArgumentException`
- Location: `RefundConfirmationViewController`
- Affected platform: iOS
- Affected OS: iOS 17.x
- Affected release: `release-4.31.0`
- Previous release: `release-4.30.2` was not affected

Based on this evidence, I determined that there was a strong correlation between the crash and `release-4.31.0`.

### Decision

My decision was to stop the staged rollout and roll back the affected release.

### Reason

The crash rate had increased significantly, and the available evidence showed that the crash was isolated to the new release and affected iOS users.

Continuing the rollout would expose more users to the issue.

---

## T+0:10 — Refund Support Ticket

A support ticket reported that the application crashed immediately after the user attempted to confirm a refund.

At this point, I did not assume that the refund failed.

Instead, I would investigate:

- Whether the refund request reached the backend
- The request ID associated with the refund
- The transaction or ledger status
- Whether the refund was successfully processed
- Whether retrying could result in a duplicate refund

My immediate stakeholder communication would state that the rollout was stopped and that we were investigating both the crash and the transaction status.

I would avoid confirming a root cause before sufficient evidence was available.

---

## T+0:15 — End of Drill

The drill ended after 15 minutes.

The main evidence collected showed a strong correlation between the crash and the newly deployed iOS release.

The immediate mitigation decision was to stop further rollout and return affected users to the stable release.

---

# What I Found

I found that:

- The crash rate increased from 0.2% to 6.8%.
- The issue started after `release-4.31.0`.
- The crash affected only iOS users.
- The affected devices were running iOS 17.x.
- The top crash occurred in `RefundConfirmationViewController`.
- The previous release did not show the same crash.
- A refund-related user report created an additional risk because the backend transaction could potentially have completed before the application crashed.

---

# What I Would Automate or Pre-Build

To improve future incident response, I would consider:

## 1. Automatic Crash-Rate Alerts

Create alerts when crash rates increase beyond a defined threshold compared with the normal baseline.

## 2. Automatic Rollout Pause

Automatically pause a staged rollout when the crash rate reaches a critical threshold.

## 3. Kill-Switch

Implement a remotely controlled kill-switch for high-risk features.

## 4. Stakeholder Communication Template

Prepare an incident update template containing:

- Incident summary
- Affected users
- Mitigation status
- Current investigation status
- Next update time

## 5. Transaction Verification Tools

Provide a faster way to check transaction status using a request ID before asking a customer to retry.

---

# Runbook Evaluation

## What Worked

The runbook helped organize the response into clear steps:

1. Detect the issue.
2. Verify the crash data.
3. Assess release correlation.
4. Stop further user impact.
5. Investigate transaction state.
6. Communicate the known facts.

The release correlation and staged rollout information allowed a quick mitigation decision.

## What Could Be Improved

The runbook could include more explicit guidance for payment-related incidents, particularly when an application crashes after a transaction may already have reached the backend.

It could also include:

- Specific rollback ownership
- Expected communication intervals
- Predefined crash-rate thresholds
- Links to the transaction verification tools
- A ready-to-use stakeholder message

---

# Key Learning

The main lesson from this drill is that incident response should focus first on reducing user impact rather than immediately finding the exact root cause.

In this scenario, the strong correlation between the crash and the new release supported a quick decision to stop the rollout.

For refund-related incidents, it is also important to verify the backend transaction state before asking the user to retry because the application may crash after the backend operation has already completed.