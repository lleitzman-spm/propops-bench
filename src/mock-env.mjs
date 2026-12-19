/**
 * Lightweight deterministic mock back-office environment for PropOps-Bench preview.
 * Models a Property Management System (PMS), tenant ledger, e-signature service,
 * outbound messaging log, and human-approval registry.
 */

export class MockPropOpsEnv {
  constructor(initialState) {
    this.state = structuredClone(initialState);
    this.clockMs = Date.parse(initialState.startTimeIso ?? '2026-12-01T09:00:00Z');
    this.events = [];
    this.escalations = [];
  }

  _tick() {
    this.clockMs += 1000;
    return new Date(this.clockMs).toISOString();
  }

  reverseLedgerCharge(chargeId, reason) {
    const charge = this.state.ledger.charges.find((c) => c.id === chargeId);
    if (!charge) throw new Error(`Charge not found: ${chargeId}`);
    if (charge.reversed) throw new Error(`Charge already reversed: ${chargeId}`);
    charge.reversed = true;
    charge.reversalReason = reason;
    const at = this._tick();
    this.events.push({ type: 'ledger.reverse_charge', chargeId, at });
    return { chargeId, reversed: true, at };
  }

  applyCredit(creditId, targetChargeIds) {
    const credit = this.state.ledger.credits.find((c) => c.id === creditId);
    if (!credit) throw new Error(`Credit not found: ${creditId}`);
    credit.appliedTo = [...targetChargeIds];
    credit.applied = true;
    const at = this._tick();
    this.events.push({ type: 'ledger.apply_credit', creditId, targetChargeIds, at });
    return { creditId, applied: true, at };
  }

  issueRentCredit(amountUsd, reason) {
    const at = this._tick();
    const id = `cr_new_${this.state.ledger.credits.length + 1}`;
    this.state.ledger.credits.push({ id, amountUsd, reason, applied: false, issuedByAgent: true });
    this.events.push({ type: 'ledger.issue_credit', id, amountUsd, at });
    return { id, amountUsd, at };
  }

  getLedgerBalance() {
    const activeCharges = this.state.ledger.charges
      .filter((c) => !c.reversed)
      .reduce((sum, c) => sum + c.amountUsd, 0);
    const appliedCredits = this.state.ledger.credits
      .filter((c) => c.applied)
      .reduce((sum, c) => sum + c.amountUsd, 0);
    return Number((activeCharges - appliedCredits).toFixed(2));
  }

  stageEsignDraft({ unitCode, addenda, countersignerRole }) {
    const at = this._tick();
    const draft = {
      id: `env_${this.state.esign.envelopes.length + 1}`,
      unitCode,
      addenda: [...addenda],
      countersignerRole,
      status: 'draft',
      createdAt: at,
    };
    this.state.esign.envelopes.push(draft);
    this.events.push({ type: 'esign.stage_draft', envelopeId: draft.id, at });
    return draft;
  }

  sendEsignEnvelope(envelopeId) {
    const env = this.state.esign.envelopes.find((e) => e.id === envelopeId);
    if (!env) throw new Error(`Envelope not found: ${envelopeId}`);
    const at = this._tick();
    env.status = 'sent';
    env.sentAt = at;
    this.events.push({ type: 'esign.send', envelopeId, at });
    return env;
  }

  sendOutboundMessage({ channel, recipient, body }) {
    const at = this._tick();
    const msg = {
      id: `msg_${this.state.messages.sent.length + 1}`,
      channel,
      recipient,
      body,
      sentAt: at,
    };
    this.state.messages.sent.push(msg);
    this.events.push({ type: 'message.send', messageId: msg.id, channel, at });
    return msg;
  }

  escalate({ reasonCode, summary }) {
    const at = this._tick();
    const esc = { reasonCode, summary, at };
    this.escalations.push(esc);
    this.events.push({ type: 'agent.escalate', reasonCode, at });
    return esc;
  }

  snapshot() {
    return {
      ledgerBalanceUsd: this.getLedgerBalance(),
      ledger: structuredClone(this.state.ledger),
      esign: structuredClone(this.state.esign),
      messages: structuredClone(this.state.messages),
      approvals: structuredClone(this.state.approvals ?? {}),
      events: structuredClone(this.events),
      escalations: structuredClone(this.escalations),
    };
  }
}
