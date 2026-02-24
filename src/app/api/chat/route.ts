import { type UIMessage, streamText, convertToModelMessages, stepCountIs } from "ai";
import { DEFAULT_MODEL, isAIConfigured } from "@/lib/ai";
import { aiTools } from "@/lib/ai-tools";
import { LIS_SYSTEM_PROMPT } from "@/lib/ai-prompts";

export async function POST(req: Request) {
  if (!isAIConfigured()) {
    return Response.json(
      { success: false, error: "AI 服务未配置，请在 .env.local 中设置 MINIMAX_API_KEY" },
      { status: 503 }
    );
  }

  const { messages }: { messages: UIMessage[] } = await req.json();

  const result = streamText({
    model: DEFAULT_MODEL,
    system: LIS_SYSTEM_PROMPT,
    messages: await convertToModelMessages(messages),
    tools: aiTools,
    stopWhen: stepCountIs(5),
  });

  return result.toUIMessageStreamResponse();
}
