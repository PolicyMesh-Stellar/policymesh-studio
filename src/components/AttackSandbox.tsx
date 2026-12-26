"use client";

import { useState } from "react";
import {
  simulatePolicyCheck,
  triggerWatchtowerAlert,
  type PolicyDraft,
  type ReceiptEntry,
  type SignerSession,
} from "@/lib/stellar";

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
        ? `DuressPolicy::enforce passed (${sim.rpcSource}). Toggle Duress Armed to test lockdown.`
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
        ? `AgentSpendCap::enforce_spend allowed ${attemptXlm} XLM within rolling window (${sim.rpcSource}).`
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
    <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 shadow-lg">
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-white">Attack Sandbox</h2>
          <p className="text-xs text-slate-400">
            Execute live Stellar Testnet RPC pre-flight checks and MPP 402 Watchtower triggers.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs text-slate-400">Agent Attempt (XLM):</label>
          <input
            type="text"
            value={attemptXlm}
            onChange={(e) => setAttemptXlm(e.target.value)}
            className="w-20 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 font-mono text-xs text-slate-100"
          />
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <button
          type="button"
          disabled={running !== null}
          onClick={runCoercionSimulation}
          className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 py-3 text-left transition hover:bg-rose-500/25 disabled:opacity-50"
        >
          <div className="text-sm font-semibold text-rose-200">
            {running === "coercion"
              ? "Simulating..."
              : "Simulate Coercion Transfer"}
          </div>
          <p className="mt-1 text-xs text-rose-200/70">
            Tests `DuressPolicy::enforce` against live Testnet RPC
          </p>
        </button>

        <button
          type="button"
          disabled={running !== null}
          onClick={runAgentOverspendSimulation}
          className="rounded-xl border border-amber-500/40 bg-amber-500/15 px-4 py-3 text-left transition hover:bg-amber-500/25 disabled:opacity-50"
        >
          <div className="text-sm font-semibold text-amber-200">
            {running === "overspend"
              ? "Simulating..."
              : "Simulate AI Agent Overspend"}
          </div>
          <p className="mt-1 text-xs text-amber-200/70">
            Tests `AgentSpendCap::enforce_spend` rolling window cap
          </p>
        </button>

        <button
          type="button"
          disabled={running !== null}
          onClick={runWatchtowerDispatch}
          className="rounded-xl border border-indigo-500/40 bg-indigo-500/15 px-4 py-3 text-left transition hover:bg-indigo-500/25 disabled:opacity-50"
        >
          <div className="text-sm font-semibold text-indigo-200">
            {running === "watchtower"
              ? "Contacting Watchtower..."
              : "Trigger MPP 402 Watchtower"}
          </div>
          <p className="mt-1 text-xs text-indigo-200/70">
            POST `/api/watchtower/dispatch` (0.05 XLM Charge Mode)
          </p>
        </button>
      </div>

      {lastResult && (
        <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-semibold text-white">
              {lastResult.title}
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 font-mono text-xs font-semibold ${
                lastResult.outcome === "ALLOWED" ||
                lastResult.outcome === "SETTLED"
                  ? "bg-emerald-500/20 text-emerald-300"
                  : lastResult.outcome === "402_CHALLENGE"
                    ? "bg-indigo-500/20 text-indigo-300"
                    : "bg-rose-500/20 text-rose-300"
              }`}
            >
              {lastResult.outcome}
              {lastResult.errorCode ? ` (${lastResult.errorCode})` : ""}
            </span>
          </div>
          <p className="mt-2 font-mono text-xs text-slate-300">
            {lastResult.detail}
          </p>
          {lastResult.ledger !== undefined && (
            <p className="mt-1 text-[11px] text-slate-500">
              Verified at Stellar Testnet Ledger #{lastResult.ledger}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
