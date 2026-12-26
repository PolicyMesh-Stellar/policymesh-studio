"use client";

import { useState } from "react";
import { stellarExpertTxUrl, type ReceiptEntry } from "@/lib/stellar";

interface ReceiptDrawerProps {
  receipts: ReceiptEntry[];
  onClear: () => void;
}

export function ReceiptDrawer({ receipts, onClear }: ReceiptDrawerProps) {
  const [open, setOpen] = useState(true);

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/80 shadow-lg">
      <div className="flex items-center justify-between px-5 py-3.5">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="flex items-center gap-2 text-left"
        >
          <span className="text-sm font-semibold text-white">
            Receipt &amp; Enforcement Drawer
          </span>
          <span className="rounded-full bg-slate-800 px-2 py-0.5 font-mono text-xs text-slate-300">
            {receipts.length}
          </span>
          <span className="text-xs text-slate-400">
            {open ? "▾ Collapse" : "▸ Expand"}
          </span>
        </button>

        {receipts.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="text-xs text-slate-400 transition hover:text-slate-200"
          >
            Clear Log
          </button>
        )}
      </div>

      {open && (
        <div className="border-t border-slate-800 px-5 py-4">
          {receipts.length === 0 ? (
            <p className="text-xs text-slate-500">
              No policy enforcement or MPP 402 payment receipts yet. Run an
              Attack Sandbox simulation above to generate receipts.
            </p>
          ) : (
            <ul className="space-y-3">
              {receipts.map((entry) => (
                <li
                  key={entry.id}
                  className="rounded-xl border border-slate-800 bg-slate-950/90 p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded px-2 py-0.5 font-mono text-[11px] font-semibold ${
                          entry.outcome === "ALLOWED" ||
                          entry.outcome === "SETTLED"
                            ? "bg-emerald-500/20 text-emerald-300"
                            : entry.outcome === "402_CHALLENGE"
                              ? "bg-indigo-500/20 text-indigo-300"
                              : "bg-rose-500/20 text-rose-300"
                        }`}
                      >
                        {entry.outcome}
                      </span>
                      <span className="text-xs font-semibold text-slate-100">
                        {entry.title}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-slate-500">
                      {new Date(entry.timestamp).toLocaleTimeString()}
                    </span>
                  </div>

                  <p className="mt-1.5 font-mono text-xs text-slate-300">
                    {entry.detail}
                  </p>

                  <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px]">
                    {entry.ledger !== undefined && (
                      <span className="text-slate-400">
                        Ledger #{entry.ledger}
                      </span>
                    )}
                    {entry.txHash && (
                      <a
                        href={stellarExpertTxUrl(entry.txHash)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-cyan-400 underline decoration-cyan-400/40 hover:text-cyan-300"
                      >
                        View on Stellar Expert ({entry.txHash.slice(0, 10)}...)
                      </a>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
