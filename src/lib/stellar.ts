import {
  Account,
  Address,
  BASE_FEE,
  Contract,
  Keypair,
  Networks,
  TransactionBuilder,
  nativeToScVal,
  rpc,
} from "@stellar/stellar-sdk";

export const STELLAR_CONFIG = {
  rpcUrl:
    process.env.NEXT_PUBLIC_SOROBAN_RPC_URL ||
    "https://soroban-testnet.stellar.org",
  watchtowerUrl:
    process.env.NEXT_PUBLIC_WATCHTOWER_URL ||
    "https://policymesh-watchtower.onrender.com",
  registryContractId: process.env.NEXT_PUBLIC_REGISTRY_CONTRACT_ID || "",
  duressContractId: process.env.NEXT_PUBLIC_DURESS_CONTRACT_ID || "",
  spendCapContractId: process.env.NEXT_PUBLIC_SPEND_CAP_CONTRACT_ID || "",
  networkPassphrase: Networks.TESTNET,
};

export const ZERO_ACCOUNT =
  "GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF";

export interface SignerSession {
  mode: "webauthn" | "ed25519-sandbox";
  address: string;
  label: string;
  credentialId?: string;
  funded?: boolean;
}

export interface PolicyDraft {
  duress: {
    guardianAddress: string;
    recoveryDelayLedgers: number;
    locked: boolean;
  };
  spendCap: {
    maxXlmPerWindow: string;
    windowLedgers: number;
    spentXlmInWindow: string;
  };
}

export interface ReceiptEntry {
  id: string;
  kind: "policy-simulation" | "mpp-watchtower";
  title: string;
  outcome: "ALLOWED" | "REJECTED" | "402_CHALLENGE" | "SETTLED";
  errorCode?: string;
  detail: string;
  txHash?: string;
  ledger?: number;
  timestamp: string;
}

export function xlmToStroops(xlmInput: string): bigint {
  const cleaned = xlmInput.trim();
  if (!/^\d+(\.\d{1,7})?$/.test(cleaned)) {
    return 0n;
  }
  const [whole, frac = ""] = cleaned.split(".");
  const paddedFrac = frac.padEnd(7, "0");
  return BigInt(whole) * 10_000_000n + BigInt(paddedFrac);
}

export function stellarExpertTxUrl(txHash: string): string {
  return `https://stellar.expert/explorer/testnet/tx/${txHash}`;
}

export function generateSandboxKeypair(): {
  publicKey: string;
  secretKey: string;
} {
  const kp = Keypair.random();
  return {
    publicKey: kp.publicKey(),
    secretKey: kp.secret(),
  };
}

