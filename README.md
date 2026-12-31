# ai-sdlc-playbook

Three complementary engineering playbooks for AI-assisted software development, evaluation-driven AI development and resilient AI integration into products.

## Playbooks

| Discipline | Guide |
| --- | --- |
| SDLC With AI | [Structured vibe coding and project architecture](playbooks/01-sdlc-with-ai-vibe-coding.md) |
| SDLC For AI | [Evaluation-driven development and model pipelines](playbooks/02-sdlc-for-ai-eval-driven.md) |
| AI Within Products | [Resilience, latency and cost guards](playbooks/03-ai-within-products-resilience.md) |

## Templates and rules

- `rules/.continuerules`: suggested modularity, contract-first and dependency hygiene conventions. Review before adopting them in an editor; they are project preferences, not universal requirements.
- `templates/vibe_arch_guard.rs`: standalone Rust file-size and header audit example.
- `templates/ai-within-product-router.ts`: TypeScript example with estimated input-token budget, cancellation signal, fallback and schema checking.

To experiment with the Rust template on authorized sample files:

```sh
rustc --edition=2021 templates/vibe_arch_guard.rs -o vibe_arch_guard
./vibe_arch_guard templates/ai-within-product-router.ts
```

No standalone TypeScript package or automated CI was supplied for this repository.

## Limitations

The line limit and example evaluation/latency thresholds are illustrative engineering policy choices. The Rust template skips unreadable files and checks only a heuristic header, so it is not a fail-closed CI gate. The TypeScript template relies on cooperative primary-provider cancellation and does not impose a separate deadline on the fallback; it does not guarantee end-to-end latency or output safety. Token estimates are approximate. Production integration requires additional access controls, resource limits, validation and regression testing.

## Recovery and validation

The source export clipped several prose lines and omitted closing code fences. These were reconstructed or repaired; missing text is not presented as verbatim. The original template implementations are retained apart from minor message formatting. Neither template has been compiled or executed independently. No personal development history, test outcomes or research claims are asserted.
