"use client";

import { useState } from "react";
import {
  simulatePolicyCheck,
  triggerWatchtowerAlert,
  type PolicyDraft,
  type ReceiptEntry,
  type SignerSession,
} from "@/lib/stellar";
import {
  GaugeIcon,
  InfoIcon,
  SendIcon,
  ShieldIcon,
  Spinner,
} from "@/components/icons";
import { OutcomeBadge, StatusGlyph } from "@/components/ui";

interface AttackSandboxProps {
  signer: SignerSession | null;
  policy: PolicyDraft;
  onReceipt: (receipt: ReceiptEntry) => void;
}

export function AttackSandbox({
  signer,
  policy,
  onReceipt,
}: AttackSandboxProps) {
  const [attemptXlm, setAttemptXlm] = useState("25");
  const [running, setRunning] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<{
    title: string;
    outcome: string;
    errorCode?: string;
    detail: string;
    ledger?: number;
  } | null>(null);

  const activeAccount =
    signer?.address ??
    "GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF";

  async function runCoercionSimulation() {
    setRunning("coercion");
    try {
      const sim = await simulatePolicyCheck({
        kind: "duress",
        smartAccount: activeAccount,
        policy,
      });

      const outcome = sim.allowed ? "ALLOWED" : "REJECTED";
      const detail = sim.allowed
        ? `DuressPolicy::enforce passed (${sim.rpcSource}). Arm the duress policy to test lockdown.`
        : `Blocked by Soroban HostError: ${sim.errorCode} (${sim.rawError ?? "locked"}).`;

      setLastResult({
        title: "Simulate Coercion Transfer",
        outcome,
        errorCode: sim.errorCode,
        detail,
        ledger: sim.latestLedger,
      });

      onReceipt({
        id: crypto.randomUUID(),
        kind: "policy-simulation",
        title: "Coercion Transfer Simulation",
        outcome,
        errorCode: sim.errorCode,
        detail,
        ledger: sim.latestLedger,
        timestamp: new Date().toISOString(),
      });
    } finally {
      setRunning(null);
    }
  }

  async function runAgentOverspendSimulation() {
    setRunning("overspend");
    try {
      const sim = await simulatePolicyCheck({
        kind: "spend-cap",
        smartAccount: activeAccount,
        policy,
        attemptXlm,
      });

      const outcome = sim.allowed ? "ALLOWED" : "REJECTED";
      const detail = sim.allowed
        ? `AgentSpendCap::enforce_spend allowed ${attemptXlm} XLM within the rolling window (${sim.rpcSource}).`
        : `Blocked by Soroban HostError: ${sim.errorCode} (${sim.rawError ?? "limit exceeded"}).`;

      setLastResult({
        title: `Simulate AI Agent Spend (${attemptXlm} XLM)`,
        outcome,
        errorCode: sim.errorCode,
        detail,
        ledger: sim.latestLedger,
      });

      onReceipt({
        id: crypto.randomUUID(),
        kind: "policy-simulation",
        title: `AI Agent Spend Simulation (${attemptXlm} XLM)`,
        outcome,
        errorCode: sim.errorCode,
        detail,
        ledger: sim.latestLedger,
        timestamp: new Date().toISOString(),
      });
    } finally {
      setRunning(null);
    }
  }

  async function runWatchtowerDispatch() {
    setRunning("watchtower");
    try {
      const res = await triggerWatchtowerAlert({
        smartAccount: activeAccount,
        policyAction: "trigger_duress",
        reason: "studio-coercion-simulation",
      });

      const outcome =
        res.status === 200
          ? "SETTLED"
          : res.status === 402
            ? "402_CHALLENGE"
            : "REJECTED";

      setLastResult({
        title: "MPP 402 Watchtower Dispatch (0.05 XLM)",
        outcome,
        errorCode: res.status === 402 ? "HTTP 402 Payment Required" : undefined,
        detail: res.detail,
      });

      onReceipt({
        id: crypto.randomUUID(),
        kind: "mpp-watchtower",
        title: "MPP 402 Watchtower Dispatch",
        outcome,
        errorCode: res.status === 402 ? "HTTP 402" : undefined,
        detail: res.detail,
        txHash: res.txHash,
        timestamp: new Date().toISOString(),
      });
    } finally {
      setRunning(null);
    }
  }

  return (
    <section
      aria-labelledby="sandbox-heading"
      className="@container console-panel overflow-hidden rounded-[18px] border border-console-line text-console-text shadow-panel"
    >
      <header className="border-b border-console-line px-5 pb-6 pt-6 sm:px-7">
        <div className="flex items-center justify-between gap-3">
          <p className="eyebrow text-console-muted">02 — Simulate</p>
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-console-muted">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#6ee7a8] opacity-40 motion-reduce:hidden" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#6ee7a8]" />
            </span>
            Stellar Testnet RPC
          </span>
        </div>
        <h2
          id="sandbox-heading"
          className="mt-2 font-display text-[2rem] leading-none tracking-[-0.01em] text-console-text sm:text-[2.25rem]"
        >
          Attack sandbox
        </h2>
        <p className="mt-3 max-w-[46ch] text-[13.5px] leading-relaxed text-console-muted">
          Run live pre-flight checks against Testnet RPC, then dispatch the MPP
          402 watchtower.
        </p>
        {!signer && (
          <p className="mt-4 flex items-start gap-2 rounded-[10px] border border-white/10 bg-white/[0.04] px-3 py-2.5 text-[11.5px] leading-relaxed text-console-muted">
            <InfoIcon className="mt-[2px] h-3.5 w-3.5 shrink-0" />
            No signer connected. Simulations use the placeholder account
            GAAAA…WHF.
          </p>
        )}
      </header>

      <div className="divide-y divide-console-line">
        {/* Coercion */}
        <div className="flex flex-col gap-4 px-5 py-5 @lg:flex-row @lg:items-center @lg:justify-between sm:px-7">
          <div className="flex items-start gap-3.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[#f08a7a]/25 bg-[#f08a7a]/10 text-[#f4a294]">
              <ShieldIcon className="h-[18px] w-[18px]" />
            </span>
            <div>
              <h3 className="text-[14px] font-medium text-console-text">
                Coercion transfer
              </h3>
              <p className="mt-0.5 text-[12.5px] leading-relaxed text-console-muted">
                Calls{" "}
                <code className="font-mono text-[11.5px] text-console-text/85">
                  DuressPolicy::enforce
                </code>{" "}
                with the live draft.
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={running !== null}
            onClick={runCoercionSimulation}
            aria-label="Run coercion transfer simulation"
            className="btn btn-console w-full @lg:w-auto"
          >
            {running === "coercion" && <Spinner />}
            {running === "coercion" ? "Simulating…" : "Run simulation"}
          </button>
        </div>

        {/* Agent overspend */}
        <div className="flex flex-col gap-4 px-5 py-5 @lg:flex-row @lg:items-center @lg:justify-between sm:px-7">
          <div className="flex items-start gap-3.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[#e8b15c]/25 bg-[#e8b15c]/10 text-[#ecc07a]">
              <GaugeIcon className="h-[18px] w-[18px]" />
            </span>
            <div>
              <h3 className="text-[14px] font-medium text-console-text">
                AI agent overspend
              </h3>
              <p className="mt-0.5 text-[12.5px] leading-relaxed text-console-muted">
                Calls{" "}
                <code className="font-mono text-[11.5px] text-console-text/85">
                  AgentSpendCap::enforce_spend
                </code>{" "}
                against the rolling window.
              </p>
            </div>
          </div>
          <div className="flex w-full items-center gap-2 @lg:w-auto">
            <label className="relative block flex-1 @lg:w-[116px] @lg:flex-none">
              <span className="sr-only">Agent attempt amount in XLM</span>
              <input
                type="text"
                inputMode="decimal"
                value={attemptXlm}
                onChange={(e) => setAttemptXlm(e.target.value)}
                className="field-dark pr-11 text-right font-mono tabular-nums"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[10px] text-console-muted"
              >
                XLM
              </span>
            </label>
            <button
              type="button"
              disabled={running !== null}
              onClick={runAgentOverspendSimulation}
              aria-label="Run AI agent overspend simulation"
              className="btn btn-console flex-1 @lg:flex-none"
            >
              {running === "overspend" && <Spinner />}
              {running === "overspend" ? "Simulating…" : "Run simulation"}
            </button>
          </div>
        </div>

        {/* Watchtower */}
        <div className="flex flex-col gap-4 px-5 py-5 @lg:flex-row @lg:items-center @lg:justify-between sm:px-7">
          <div className="flex items-start gap-3.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[#93a9ff]/25 bg-[#93a9ff]/10 text-[#a8baff]">
              <SendIcon className="h-[18px] w-[18px]" />
            </span>
            <div>
              <h3 className="text-[14px] font-medium text-console-text">
                MPP 402 watchtower
              </h3>
              <p className="mt-0.5 text-[12.5px] leading-relaxed text-console-muted">
                POST{" "}
                <code className="font-mono text-[11.5px] text-console-text/85">
                  /api/watchtower/dispatch
                </code>{" "}
                · 0.05 XLM charge
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={running !== null}
            onClick={runWatchtowerDispatch}
            aria-label="Trigger MPP 402 watchtower dispatch"
            className="btn btn-console w-full @lg:w-auto"
          >
            {running === "watchtower" && <Spinner />}
            {running === "watchtower" ? "Contacting…" : "Trigger dispatch"}
          </button>
        </div>
      </div>

      {/* Result */}
      <div className="border-t border-console-line px-5 pb-6 pt-5 sm:px-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="eyebrow text-console-muted">Pre-flight result</p>
          {lastResult && (
            <OutcomeBadge outcome={lastResult.outcome} variant="dark" />
          )}
        </div>

        {lastResult ? (
          <div className="mt-3 rounded-xl border border-white/10 bg-white/[0.04] p-4">
            <div className="flex items-start gap-3">
              <StatusGlyph
                outcome={lastResult.outcome}
                variant="dark"
                className="mt-0.5"
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <p className="text-[13px] font-medium text-console-text">
                    {lastResult.title}
                  </p>
                  {lastResult.errorCode && (
                    <code className="font-mono text-[10.5px] text-console-muted">
                      {lastResult.errorCode}
                    </code>
                  )}
                </div>
                <p className="mt-1.5 break-words font-mono text-[11.5px] leading-relaxed text-console-muted">
                  {lastResult.detail}
                </p>
                {lastResult.ledger !== undefined && (
                  <p className="mt-2.5 inline-flex items-center gap-1.5 font-mono text-[10.5px] text-console-muted/85">
                    <span
                      aria-hidden="true"
                      className="h-1 w-1 rounded-full bg-console-muted"
                    />
                    Verified at ledger #
                    {lastResult.ledger.toLocaleString("en-US")}
                  </p>
                )}
              </div>
            </div>
          </div>
        ) : (
          <p className="mt-3 rounded-xl border border-dashed border-white/10 px-4 py-5 text-center font-mono text-[11.5px] leading-relaxed text-console-muted">
            No pre-flight run yet. Pick a scenario above.
          </p>
        )}
      </div>
    </section>
  );
}
