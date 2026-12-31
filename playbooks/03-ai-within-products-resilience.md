# Pillar 3: AI *Within* Products (Production Resilience, Latency & Cost Guards)

Embedding AI in a user-facing product introduces additional latency, cost and output-validation risks.

## The Production AI Sandwich Pattern
Route model requests through a controlled application boundary; validate outputs before allowing state changes.

```text
[User Request]
      │
      ▼
1. Deterministic Input Gate (PII Redaction + Token Budget Check + Rate Limit)
      │
      ▼
2. Model Router (Primary Model w/ 4500ms Timeout ──► Local/Edge Fallback Model)
      │
      ▼
3. Deterministic Output Gate (Zod Schema Parse + Hallucination/Citation Check)
      │
      ▼
[Safe Application State]

```

## Non-Negotiable Production Guardrails
      Hard Per-Request Token Caps: Always calculate or estimate input tokens before dispatch and set an explicit max_tokens ceiling.

      Deadline Cancellation (AbortSignal.timeout): If an upstream model stalls past your P95 SLA (e.g., 4.5 seconds), abort the stream and
      route to a smaller, faster model or a deterministic heuristic fallback.

      Zero-Trust Output Parsing: Strip Markdown code fences (```json) automatically before running JSON.parse + Zod.safeParse().
