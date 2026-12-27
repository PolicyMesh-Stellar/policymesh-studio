"use client";

import type { CSSProperties } from "react";
import { xlmToStroops, type PolicyDraft } from "@/lib/stellar";
import { CheckIcon, GaugeIcon, ShieldIcon } from "@/components/icons";

interface PolicyComposerProps {
  policy: PolicyDraft;
  onChange: (next: PolicyDraft) => void;
}

function formatStroops(stroops: bigint): string {
  const whole = stroops / 10_000_000n;
  const frac = (stroops % 10_000_000n)
    .toString()
    .padStart(7, "0")
    .replace(/0+$/, "");
  const wholeText = whole.toLocaleString("en-US");
  return frac ? `${wholeText}.${frac}` : wholeText;
}

function toPct(value: number, min: number, max: number): string {
  const pct = ((value - min) / (max - min)) * 100;
  return `${Math.min(100, Math.max(0, pct))}%`;
}

export function PolicyComposer({ policy, onChange }: PolicyComposerProps) {
  const maxStroops = xlmToStroops(policy.spendCap.maxXlmPerWindow);
  const spentStroops = xlmToStroops(policy.spendCap.spentXlmInWindow);
  const approxRecoveryHours = (
    (policy.duress.recoveryDelayLedgers * 5) /
    3600
  ).toFixed(1);
  const approxWindowMins = (
    (policy.spendCap.windowLedgers * 5) /
    60
  ).toFixed(1);

  const guardianValid = /^[GC][A-Z2-7]{55}$/.test(
    policy.duress.guardianAddress.trim(),
  );
  const usedPct =
    maxStroops > 0n
      ? Math.min(100, Number((spentStroops * 100n) / maxStroops))
      : 100;
  const overCap = maxStroops === 0n || spentStroops >= maxStroops;
  const remainingStroops =
    maxStroops > spentStroops ? maxStroops - spentStroops : 0n;

  return (
    <section aria-labelledby="composer-heading" className="card overflow-hidden">
      <header className="border-b border-line px-5 pb-6 pt-6 sm:px-7 sm:pb-7 sm:pt-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow text-faint">01 — Compose</p>
            <h2
              id="composer-heading"
              className="mt-2 font-display text-[2rem] leading-none tracking-[-0.01em] text-ink sm:text-[2.25rem]"
            >
              Policy composer
            </h2>
          </div>
          <div className="hidden shrink-0 pt-1 text-right sm:block">
            <p className="eyebrow text-faint">Live draft</p>
            <p className="mt-2 font-mono text-[11.5px] tabular-nums text-muted">
              {policy.duress.locked ? "Armed" : "Disarmed"} ·{" "}
              {policy.spendCap.maxXlmPerWindow.trim() || "0"} XLM cap
            </p>
          </div>
        </div>
        <p className="mt-3 max-w-[48ch] text-[13.5px] leading-relaxed text-muted">
          Configure on-chain Soroban guardrails. Changes apply to the next
          simulation run.
        </p>
      </header>

      <div className="divide-y divide-line">
        {/* DuressPolicy */}
        <div className="px-5 py-6 sm:px-7 sm:py-7">
          <div className="flex items-start gap-3.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-danger/20 bg-danger/[0.07] text-danger">
              <ShieldIcon className="h-[18px] w-[18px]" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 flex-wrap items-center gap-2 pt-1">
                  <h3 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
                    Duress policy
                  </h3>
                  <code className="rounded-[5px] bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] text-muted">
                    DuressPolicy
                  </code>
                </div>

                <div className="flex shrink-0 items-center gap-2.5">
                  <div className="text-right">
                    <p
                      className={`text-[12px] font-medium ${
                        policy.duress.locked ? "text-danger" : "text-muted"
                      }`}
                    >
                      {policy.duress.locked ? "Armed" : "Disarmed"}
                    </p>
                    <p className="mt-0.5 hidden text-[10.5px] text-faint sm:block">
                      {policy.duress.locked
                        ? "Transfers locked"
                        : "Transfers allowed"}
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={policy.duress.locked}
                    aria-label="Arm duress policy"
                    onClick={() =>
                      onChange({
                        ...policy,
                        duress: {
                          ...policy.duress,
                          locked: !policy.duress.locked,
                        },
                      })
                    }
                    className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border p-[3px] transition-colors duration-200 ${
                      policy.duress.locked
                        ? "border-danger bg-danger"
                        : "border-line-strong bg-surface-2"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`block h-[20px] w-[20px] rounded-full bg-white shadow-[0_1px_2px_rgba(25,24,21,0.28)] transition-transform duration-200 ${
                        policy.duress.locked
                          ? "translate-x-[20px]"
                          : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
              </div>
              <p className="mt-1.5 max-w-[46ch] text-[13px] leading-relaxed text-muted">
                Locks the account during coercion. Only the guardian can
                start recovery after the delay.
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-5">
            <div>
              <div className="flex items-baseline justify-between gap-3">
                <label
                  htmlFor="guardian-address"
                  className="text-[12.5px] font-medium text-ink"
                >
                  Guardian address
                </label>
                {guardianValid && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-ok">
                    <CheckIcon className="h-3 w-3" />
                    Valid address
                  </span>
                )}
              </div>
              <input
                id="guardian-address"
                type="text"
                value={policy.duress.guardianAddress}
                onChange={(e) =>
                  onChange({
                    ...policy,
                    duress: {
                      ...policy.duress,
                      guardianAddress: e.target.value,
                    },
                  })
                }
                spellCheck={false}
                autoComplete="off"
                placeholder="G… or C…"
                className="field mt-2 font-mono"
              />
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-faint">
                Stellar account (G…) or contract (C…). Used by the guardian to
                start recovery.
              </p>
            </div>

            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <label
                  htmlFor="recovery-delay"
                  className="text-[12.5px] font-medium text-ink"
                >
                  Recovery delay
                </label>
                <output
                  htmlFor="recovery-delay"
                  className="font-mono text-[11.5px] tabular-nums text-ink-2"
                >
                  {policy.duress.recoveryDelayLedgers.toLocaleString("en-US")}{" "}
                  ledgers
                  <span className="text-muted">
                    {" "}
                    · ≈ {approxRecoveryHours} h
                  </span>
                </output>
              </div>
              <input
                id="recovery-delay"
                type="range"
                min={100}
                max={17280}
                step={100}
                value={policy.duress.recoveryDelayLedgers}
                onChange={(e) =>
                  onChange({
                    ...policy,
                    duress: {
                      ...policy.duress,
                      recoveryDelayLedgers: Number(e.target.value),
                    },
                  })
                }
                aria-valuetext={`${policy.duress.recoveryDelayLedgers} ledgers, about ${approxRecoveryHours} hours`}
                className="range mt-2"
                style={
                  {
                    "--range-color": "var(--pm-danger)",
                    "--range-pct": toPct(
                      policy.duress.recoveryDelayLedgers,
                      100,
                      17280,
                    ),
                  } as CSSProperties
                }
              />
              <div className="mt-0.5 flex items-center justify-between font-mono text-[10px] text-faint">
                <span>100 · ~8 min</span>
                <span>17,280 · ~24 h</span>
              </div>
            </div>
          </div>
        </div>

        {/* AgentSpendCap */}
        <div className="px-5 py-6 sm:px-7 sm:py-7">
          <div className="flex items-start gap-3.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-warn/25 bg-warn/[0.07] text-warn">
              <GaugeIcon className="h-[18px] w-[18px]" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 flex-wrap items-center gap-2 pt-1">
                  <h3 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
                    Agent spend cap
                  </h3>
                  <code className="rounded-[5px] bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] text-muted">
                    AgentSpendCap
                  </code>
                </div>

                <div className="shrink-0 text-right">
                  <p className="font-mono text-[12.5px] tabular-nums text-ink">
                    {policy.spendCap.maxXlmPerWindow.trim() || "0"}{" "}
                    <span className="text-muted">XLM</span>
                  </p>
                  <p className="mt-0.5 hidden text-[10.5px] text-faint sm:block">
                    per {approxWindowMins} min window
                  </p>
                </div>
              </div>
              <p className="mt-1.5 max-w-[46ch] text-[13px] leading-relaxed text-muted">
                Limits how much an AI agent can move inside a rolling ledger
                window.
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-5">
            <div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="max-xlm"
                    className="block text-[12.5px] font-medium text-ink"
                  >
                    Max XLM / window
                  </label>
                  <div className="relative mt-2">
                    <input
                      id="max-xlm"
                      type="text"
                      inputMode="decimal"
                      value={policy.spendCap.maxXlmPerWindow}
                      onChange={(e) =>
                        onChange({
                          ...policy,
                          spendCap: {
                            ...policy.spendCap,
                            maxXlmPerWindow: e.target.value,
                          },
                        })
                      }
                      className="field pr-11 font-mono tabular-nums"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[10.5px] text-faint"
                    >
                      XLM
                    </span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="spent-xlm"
                    className="block text-[12.5px] font-medium text-ink"
                  >
                    Already spent
                  </label>
                  <div className="relative mt-2">
                    <input
                      id="spent-xlm"
                      type="text"
                      inputMode="decimal"
                      value={policy.spendCap.spentXlmInWindow}
                      onChange={(e) =>
                        onChange({
                          ...policy,
                          spendCap: {
                            ...policy.spendCap,
                            spentXlmInWindow: e.target.value,
                          },
                        })
                      }
                      className="field pr-11 font-mono tabular-nums"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[10.5px] text-faint"
                    >
                      XLM
                    </span>
                  </div>
                </div>
              </div>
              <p className="mt-2 font-mono text-[10.5px] tabular-nums leading-relaxed text-faint">
                {maxStroops.toLocaleString("en-US")} stroops max ·{" "}
                {spentStroops.toLocaleString("en-US")} spent
              </p>
            </div>

            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <label
                  htmlFor="window-ledgers"
                  className="text-[12.5px] font-medium text-ink"
                >
                  Rolling window
                </label>
                <output
                  htmlFor="window-ledgers"
                  className="font-mono text-[11.5px] tabular-nums text-ink-2"
                >
                  {policy.spendCap.windowLedgers} ledgers
                  <span className="text-muted">
                    {" "}
                    · ≈ {approxWindowMins} min
                  </span>
                </output>
              </div>
              <input
                id="window-ledgers"
                type="range"
                min={20}
                max={720}
                step={20}
                value={policy.spendCap.windowLedgers}
                onChange={(e) =>
                  onChange({
                    ...policy,
                    spendCap: {
                      ...policy.spendCap,
                      windowLedgers: Number(e.target.value),
                    },
                  })
                }
                aria-valuetext={`${policy.spendCap.windowLedgers} ledgers, about ${approxWindowMins} minutes`}
                className="range mt-2"
                style={
                  {
                    "--range-color": "var(--pm-warn)",
                    "--range-pct": toPct(
                      policy.spendCap.windowLedgers,
                      20,
                      720,
                    ),
                  } as CSSProperties
                }
              />
              <div className="mt-0.5 flex items-center justify-between font-mono text-[10px] text-faint">
                <span>20 · ~1.7 min</span>
                <span>720 · ~60 min</span>
              </div>
            </div>

            <div className="rounded-xl border border-line bg-surface-2 p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <p className="text-[12px] font-medium text-ink">
                  Window usage
                </p>
                <p className="font-mono text-[11px] tabular-nums text-muted">
                  {formatStroops(spentStroops)} / {formatStroops(maxStroops)}{" "}
                  XLM
                </p>
              </div>
              <div
                role="progressbar"
                aria-label="Spend window usage"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={usedPct}
                className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-line"
              >
                <div
                  className="h-full rounded-full transition-[width] duration-300"
                  style={{
                    width: `${usedPct}%`,
                    backgroundColor: overCap
                      ? "var(--pm-danger)"
                      : "var(--pm-warn)",
                  }}
                />
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-muted">
                {overCap
                  ? "Cap reached. The next agent transfer will be rejected."
                  : `${formatStroops(remainingStroops)} XLM of headroom left in this window.`}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
