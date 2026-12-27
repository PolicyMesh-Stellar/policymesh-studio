"use client";

import { useState } from "react";
import { stellarExpertTxUrl, type ReceiptEntry } from "@/lib/stellar";
import {
  ChevronDownIcon,
  ExternalIcon,
  ReceiptIcon,
} from "@/components/icons";
import { OutcomeBadge, StatusGlyph } from "@/components/ui";

interface ReceiptDrawerProps {
  receipts: ReceiptEntry[];
  onClear: () => void;
}

export function ReceiptDrawer({ receipts, onClear }: ReceiptDrawerProps) {
  const [open, setOpen] = useState(true);

  return (
    <section aria-labelledby="receipts-heading" className="card overflow-hidden">
      <div
        className={`flex items-end justify-between gap-3 px-5 pb-5 pt-6 sm:px-7 ${
          open ? "border-b border-line" : ""
        }`}
      >
        <div className="min-w-0">
          <p className="eyebrow text-faint">03 — Log</p>
          <h2
            id="receipts-heading"
            className="mt-2.5 font-display text-[1.75rem] leading-none tracking-[-0.01em] text-ink"
          >
            <button
              type="button"
              onClick={() => setOpen((prev) => !prev)}
              aria-expanded={open}
              aria-controls="receipts-body"
              className="inline-flex cursor-pointer items-center gap-2.5 rounded-lg text-left"
            >
              Receipts
              <span className="rounded-full border border-line bg-surface-2 px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums text-muted">
                {receipts.length}
              </span>
              <ChevronDownIcon
                className={`h-4 w-4 text-faint transition-transform duration-200 ${
                  open ? "" : "-rotate-90"
                }`}
              />
            </button>
          </h2>
        </div>

        {receipts.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="btn btn-ghost h-10 shrink-0 px-3 text-[12px] sm:h-9"
          >
            Clear
          </button>
        )}
      </div>

      {open && (
        <div id="receipts-body" className="px-5 py-3 sm:px-7">
          {receipts.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-line-strong/70 px-5 py-8 text-center">
              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface-2 text-muted">
                <ReceiptIcon className="h-[18px] w-[18px]" />
              </span>
              <div>
                <p className="text-[13px] font-medium text-ink">
                  No receipts yet
                </p>
                <p className="mx-auto mt-1 max-w-[32ch] text-[12px] leading-relaxed text-muted">
                  Run a simulation or dispatch the watchtower. Every
                  enforcement lands here.
                </p>
              </div>
            </div>
          ) : (
            <ul className="scroll-slim max-h-[22rem] divide-y divide-line overflow-y-auto pr-1">
              {receipts.map((entry) => (
                <li key={entry.id} className="flex gap-3 py-4 first:pt-2 last:pb-2">
                  <StatusGlyph
                    outcome={entry.outcome}
                    className="mt-0.5"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                      <p className="text-[13px] font-medium text-ink">
                        {entry.title}
                      </p>
                      <time
                        dateTime={entry.timestamp}
                        className="font-mono text-[10.5px] tabular-nums text-faint"
                      >
                        {new Date(entry.timestamp).toLocaleTimeString()}
                      </time>
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <OutcomeBadge outcome={entry.outcome} />
                      {entry.errorCode && (
                        <code className="rounded-[5px] border border-line bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] text-muted">
                          {entry.errorCode}
                        </code>
                      )}
                    </div>

                    <p className="mt-2 break-words font-mono text-[11.5px] leading-relaxed text-muted">
                      {entry.detail}
                    </p>

                    {(entry.ledger !== undefined || entry.txHash) && (
                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] text-faint">
                        {entry.ledger !== undefined && (
                          <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                            <span
                              aria-hidden="true"
                              className="h-1 w-1 rounded-full bg-faint"
                            />
                            Ledger #{entry.ledger.toLocaleString("en-US")}
                          </span>
                        )}
                        {entry.txHash && (
                          <a
                            href={stellarExpertTxUrl(entry.txHash)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded font-medium text-cobalt underline-offset-2 hover:underline"
                          >
                            Stellar Expert
                            <ExternalIcon className="h-3 w-3" />
                          </a>
                        )}
                      </div>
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
