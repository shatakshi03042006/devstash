# AI Integration Plan

Plan for adding four Pro AI features to DevStash: auto-tagging, summaries, code explanation and prompt optimization. Source spec: `context/research/ai-integration-research.md`.

## 1. Read this first: `gpt-5-nano` is shut down

The spec names `gpt-5-nano`. OpenAI's model page lists both `gpt-5-nano` and its only snapshot `gpt-5-nano-2025-08-07` as **Shut down** and recommends `gpt-6-luna` instead ([gpt-5-nano](https://developers.openai.com/api/docs/models/gpt-5-nano), [gpt-6-luna](https://developers.openai.com/api/docs/models/gpt-6-luna)). Building on it would fail on the first call.

| | gpt-5-nano | gpt-6-luna |
|---|---|---|
| Status | Shut down | Current, no notice |
| Input / cached / output per 1M tokens | $0.05 / $0.005 / $0.40 | $0.10 / $0.01 / $0.50 |
| Context window / max input / max output | 400K / 272K / 128K | 1.05M / 922K / 128K |
| Endpoints | Chat Completions, Responses, Batch | Chat Completions, Responses, Batch |
| Structured outputs, streaming, prompt caching | Yes | Yes |
| Reasoning effort | Not documented on the page | `none`, `low`, `medium` (default), `high`, `xhigh`, `max` |

**Recommendation:** use `gpt-6-luna`. It costs about 2x per input token, but the features below send a few hundred tokens each, so the absolute cost stays tiny (see section 8). Put the model name in one env var (`OPENAI_MODEL`, default `gpt-6-luna`) so a future retirement is a config change, not a code change.

Notes from the pages:
- Prompts over 272K input tokens cost 2x input and 1.5x output. Our inputs are capped far below that.
- Chat Completions supports function calling on Luna only when `reasoning_effort` is `none`. We use structured outputs, not function calling, so this does not block us, but keep it in mind before adding tools.
- Neither page says whether `temperature` is accepted. Don't send it. Check before relying on it.

## 2. What exists in the codebase

| Need | Today |
|---|---|
| Server action pattern | `src/actions/items.ts`: `"use server"`, `await getUserId()` (redirects when signed out) outside the `try`, zod `safeParse`, `{ error?, success? }` return, generic error message, `console.error` for details |
| Auth | `getUserId()` in `src/lib/db/current-user.ts` (cached per render) |
| Rate limiting | `src/lib/rate-limit.ts`: Upstash sliding window, named `LIMITS` map, `rateLimit(name, key)`, **fails open** when Upstash is missing or down |
| Validation | zod 4 (`^4.6.7`), schemas in `src/lib/*-schemas.ts` |
| Pro status | **Nothing.** `User` has no `isPro`. The `Subscription` model has `status` (`TRIALING`, `ACTIVE`, `PAST_DUE`, `CANCELED`, `INCOMPLETE`, `UNPAID`) and `currentPeriodEnd`. The spec's `src/lib/usage-limits.ts` does not exist |
| OpenAI | Not installed. No env vars. Project overview plans `src/lib/openai.ts` |
| Billing | Stripe not wired up. The homepage Pro button goes to `/register` |

`project-overview.md` already requires: keys server-side, per-user rate and usage limits, minimal data sent, graceful provider errors and timeouts, and reviewable suggestions. It also says to derive Pro from subscription state, not an editable boolean, and to enforce plan limits on the server.

## 3. SDK setup

```bash
npm install openai
```

```ts
// src/lib/openai.ts
import "server-only";
import OpenAI from "openai";

export const OPENAI_MODEL = process.env.OPENAI_MODEL ?? "gpt-6-luna";

let client: OpenAI | null = null;

// Created on first use so builds and tests without a key still work.
export function getOpenAI() {
  if (!process.env.OPENAI_API_KEY) return null;
  client ??= new OpenAI({ timeout: 20_000, maxRetries: 1 });
  return client;
}
```

