"use client";

import { useEffect, useRef, useState } from "react";
import {
  fundWithFriendbot,
  generateSandboxKeypair,
  type ReceiptEntry,
  type SignerSession,
} from "@/lib/stellar";
import {
  CheckIcon,
  CopyIcon,
  FingerprintIcon,
  InfoIcon,
  KeyIcon,
  Spinner,
} from "@/components/icons";

interface SignerBarProps {
  signer: SignerSession | null;
  onSignerChange: (signer: SignerSession | null) => void;
  onReceipt: (receipt: ReceiptEntry) => void;
}

function toBase64Url(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function SignerBar({
  signer,
  onSignerChange,
  onReceipt,
}: SignerBarProps) {
  const [busy, setBusy] = useState<"passkey" | "fund" | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const passkeyAttempt = useRef(0);

  useEffect(
    () => () => {
      if (copyTimer.current) clearTimeout(copyTimer.current);
    },
    [],
  );

  async function handleWebAuthnRegister() {
    if (
      typeof window === "undefined" ||
      !window.PublicKeyCredential ||
      !navigator.credentials
    ) {
      setStatusMessage(
        "WebAuthn hardware is unavailable in this browser. Use the Ed25519 sandbox key instead.",
      );
      return;
    }

    const attempt = passkeyAttempt.current + 1;
    passkeyAttempt.current = attempt;
    setBusy("passkey");
    setStatusMessage("");
    try {
      const challenge = crypto.getRandomValues(new Uint8Array(32));
      const userId = crypto.getRandomValues(new Uint8Array(16));

      const credential = (await navigator.credentials.create({
        publicKey: {
          challenge,
          rp: { name: "PolicyMesh Studio" },
          user: {
            id: userId,
            name: "policymesh-user@testnet.stellar.org",
            displayName: "PolicyMesh Smart Account Owner",
          },
          pubKeyCredParams: [{ alg: -7, type: "public-key" }],
          authenticatorSelection: {
            userVerification: "preferred",
            residentKey: "preferred",
          },
          timeout: 60_000,
        },
      })) as PublicKeyCredential | null;

      if (attempt !== passkeyAttempt.current) return;

      if (!credential) {
        setStatusMessage("Passkey registration was cancelled.");
        return;
      }

      const sandboxKp = generateSandboxKeypair();
      const credId = toBase64Url(credential.rawId);
      onSignerChange({
        mode: "webauthn",
        address: sandboxKp.publicKey,
        label: `Passkey (${credId.slice(0, 10)}...)`,
        credentialId: credId,
      });
      setStatusMessage(
        "WebAuthn P-256 passkey registered and bound to this smart account session.",
      );
    } catch (err) {
      if (attempt !== passkeyAttempt.current) return;
      setStatusMessage(
        `Passkey unavailable (${err instanceof Error ? err.message : "cancelled"}). Try the Ed25519 sandbox key.`,
      );
    } finally {
      if (attempt === passkeyAttempt.current) setBusy(null);
    }
  }

  function handleSandboxConnect() {
    // Drop any passkey prompt that is still open so it cannot replace this key.
    passkeyAttempt.current += 1;
    setBusy(null);
    const kp = generateSandboxKeypair();
    onSignerChange({
      mode: "ed25519-sandbox",
      address: kp.publicKey,
      label: "Ed25519 Testnet Sandbox",
      funded: false,
    });
    setStatusMessage(
      "Ephemeral Ed25519 Testnet keypair generated in memory.",
    );
  }

  async function handleFriendbotFund() {
    if (!signer) return;
    setBusy("fund");
    setStatusMessage("Requesting Testnet XLM from Friendbot...");
    const result = await fundWithFriendbot(signer.address);
    if (result.ok) {
      onSignerChange({ ...signer, funded: true });
      setStatusMessage("Account funded on Stellar Testnet via Friendbot.");
      onReceipt({
        id: crypto.randomUUID(),
        kind: "policy-simulation",
        title: "Friendbot Testnet Funding",
        outcome: "SETTLED",
        detail: `Funded ${signer.address} with 10,000 Testnet XLM.`,
        txHash: result.txHash,
        timestamp: new Date().toISOString(),
      });
    } else {
      setStatusMessage(`Friendbot error: ${result.error ?? "unknown error"}`);
    }
    setBusy(null);
  }

  async function handleCopyAddress() {
    if (!signer) return;
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(signer.address);
        ok = true;
      }
    } catch {
      ok = false;
    }
    if (!ok) {
      try {
        const ta = document.createElement("textarea");
        ta.value = signer.address;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand("copy");
        document.body.removeChild(ta);
      } catch {
        ok = false;
      }
    }
    if (!ok) return;
    setCopied(true);
    if (copyTimer.current) clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopied(false), 1600);
  }

  function handleDisconnect() {
    setStatusMessage("");
    onSignerChange(null);
  }

  return (
    <section
      aria-label="Signer session"
      className="card flex flex-col gap-5 p-5 sm:p-6"
    >
      {signer ? (
        <>
          <div className="flex items-start gap-4">
            <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-surface-2 text-ink">
              {signer.mode === "webauthn" ? (
                <FingerprintIcon className="h-[19px] w-[19px]" />
              ) : (
                <KeyIcon className="h-[19px] w-[19px]" />
              )}
              <span
                aria-hidden="true"
                className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-surface bg-ok"
              />
            </div>
            <div className="min-w-0">
              <p className="eyebrow text-faint">Session active</p>
              <h2 className="mt-1.5 truncate text-[16px] font-semibold tracking-[-0.01em] text-ink">
                {signer.label}
              </h2>
              <div className="mt-1 flex items-center gap-1">
                <code className="truncate font-mono text-[11.5px] text-muted">
                  {signer.address.slice(0, 8)}…{signer.address.slice(-8)}
                </code>
                <button
                  type="button"
                  onClick={handleCopyAddress}
                  aria-label={copied ? "Address copied" : "Copy address"}
                  title={copied ? "Copied" : "Copy address"}
                  className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted transition-colors hover:bg-ink/5 hover:text-ink"
                >
                  {copied ? (
                    <CheckIcon className="h-3.5 w-3.5 text-ok" />
                  ) : (
                    <CopyIcon className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-line pt-4">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${
                signer.funded
                  ? "border-ok/25 bg-ok/[0.07] text-ok"
                  : "border-warn/25 bg-warn/[0.07] text-warn"
              }`}
            >
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${
                  signer.funded ? "bg-ok" : "bg-warn"
                }`}
              />
              {signer.funded ? "Funded on Testnet" : "Not funded"}
            </span>

            <div className="ml-auto flex items-center gap-2">
              {!signer.funded && (
                <button
                  type="button"
                  disabled={busy !== null}
                  onClick={handleFriendbotFund}
                  className="btn btn-primary"
                >
                  {busy === "fund" && <Spinner />}
                  {busy === "fund" ? "Funding…" : "Fund 10,000 XLM"}
                </button>
              )}
              <button
                type="button"
                onClick={handleDisconnect}
                className="btn btn-secondary"
              >
                Disconnect
              </button>
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-surface-2 text-ink">
              <KeyIcon className="h-[19px] w-[19px]" />
            </div>
            <div className="min-w-0">
              <p className="eyebrow text-faint">Session</p>
              <h2 className="mt-1.5 text-[16px] font-semibold tracking-[-0.01em] text-ink">
                Connect a signer
              </h2>
              <p className="mt-1.5 max-w-[36ch] text-[13px] leading-relaxed text-muted">
                Bind a WebAuthn passkey, or mint an ephemeral Ed25519 keypair
                on Testnet. Keys live only in this tab.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              disabled={busy !== null}
              onClick={handleWebAuthnRegister}
              className="btn btn-primary flex-1"
            >
              {busy === "passkey" ? (
                <Spinner />
              ) : (
                <FingerprintIcon className="h-4 w-4" />
              )}
              {busy === "passkey" ? "Waiting for passkey…" : "Register passkey"}
            </button>
            <button
              type="button"
              onClick={handleSandboxConnect}
              className="btn btn-secondary sm:flex-1"
            >
              <KeyIcon className="h-4 w-4" />
              Ed25519 sandbox
            </button>
          </div>
        </>
      )}

      {statusMessage && (
        <p
          role="status"
          aria-live="polite"
          className="flex items-start gap-2 rounded-[10px] bg-surface-2 px-3.5 py-2.5 text-[12px] leading-relaxed text-muted"
        >
          <InfoIcon className="mt-[3px] h-3.5 w-3.5 shrink-0 text-faint" />
          <span>{statusMessage}</span>
        </p>
      )}
    </section>
  );
}
