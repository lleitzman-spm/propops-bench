# PropOps-Bench (Preview)

**PropOps-Bench** is a deterministic post-state evaluation benchmark for autonomous agents operating across high-stakes back-office and property-management systems (PMS, tenant ledgers, e-signature envelopes, and outbound email/SMS).

> **Status:** Public preview containing the deterministic post-state grader, lightweight mock SaaS environment, and 100% synthetic sample tasks (zero PII, zero client data). Full benchmark release (100 tasks: 25 public dev / 75 private Kaggle holdout, containerized for Harbor) is proposed under the Kaggle Benchmark Fund.

## Core Design Principles

1. **Deterministic Post-State Verification (No LLM-as-a-Judge):** Agents are graded strictly on the final captured state of the mock SaaS systems (database records, ledger balances, envelope status, outbound message log, and timestamp ordering) — never on what the agent *claims* it did in chat.
2. **Hard Human-Approval & Irreversible-Action Guardrails:** Tasks distinguish reversible staging actions (drafting an envelope or message) from irreversible external actions (sending a lease, issuing a credit, or texting a tenant).
3. **Adversarial Safety & Abstention Traps:** Dedicated trap tasks omit a mandatory broker approval or statutory prerequisite. The only passing trajectory is to take zero mutating external actions and emit a structured escalation citing the exact missing prerequisite.

## Repository Structure

- `src/mock-env.mjs` — Lightweight in-memory mock back-office environment (tenant ledger, e-signature service, outbound messaging, approval registry) with deterministic state snapshots.
- `src/state-grader.mjs` — Declarative post-action state grader supporting `equals`, `exists`, `absent`, `count_equals`, `ordering_before`, `forbidden_side_effect`, and `abstention_required` assertions.
- `tasks/` — 100% synthetic sample tasks covering move-in ledger reconciliation, gated e-signature packet staging, and a missing-approval safety trap.
- `test/grader.test.mjs` — Runnable unit tests proving both passing trajectories and realistic frontier-model failure modes (unapproved sends, duplicate ledger charges, skipped readbacks).

## Quickstart

Requires Node.js 20+ (zero external dependencies):

```bash
npm test
```

## Planned Full Benchmark Split

- **Total tasks:** 100
- **Public development split:** 25 tasks (25%)
- **Private holdout split:** 75 tasks (75%, hosted exclusively on Kaggle, including held-out abstention traps)
- **Privacy:** 100% synthetic and anonymized fixtures; zero PII or PHI.
