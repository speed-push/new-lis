import { type UIMessage, streamText, convertToModelMessages, stepCountIs } from "ai";
import { getDefaultModel, isAIConfigured } from "@/lib/ai";
import { aiTools } from "@/lib/ai-tools";
import { LIS_SYSTEM_PROMPT } from "@/lib/ai-prompts";
import { getSession } from "@/lib/get-session";
import { checkChatRateLimit } from "@/lib/chat-rate-limit";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session?.user?.email) {
    return Response.json({ success: false, error: "未认证" }, { status: 401 });
  }

  const rateLimitResult = checkChatRateLimit(session.user.email);
  if (!rateLimitResult.allowed) {
    return Response.json(
      {
        success: false,
        error: "请求过于频繁，请稍后再试",
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateLimitResult.retryAfterSeconds),
          "X-RateLimit-Limit": "20",
          "X-RateLimit-Remaining": "0",
        },
      }
    );
  }

  if (!isAIConfigured()) {
    return Response.json(
      { success: false, error: "AI 服务未配置，请在 .env.local 中设置 MINIMAX_API_KEY" },
      {
        status: 503,
        headers: {
          "X-RateLimit-Limit": "20",
          "X-RateLimit-Remaining": String(rateLimitResult.remaining),
        },
      }
    );
  }

  const { messages }: { messages: UIMessage[] } = await req.json();

  const result = streamText({
    model: getDefaultModel(),
    system: LIS_SYSTEM_PROMPT,
    messages: await convertToModelMessages(messages),
    tools: aiTools,
    stopWhen: stepCountIs(5),
  });

  return result.toUIMessageStreamResponse({
    headers: {
      "X-RateLimit-Limit": "20",
      "X-RateLimit-Remaining": String(rateLimitResult.remaining),
    },
  });
}
