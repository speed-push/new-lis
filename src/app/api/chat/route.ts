import { type UIMessage, streamText, convertToModelMessages, stepCountIs } from "ai";
import { DEFAULT_MODEL, isAIConfigured } from "@/lib/ai";
import { aiTools } from "@/lib/ai-tools";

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
    system:
      "你是 LIS（实验室信息管理系统）的 AI 智能助理。" +
      "你可以帮助用户查询患者信息、管理检验单、查看统计数据。" +
      "请用简洁的中文回复，保持专业和友好。" +
      "当用户需要查询或操作数据时，请调用对应的工具函数。" +
      "工具返回的数据请以易读的格式展示给用户。",
    messages: await convertToModelMessages(messages),
    tools: aiTools,
    stopWhen: stepCountIs(5),
  });

  return result.toUIMessageStreamResponse();
}
