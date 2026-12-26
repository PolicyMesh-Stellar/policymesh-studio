# Contributing to `policymesh-studio`

Thank you for contributing to **PolicyMesh Studio**!

## Local Checks
```bash
npm install
npx tsc --noEmit
npm run build
```

## Standards
- Strict TypeScript (`npx tsc --noEmit` must exit 0).
- Zero secrets committed (`.env.local` is gitignored; document variables in `.env.local.example`).
- Follow Conventional Commits (`feat(scope): ...`, `fix(scope): ...`, `ci(scope): ...`, `docs(scope): ...`).
