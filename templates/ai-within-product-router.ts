/**
 * Purpose: Production wrapper for "AI Within Products" with token budgets, timeout fallback, and schema validation.
 * Exports: executeResilientAiTask, AiTaskConfig, AiExecutionResult.
 * Dependencies: Standard Web Fetch / AbortController (zero external runtime lock-in).
 */

export interface SchemaValidator<T> {
  safeParse: (data: unknown) => { success: true; data: T } | { success: false; error: unknown };
}

export interface AiTaskConfig<T> {
  prompt: string;
  maxInputTokens: number;
  timeoutMs: number;
  schema: SchemaValidator<T>;
  primaryProvider: (prompt: string, signal: AbortSignal) => Promise<string>;
  fallbackProvider: (prompt: string) => Promise<string>;
}

export interface AiExecutionResult<T> {
  ok: boolean;
  data?: T;
  source: "primary" | "fallback" | "rejected";
  estimatedTokens: number;
  errorReason?: string;
}

/** Fast byte-aware heuristic token estimator (~4 chars per token for English/Code) */
export function estimateTokenCount(text: string): number {
  return Math.ceil(new TextEncoder().encode(text).byteLength / 3.8);
}

/** Strips Markdown ```json fences that LLMs frequently wrap around JSON responses */
export function cleanJsonEnvelope(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith("```")) {
    return trimmed
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();





    }
    return trimmed;
}

export async function executeResilientAiTask<T>(
  config: AiTaskConfig<T>
): Promise<AiExecutionResult<T>> {
  const estimatedTokens = estimateTokenCount(config.prompt);

    // 1. Pre-dispatch Token Budget Gate
    if (estimatedTokens > config.maxInputTokens) {
      return {
         ok: false,
         source: "rejected",
         estimatedTokens,
         errorReason: `Prompt (${estimatedTokens} tokens) exceeds budget of ${config.maxInputTokens} tokens.`,
      };
    }

    let rawOutput: string;
    let source: "primary" | "fallback" = "primary";

    // 2. Primary Model Dispatch with Hard Deadline Timeout
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), config.timeoutMs);

    try {
      rawOutput = await config.primaryProvider(config.prompt, controller.signal);
    } catch {
      // 3. Automatic Fallback to Local / Secondary Model on Timeout or 5xx
      source = "fallback";
      try {
        rawOutput = await config.fallbackProvider(config.prompt);
      } catch (fallbackErr) {
        return {
           ok: false,
           source: "rejected",
           estimatedTokens,
           errorReason: `Both primary and fallback AI providers failed: ${String(fallbackErr)}`,
        };
      }
    } finally {
      clearTimeout(timer);
    }

    // 4. Deterministic Schema Gate
    try {
      const cleaned = cleanJsonEnvelope(rawOutput);
      const parsedJson = JSON.parse(cleaned);
      const validated = config.schema.safeParse(parsedJson);

      if (!validated.success) {
        return {
           ok: false,
           source,
           estimatedTokens,
           errorReason: "Model output was valid JSON but violated the required schema contract.",
        };
      }

      return {
         ok: true,
         data: validated.data,
         source,
         estimatedTokens,
      };
    } catch {
      return {
         ok: false,
         source,
         estimatedTokens,
         errorReason: "Model returned malformed JSON that could not be parsed.",
      };
    }
}