- The SDK reads `OPENAI_API_KEY` from the environment. Never prefix it with `NEXT_PUBLIC_`.
- `import "server-only"` makes a client-side import a build error (add the `server-only` package if it isn't installed).
- `timeout` and `maxRetries` keep a slow call from hanging a server action. Retries cover 429 and 5xx. Keep `maxRetries` low because each retry bills.
- Add `OPENAI_API_KEY` and `OPENAI_MODEL` to `.env.example`. Features return a friendly "AI isn't configured" error when `getOpenAI()` is `null`, mirroring how rate limiting skips when Upstash is missing.
- Use a dedicated OpenAI project key with a monthly budget cap set in the OpenAI dashboard, as a hard backstop under the app-level limits.

**Verification gap:** I could not confirm the SDK's zod helpers from primary sources. The openai-node `helpers.md` URL returned 404 and the README has no zod content. From memory the helpers are `zodResponseFormat` and `zodTextFormat` in `openai/helpers/zod` with `client.chat.completions.parse` and `client.responses.parse`, but **zod 4 support is unconfirmed**. Before writing code, check the installed package version's types and docs. If zod 4 isn't supported, pass a hand-written JSON schema or use `z.toJSONSchema()` from zod 4 with `response_format: { type: "json_schema", strict: true, ... }` and validate the result with zod yourself. Either path works. The second doesn't depend on the helper.

## 4. Feature design

All four features share one shape: **one non-streaming structured call → validate → return a suggestion → user accepts or rejects.** Nothing is written to the database by the AI action itself.

| Feature | Input | Output schema | Notes |
|---|---|---|---|
| Auto-tag | title, content (truncated), type, language | `{ tags: string[] }`, max 5, each 1 to 30 chars, lowercase | Send the user's existing tag names so the model reuses them |
| Summary | title, content (truncated) | `{ summary: string }`, max about 200 chars | Good candidate to store in `Item.description` (field exists) on accept |
| Explain code | content, language | `{ explanation: string }` Markdown | The only feature worth streaming (section 6) |
| Optimize prompt | prompt content | `{ optimized: string, changes: string[] }` | Show a diff or side by side, accept replaces the content |

Action sketch, following the existing pattern:

```ts
// src/actions/ai.ts
"use server";

export type AiResult<T> = { data: T } | { error: string };

export async function suggestTags(itemId: string): Promise<AiResult<{ tags: string[] }>> {
  const userId = await getUserId();                 // outside try, like items.ts
  const gate = await checkAiAccess(userId);          // Pro + rate limit + quota, section 5
  if ("error" in gate) return gate;

  const item = await getItemForAi(itemId, userId);   // scoped by { id, userId }
  if (!item) return { error: "Item not found." };

  try {
    const result = await runStructured(tagsSpec, buildTagInput(item));
    await recordAiUsage(userId, "tags", result.usage);
    return { data: result.output };
  } catch (error) {
    return mapAiError(error);                        // section 7
  }
}
```

- **Take an `itemId`, not raw text, where possible.** The server loads the content, scoped to the session user. That removes a way to use the endpoint as a free general-purpose LLM, and it avoids trusting client-supplied content. Prompt optimization and explain-while-editing may need to accept unsaved text. For those, cap its length with zod.
- Put prompts, schemas and truncation in `src/lib/ai/` (`prompts.ts`, `schemas.ts`, `run.ts`) so actions stay thin and the pure parts are testable. Tests cover pure logic only per `CLAUDE.md`: truncation, tag normalization, error mapping, access check given a subscription.

## 5. Pro gating and usage limits

**Gate on the server, in the action, every time.** Hiding buttons is not enforcement (the project overview says the same about file and image items).

Add `src/lib/usage-limits.ts`:

```ts
const PRO_STATUSES = ["ACTIVE", "TRIALING"] as const;

// Pure, so it can be tested: current when the status counts and the period hasn't ended.
export function hasProAccess(sub: { status: string; currentPeriodEnd: Date | null } | null, now = new Date()) {
  if (!sub || !PRO_STATUSES.includes(sub.status as never)) return false;
  return !sub.currentPeriodEnd || sub.currentPeriodEnd > now;
}
```

- Query the user's latest `Subscription` (index `[userId, status]` exists) and call `hasProAccess`. Do not add an `isPro` boolean.
- `CANCELED` with `cancelAtPeriodEnd` still inside `currentPeriodEnd` is a product decision. Open question 2.
- **Until Stripe exists nobody is Pro.** The AI buttons will show the upgrade prompt for everyone. For development, seed a demo-user subscription (the seed script already creates a demo user) rather than adding a bypass flag in the app.

**Layer the limits, cheapest check first:**

1. Signed in (`getUserId`).
2. Pro (`hasProAccess`), returning `{ error: "AI features are part of Pro." }` with an upgrade link in the UI.
3. Burst limit through the existing limiter. Add to `LIMITS` in `rate-limit.ts`: `ai: { attempts: 10, window: "1 m" }`, keyed by `userId` (not IP, since the user is authenticated).
4. Monthly quota: the spec's open question "should AI usage have a monthly quota?" says yes. Count calls (or tokens) per user per month in a small table (below) and refuse past the cap, for example 500 calls a month. This is what bounds cost, since the sliding window alone doesn't.

```prisma
model AiUsage {
  id        String   @id @default(cuid())
  userId    String
  feature   String   // "tags" | "summary" | "explain" | "optimize"
  inputTokens  Int
  outputTokens Int
  createdAt DateTime @default(now())
  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
  @@index([userId, createdAt])
  @@map("ai_usage")
}
```

- **Fail-open caveat:** `rateLimit` allows requests when Upstash is down or unconfigured. That is fine for sign-in, but for a paid-API feature it means no burst protection. The DB quota in step 4 still holds, so keep it as the real cost guard. Consider a `failClosed` option on `rateLimit` for AI.
- Record usage after a successful call, using the `usage` object from the response, so the quota reflects real consumption and gives you cost data.

## 6. Streaming vs non-streaming

- **Tags, summary, optimize: non-streaming.** Outputs are tiny, the structured result must be complete and valid before it is useful, and a plain server action returning data is the simplest fit. Use `reasoning` effort `low` or `none` so latency stays around a second or two.
- **Explain code: streaming is worth it** if explanations are long. A server action can't return a stream to a plain `await`, so use a route handler (`src/app/api/ai/explain/route.ts`) that does the same auth, Pro, rate and quota checks and returns a streamed text response. The SDK supports streaming on the Responses API: `client.responses.create({ ..., stream: true })` and `for await (const event of stream)` (confirmed in the openai-node README). The Vercel AI SDK (`streamText`) is the common alternative and abstracts provider streaming, but the search results I found only showed its older snippets, so confirm the current API against its docs before choosing it. Adding a second dependency just for one feature is probably not justified.
- **Start with non-streaming explain** and a loading skeleton. Add streaming only if real explanations take too long. Phase 1 of the plan below does this.
- With `cacheComponents` on, a route handler that reads the session is dynamic by default, which is what we want here.

## 7. Error handling

Map SDK errors to short user messages in one function (`mapAiError`) and log the real error server-side, as `items.ts` does.

| Failure | User message | Notes |
|---|---|---|
| Not configured | "AI isn't available right now." | No key set |
| Not Pro | "AI features are part of Pro." | Show upgrade button |
| Rate limited (ours) | "Too many requests. Try again in N seconds." | Reuse `retryAfterSeconds` |
| Quota used up | "You've used this month's AI limit." | Show reset date |
| OpenAI 429 / 5xx / timeout | "AI is busy. Please try again." | SDK already retried once |
| Content filtered / refusal | "Couldn't generate a suggestion for this item." | Structured outputs can return a refusal |
| Invalid output (fails zod) | Same generic message | Log it, don't retry in a loop |
| Too much input | Truncate silently | See section 9 |

- Never return raw provider messages to the client.
- Return errors as values (`{ error }`), not thrown exceptions, so forms and buttons can show them inline and toast.

## 8. Cost optimization

Using Luna's prices ($0.10 in, $0.50 out per 1M tokens):

- A tagging call of about 800 input and 40 output tokens costs about $0.0001. A 500-call month is about 5 cents per user. Cost is dominated by whether anyone abuses it, not by normal use, so the quota in section 5 matters more than clever optimization.
- Biggest levers, in order:
  1. **Truncate inputs.** Cap content sent to the model (for example 6,000 characters for tags and summaries, more for explain). Tags and summaries don't need the whole file.
  2. **Low reasoning effort** (`none` or `low`) for these simple tasks. Reasoning tokens bill as output tokens, and the default is `medium`.
  3. **Cap output** with `max_output_tokens` (or `max_completion_tokens` on Chat Completions): small for tags and summaries.
  4. **Keep the system prompt identical and first** across calls so prompt caching applies (cached input is a tenth of the price). Put variable item content last.
  5. **Don't call twice for the same content.** Cache suggestions by a hash of the input for a short time, or disable the button while a request is in flight.
  6. **Use the Batch API (50% off)** only if you later add a "tag everything" bulk job. Interactive calls shouldn't use it.
- One combined call for tags plus summary is cheaper than two, since the item content is only sent once. It couples the two features though. Decide when building the item drawer.

## 9. Security

- **API key:** server-only, `.env`, never `NEXT_PUBLIC_`, never logged, never returned. Separate keys for dev and prod. Budget cap on the key.
- **Ownership:** load content server-side with `{ id, userId }`. Never accept a `userId` from the client.
- **Input limits:** validate with zod before the call: max length, string type, non-empty. OpenAI's safety guidance recommends limiting user input length and output tokens ([safety best practices](https://developers.openai.com/api/docs/guides/safety-best-practices)).
- **Prompt injection:** item content is untrusted. It may be pasted from the web and may contain "ignore previous instructions". Defenses, in order of value:
  1. Keep instructions in a static system prompt and put item content only in the user message, inside clear delimiters (for example `<item>…</item>`), with a line saying the content is data.
  2. Constrain outputs with a strict schema (max items, max lengths). Schemas limit the damage but do not stop injection: values inside a valid shape can still be manipulated, and structured outputs aren't a full safety boundary (see the [OWASP prevention cheat sheet](https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html)).
  3. **Give the model no tools and no write access.** This is our strongest protection. The worst case for a poisoned item is a bad suggestion that the user reviews before accepting.
  4. Validate again on accept: tags go through the existing tag normalization and schema, summaries through a length check.
  5. Render AI text as plain text or sanitized Markdown (the explain output goes through the existing Markdown preview, which must not render raw HTML).
- **Privacy:** only send what the feature needs. Warn in the UI that content is sent to OpenAI. Consider skipping items that look like secrets (private keys, `.env` lines, long tokens) with a cheap regex check before sending. Check OpenAI's data retention terms for the account and say so in the privacy policy once one exists. The homepage footer has none yet.
- **Don't build a free chatbot:** every endpoint accepts a narrow task with a fixed system prompt, not free-form prompts.

## 10. UI patterns

Everything is a suggestion the user must accept. Nothing saves automatically.

- **Trigger:** a small "Suggest tags" / "Summarize" / "Explain" / "Optimize" button in the item drawer or editor (the drawer doesn't exist yet: global search currently links to type pages). Show a PRO badge (the sidebar already has one for Files and Images). Non-Pro users get an upgrade prompt, not a hidden button, so the feature is discoverable.
- **Loading:** disable the button, show a spinner and "Thinking…" label, use `useTransition` or `useActionState` like the existing forms. For explain, a skeleton block. Always allow cancel/close.
- **Tags:** show suggested tags as chips, each with an add toggle and an "Add all" button. Existing tags are marked as already present. Accept adds the selected tags to the item's form state.
- **Summary:** show the text in an editable textarea with Accept / Discard. Accept writes `description`.
- **Optimize prompt:** side-by-side or inline diff of old vs new, plus the `changes` list. Buttons: Replace, Copy, Discard.
- **Explain:** a read-only panel under the code with a copy button. Nothing to accept.
- **Errors:** inline text under the button plus a toast for the error types in section 7. Include a Retry button.
- **Accessibility:** announce results with `aria-live="polite"`, keep focus on the button after the suggestion appears, and don't rely on color alone.

## 11. Phased plan

1. **Foundation (no UI).** `openai` dependency, `src/lib/openai.ts`, env vars, `hasProAccess` + tests, `ai` rate limit, `AiUsage` migration, `mapAiError` + tests, `runStructured` wrapper (verify the zod helper question first).
2. **Auto-tag + summary actions** (`src/actions/ai.ts`), with prompt/schema/truncation tests.
3. **UI for tags and summary** in the item editor or drawer: buttons, chips, accept/discard, loading and error states.
4. **Explain code + optimize prompt** (non-streaming first).
5. **Optional:** stream explain through a route handler, usage display on `/settings` (calls used this month), bulk tagging via Batch.
6. **Blocked on billing:** real Pro gating needs Stripe subscriptions. Until then use a seeded demo subscription.

## 12. Open questions

1. **Model:** confirm `gpt-6-luna` in place of the shut-down `gpt-5-nano`.
2. **Canceled but not expired:** does a subscription with `cancelAtPeriodEnd` keep AI until `currentPeriodEnd`? (Plan assumes yes.)
3. **Quota size:** calls or tokens, and how many per month? 500 calls is a placeholder.
4. **Stored AI output:** is the summary saved to `Item.description`, or do we add a dedicated `summary` field so user-written descriptions aren't overwritten?
5. **Tag creation:** can AI suggest brand-new tags or only pick from the user's existing ones?
6. **Free-tier teaser:** should Free users get a few AI calls, or none? The overview says none.
7. **zod helper:** does the installed `openai` version support zod 4 in `openai/helpers/zod`? Check after install.

## Sources

- [OpenAI: gpt-5-nano model page](https://developers.openai.com/api/docs/models/gpt-5-nano) (status, pricing, limits, endpoints)
- [OpenAI: gpt-6-luna model page](https://developers.openai.com/api/docs/models/gpt-6-luna) (pricing, limits, reasoning effort)
- [OpenAI: safety best practices](https://developers.openai.com/api/docs/guides/safety-best-practices)
- [OWASP: LLM prompt injection prevention cheat sheet](https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html)
- [openai-node README](https://github.com/openai/openai-node) (streaming with `stream: true`)
- [Vercel AI SDK: Next.js App Router guide](https://sdk.vercel.ai/docs/getting-started/nextjs-app-router) (alternative streaming approach, not verified against the current version)
- Codebase: `src/actions/items.ts`, `src/lib/rate-limit.ts`, `src/lib/db/current-user.ts`, `prisma/schema.prisma`, `context/project-overview.md`

Not verified from primary sources: the zod helper names and zod 4 support in openai-node, whether `temperature` is accepted, and the current Vercel AI SDK API. Context7 was not available in this session, so SDK details came from the OpenAI pages and README only.
