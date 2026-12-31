# Pillar 1: SDLC *With* AI (Structured Vibe Coding & Project Architecture)

Unstructured AI-assisted changes can lead to architectural drift as a project grows.

## The Vibe-Ready Project Structure (TypeScript + Rust Hybrid)

Use explicit module boundaries and compact contracts so changes remain reviewable.

```text
project-root/
├── .continuerules                  # Hard constraints loaded into every AI prompt
├── ARCHITECTURE.md                 # <150 lines map of module boundaries (fed to AI context)
├── crates/                         # Rust workspace for CPU/WebGPU compute & fast CLIs
│   └── core-engine/
│       ├── Cargo.toml
│       └── src/
│           ├── types.rs            # Pure data structs (Read by AI first)
│           ├── kernel.rs           # Stateless functions (<200 lines)
│           └── lib.rs              # Unit tests co-located with exports
└── apps/
    └── web-api/                    # TypeScript / Next.js application
        ├── src/
        │   ├── contracts/          # Single source of truth: Zod schemas & OpenAPI types
        │   │   └── billing.contract.ts
        │   ├── domain/             # Pure business logic (zero DB or HTTP imports allowed)
        │   │   └── billing.calc.ts
        │   └── routes/             # Thin HTTP/Webhook wrappers (<80 lines each)
        │       └── billing.route.ts
        └── tests/
            └── billing.test.ts     # Vitest suite run automatically after every AI edit

```

## The 4 Laws of Zero-Drift Vibe Coding
   1. Pin ARCHITECTURE.md and contracts/ in Context: Never feed the entire repo to the model. Feed ARCHITECTURE.md + the relevant
      .contract.ts / types.rs file + the single target implementation file.

   2. One Prompt = One Layer: Never ask an AI to "add a new database table, write the API route, and build the React form" in one prompt.
      Prompt 1: Schema & types. Prompt 2: Pure domain function + unit test. Prompt 3: Route handler + UI.

   3. Enforce the 250-Line Ceiling in CI: Use templates/vibe_arch_guard.rs in pre-commit hooks so the build fails the moment an AI
      assistant dumps 400 lines into a single file.

   4. Commit Before Every Refactor Prompt: AI assistants occasionally nuke working logic during "cleanups." Keep granular Git commits
      after every passing test run.
