# Pillar 2: SDLC *For* AI (Evaluation-Driven Development & Model Pipelines)

Building *for* AI means treating prompts, RAG chunkers, tokenizers and model weights as versioned software artifacts.

## Reference Project Structure (SDLC For AI)

```text
ai-pipeline-repo/
├── datasets/
│   ├── golden_evals.jsonl                 # Version-controlled deterministic test cases (input + expected schema)
│   └── adversarial_redteam.jsonl          # Prompt injection, malformed UTF-8, and boundary cases
├── prompts/
│   ├── v1.2_extractor.Hash.md             # Immutable prompt templates versioned by SHA-256 content hash
│   └── registry.json                      # Maps active production routes to specific prompt hashes
├── compute/                               # Hardware-agnostic training & inference (Rust + WGSL)
│   ├── bpe_vocab.json
│   └── ternary_weights.bin                # BitNet / Quantized portable weights (runs on CPU & WebGPU)
└── evals/
    └── run_eval_gate.ts                   # CI gate that blocks PR merge if accuracy drops > 1.5%

```

## The Evaluation-Driven Development (EDD) Loop
   1. No Prompt Changes Without a Golden Row: Whenever a production prompt or model fails on an edge case, add that exact failure input
      to datasets/golden_evals.jsonl before tweaking the system prompt or weights.

   2. Deterministic Scoring Over "LLM-as-a-Judge": Wherever possible, grade AI outputs using deterministic assertions (JSON schema
      validity, exact regex extraction, latency under 800ms, token count under budget) rather than paying a second LLM to guess if the first LLM
      did a good job.

   3. Hardware-Portable Artifacts: Store weights and tokenizers in flat, memory-mappable binary formats (safetensors or flat little-endian
      arrays) with a CPU/WebGPU execution fallback so CI evals can run on cheap standard GitHub Actions Linux runners without requiring





      NVIDIA GPU instances.
