import { AlertIcon, CheckIcon, InfoIcon } from "@/components/icons";

type Tone = "ok" | "danger" | "info";

export function outcomeTone(outcome: string): Tone {
  if (outcome === "ALLOWED" || outcome === "SETTLED") return "ok";
  if (outcome === "402_CHALLENGE") return "info";
  return "danger";
}

const BADGE_LIGHT: Record<Tone, string> = {
  ok: "border-ok/25 bg-ok/[0.07] text-ok",
  danger: "border-danger/25 bg-danger/[0.07] text-danger",
  info: "border-cobalt/25 bg-cobalt/[0.07] text-cobalt",
};

const BADGE_DARK: Record<Tone, string> = {
  ok: "border-[#6ee7a8]/25 bg-[#6ee7a8]/[0.1] text-[#8cebb4]",
  danger: "border-[#f08a7a]/25 bg-[#f08a7a]/[0.1] text-[#f4a294]",
  info: "border-[#93a9ff]/25 bg-[#93a9ff]/[0.1] text-[#a8baff]",
};

const GLYPH_LIGHT: Record<Tone, string> = {
  ok: "border-ok/25 bg-ok/[0.07] text-ok",
  danger: "border-danger/25 bg-danger/[0.07] text-danger",
  info: "border-cobalt/25 bg-cobalt/[0.07] text-cobalt",
};

const GLYPH_DARK: Record<Tone, string> = {
  ok: "border-[#6ee7a8]/25 bg-[#6ee7a8]/[0.08] text-[#8cebb4]",
  danger: "border-[#f08a7a]/25 bg-[#f08a7a]/[0.08] text-[#f4a294]",
  info: "border-[#93a9ff]/25 bg-[#93a9ff]/[0.08] text-[#a8baff]",
};

export function OutcomeBadge({
  outcome,
  variant = "light",
}: {
  outcome: string;
  variant?: "light" | "dark";
}) {
  const tone = outcomeTone(outcome);
  const palette = variant === "dark" ? BADGE_DARK : BADGE_LIGHT;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-[3px] font-mono text-[10.5px] font-medium tracking-[0.02em] ${palette[tone]}`}
    >
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
      {outcome}
    </span>
  );
}

export function StatusGlyph({
  outcome,
  variant = "light",
  className = "",
}: {
  outcome: string;
  variant?: "light" | "dark";
  className?: string;
}) {
  const tone = outcomeTone(outcome);
  const palette = variant === "dark" ? GLYPH_DARK : GLYPH_LIGHT;
  return (
    <span
      aria-hidden="true"
      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${palette[tone]} ${className}`}
    >
      {tone === "ok" ? (
        <CheckIcon className="h-3 w-3" />
      ) : tone === "info" ? (
        <InfoIcon className="h-3 w-3" />
      ) : (
        <AlertIcon className="h-3 w-3" />
      )}
    </span>
  );
}