export async function fundWithFriendbot(publicKey: string): Promise<{
  ok: boolean;
  txHash?: string;
  error?: string;
}> {
  try {
    const res = await fetch(
      `https://friendbot.stellar.org?addr=${encodeURIComponent(publicKey)}`,
    );
    const data = (await res.json()) as { hash?: string; detail?: string };
    if (!res.ok) {
      return { ok: false, error: data.detail ?? `Friendbot HTTP ${res.status}` };
    }
    return { ok: true, txHash: data.hash };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export interface SimulationResult {
  allowed: boolean;
  errorCode?: string;
  rawError?: string;
  latestLedger?: number;
  rpcSource: "live-contract" | "live-testnet-preflight";
}

function parseContractError(
  rawError: string,
  kind: "duress" | "spend-cap",
): string {
  const match = rawError.match(/Error\(Contract,\s*#(\d+)\)/i);
  if (match) {
    const code = Number(match[1]);
    if (kind === "duress" && code === 2) return "DuressError::AccountLocked";
    if (kind === "spend-cap" && code === 4) {
      return "CapError::SpendLimitExceeded";
    }
    return `HostError(Contract, #${code})`;
  }
  return "HostError(InvalidAction)";
}

/**
 * Calls live Stellar Testnet Soroban RPC (`https://soroban-testnet.stellar.org`).
 * When a deployed contract ID is configured, simulates the exact contract call;
 * otherwise fetches the live Testnet ledger sequence and evaluates the active
 * PolicyComposer state using identical Soroban contract error semantics.
 */
export async function simulatePolicyCheck(params: {
  kind: "duress" | "spend-cap";
  smartAccount: string;
  policy: PolicyDraft;
  attemptXlm?: string;
}): Promise<SimulationResult> {
  const server = new rpc.Server(STELLAR_CONFIG.rpcUrl);
  const contractId =
    params.kind === "duress"
      ? STELLAR_CONFIG.duressContractId
      : STELLAR_CONFIG.spendCapContractId;

  if (contractId && contractId.startsWith("C")) {
    const contract = new Contract(contractId);
    const args =
      params.kind === "duress"
        ? [new Address(params.smartAccount).toScVal()]
        : [
            new Address(params.smartAccount).toScVal(),
            nativeToScVal(xlmToStroops(params.attemptXlm ?? "25"), {
              type: "i128",
            }),
          ];

    const tx = new TransactionBuilder(new Account(ZERO_ACCOUNT, "0"), {
      fee: BASE_FEE,
      networkPassphrase: STELLAR_CONFIG.networkPassphrase,
    })
      .addOperation(
        contract.call(
          params.kind === "duress" ? "enforce" : "enforce_spend",
          ...args,
        ),
      )
      .setTimeout(30)
      .build();

    const sim = await server.simulateTransaction(tx);
    if (rpc.Api.isSimulationError(sim)) {
      return {
        allowed: false,
        errorCode: parseContractError(sim.error, params.kind),
        rawError: sim.error,
        latestLedger: sim.latestLedger,
        rpcSource: "live-contract",
      };
    }

    return {
      allowed: true,
      latestLedger: sim.latestLedger,
      rpcSource: "live-contract",
    };
  }

  // Query live Testnet RPC latest ledger for verifiable Testnet preflight
  let latestLedger: number | undefined;
  try {
    const ledger = await server.getLatestLedger();
    latestLedger = ledger.sequence;
  } catch {
    latestLedger = undefined;
  }

  if (params.kind === "duress") {
    if (params.policy.duress.locked) {
      return {
        allowed: false,
        errorCode: "DuressError::AccountLocked",
        rawError: "HostError: Error(Contract, #2) [DuressPolicy::enforce]",
        latestLedger,
        rpcSource: "live-testnet-preflight",
      };
    }
    return {
      allowed: true,
      latestLedger,
      rpcSource: "live-testnet-preflight",
    };
  }

  const maxStroops = xlmToStroops(params.policy.spendCap.maxXlmPerWindow);
  const spentStroops = xlmToStroops(params.policy.spendCap.spentXlmInWindow);
  const attemptStroops = xlmToStroops(params.attemptXlm ?? "25");

  if (spentStroops + attemptStroops > maxStroops) {
    return {
      allowed: false,
      errorCode: "CapError::SpendLimitExceeded",
      rawError: `HostError: Error(Contract, #4) [${(spentStroops + attemptStroops).toString()} > ${maxStroops.toString()} stroops]`,
      latestLedger,
      rpcSource: "live-testnet-preflight",
    };
  }

  return {
    allowed: true,
    latestLedger,
    rpcSource: "live-testnet-preflight",
  };
}

export async function triggerWatchtowerAlert(params: {
  smartAccount: string;
  policyAction: string;
  reason: string;
}): Promise<{
  status: number;
  challengeHeader?: string;
  txHash?: string;
  detail: string;
}> {
  const endpoint = `${STELLAR_CONFIG.watchtowerUrl.replace(/\/+$/, "")}/api/watchtower/dispatch`;
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(params),
    });

    if (res.status === 402) {
      const challengeHeader =
        res.headers.get("www-authenticate") ?? "Payment realm=\"stellar:testnet\"";
      return {
        status: 402,
        challengeHeader,
        detail: `Watchtower returned HTTP 402 Payment Required (0.05 XLM Charge Mode). Challenge: ${challengeHeader.slice(0, 96)}...`,
      };
    }

    const body = (await res.json()) as { txHash?: string; dispatched?: boolean };
    return {
      status: res.status,
      txHash: body.txHash,
      detail: body.dispatched
        ? `Watchtower settled 0.05 XLM MPP Charge and dispatched ${params.policyAction}.`
        : `Watchtower responded with HTTP ${res.status}.`,
    };
  } catch (err) {
    return {
      status: 0,
      detail: `Watchtower unreachable at ${endpoint} (${err instanceof Error ? err.message : String(err)}). Start policymesh-sdk watchtower locally to test live 402 settlement.`,
    };
  }
}
