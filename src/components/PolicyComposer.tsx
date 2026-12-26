"use client";

import { xlmToStroops, type PolicyDraft } from "@/lib/stellar";

interface PolicyComposerProps {
  policy: PolicyDraft;
  onChange: (next: PolicyDraft) => void;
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

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 shadow-lg">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-white">Policy Composer</h2>
          <p className="text-xs text-slate-400">
            Configure on-chain Soroban guardrails before simulating or deploying.
          </p>
        </div>
        <span className="rounded-md bg-slate-800 px-2.5 py-1 font-mono text-[11px] text-slate-300">
          2 Active Modules
        </span>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {/* DuressPolicy Card */}
        <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-rose-300">
              DuressPolicy
            </h3>
            <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={policy.duress.locked}
                onChange={(e) =>
                  onChange({
                    ...policy,
                    duress: { ...policy.duress, locked: e.target.checked },
                  })
                }
                className="h-4 w-4 rounded border-slate-600 accent-rose-500"
              />
              {policy.duress.locked ? "LOCKED (Duress Armed)" : "Unlocked"}
            </label>
          </div>

          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                Guardian Address (Stellar G... or C...)
              </label>
              <input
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
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-xs text-slate-100 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between text-xs text-slate-400">
                <label>Recovery Delay (Ledgers)</label>
                <span className="font-mono text-slate-300">
                  {policy.duress.recoveryDelayLedgers} ledgers (~{approxRecoveryHours}h)
                </span>
              </div>
              <input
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
                className="w-full accent-rose-500"
              />
            </div>
          </div>
        </div>

        {/* AgentSpendCap Card */}
        <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-amber-300">
              AgentSpendCap
            </h3>
            <span className="font-mono text-[11px] text-slate-400">
              {maxStroops.toString()} stroops
            </span>
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  Max XLM / Window
                </label>
                <input
                  type="text"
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
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  Already Spent (XLM)
                </label>
                <input
                  type="text"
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
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <div className="mb-1 flex justify-between text-xs text-slate-400">
                <label>Rolling Window Length</label>
                <span className="font-mono text-slate-300">
                  {policy.spendCap.windowLedgers} ledgers (~{approxWindowMins}m)
                </span>
              </div>
              <input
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
                className="w-full accent-amber-500"
              />
              <p className="mt-1 font-mono text-[11px] text-slate-400">
                Used: {spentStroops.toString()} / {maxStroops.toString()} stroops
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
