import Anthropic from "@anthropic-ai/sdk";
import OpenAI from "openai";
import { z } from "zod/v4";
import type { ToolDef } from "./tools";

export type Msg = { role: "user" | "assistant"; content: string };
export type Provider = "anthropic" | "openai";

const REFUSAL = "I can't help with that one. Message us on WhatsApp and a person will reply.";
const MAX_STEPS = 6;

/** AGENT_PROVIDER wins; otherwise whichever key is set (OpenAI first, as on techfilabs.com). */
export function pickProvider(): Provider | null {
  const forced = process.env.AGENT_PROVIDER?.toLowerCase();
  if (forced === "openai" && process.env.OPENAI_API_KEY) return "openai";
  if (forced === "anthropic" && process.env.ANTHROPIC_API_KEY) return "anthropic";
  if (process.env.OPENAI_API_KEY) return "openai";
  if (process.env.ANTHROPIC_API_KEY) return "anthropic";
  return null;
}

export function isRateLimit(err: unknown) {
  return err instanceof Anthropic.RateLimitError || err instanceof OpenAI.RateLimitError;
}

async function callTool(tools: Map<string, ToolDef>, name: string, raw: unknown): Promise<string> {
  try {
    const t = tools.get(name);
    if (!t) throw new Error(`Unknown tool ${name}`);
    const input = t.inputSchema.safeParse(raw ?? {});
    if (!input.success) throw new Error(`Invalid input: ${input.error.issues.map((x) => x.message).join("; ")}`);
    return await t.run(input.data);
  } catch (e) {
    return `Error: ${e instanceof Error ? e.message : String(e)}`;
  }
}

const schemaOf = (t: ToolDef) => z.toJSONSchema(t.inputSchema) as Record<string, unknown>;

export async function runAgent(provider: Provider, system: string, tools: ToolDef[], messages: Msg[]): Promise<string> {
  return provider === "openai" ? runOpenAI(system, tools, messages) : runClaude(system, tools, messages);
}

async function runClaude(system: string, tools: ToolDef[], messages: Msg[]) {
  const client = new Anthropic(); // reads ANTHROPIC_API_KEY
  const byName = new Map(tools.map((t) => [t.name, t]));
  const convo: Anthropic.MessageParam[] = messages.map((m) => ({ role: m.role, content: m.content }));
  for (let i = 0; i < MAX_STEPS; i++) {
    const res = await client.messages.create({
      model: process.env.AGENT_MODEL ?? "claude-haiku-5-5",
      max_tokens: 1200,
      system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }],
      tools: tools.map((t) => ({ name: t.name, description: t.description, input_schema: schemaOf(t) as Anthropic.Tool.InputSchema })),
      messages: convo,
    });
    if (res.stop_reason === "refusal") return REFUSAL;
    const uses = res.content.filter((b): b is Anthropic.ToolUseBlock => b.type === "tool_use");
    const text = res.content.filter((b): b is Anthropic.TextBlock => b.type === "text").map((b) => b.text).join("\n").trim();
    if (!uses.length) return text;
    convo.push({ role: "assistant", content: res.content });
    const results: Anthropic.ToolResultBlockParam[] = [];
    for (const u of uses) results.push({ type: "tool_result", tool_use_id: u.id, content: await callTool(byName, u.name, u.input) });
    convo.push({ role: "user", content: results });
  }
  return "";
}

async function runOpenAI(system: string, tools: ToolDef[], messages: Msg[]) {
  const client = new OpenAI(); // reads OPENAI_API_KEY
  const byName = new Map(tools.map((t) => [t.name, t]));
  const oaTools: OpenAI.Chat.Completions.ChatCompletionTool[] = tools.map((t) => ({
    type: "function",
    function: { name: t.name, description: t.description, parameters: schemaOf(t) },
  }));
  const convo: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [{ role: "system", content: system }, ...messages];
  for (let i = 0; i < MAX_STEPS; i++) {
    const res = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL ?? "gpt-5.4-mini",
      max_completion_tokens: 1200,
      tools: oaTools,
      messages: convo,
    });
    const msg = res.choices[0]?.message;
    if (!msg) return "";
    if (msg.refusal) return REFUSAL;
    const calls = (msg.tool_calls ?? []).filter((c) => c.type === "function");
    if (!calls.length) return (msg.content ?? "").trim();
    convo.push(msg);
    for (const call of calls) {
      let args: unknown = {};
      try { args = JSON.parse(call.function.arguments || "{}"); } catch {}
      convo.push({ role: "tool", tool_call_id: call.id, content: await callTool(byName, call.function.name, args) });
    }
  }
  return "";
}
