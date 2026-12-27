import { BrandMark, GitHubIcon } from "@/components/icons";

const REPO_URL = "https://github.com/PolicyMesh-Stellar/policymesh-studio";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-canvas/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-[1180px] items-center justify-between px-5 sm:px-8">
        <a
          href="#top"
          className="flex shrink-0 items-center gap-2.5 rounded-lg sm:gap-3"
          aria-label="PolicyMesh Studio, back to top"
        >
          <BrandMark className="h-8 w-8 shrink-0" />
          <span className="flex items-baseline gap-2">
            <span className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
              PolicyMesh
            </span>
            <span className="hidden rounded-full border border-line px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted sm:inline">
              Studio
            </span>
          </span>
        </a>

        <div className="flex shrink-0 items-center gap-1 sm:gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 font-mono text-[11px] text-ink-2">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ok opacity-50 motion-reduce:hidden" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-ok" />
            </span>
            Testnet
          </span>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="PolicyMesh Studio on GitHub"
            className="icon-btn"
          >
            <GitHubIcon className="h-[18px] w-[18px]" />
          </a>
        </div>
      </div>
    </header>
  );
}
