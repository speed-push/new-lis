import { type UIMessage, streamText, convertToModelMessages } from "ai";
import { DEFAULT_MODEL, isAIConfigured } from "@/lib/ai";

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
      "请用简洁的中文回复，保持专业和友好。",
    messages: await convertToModelMessages(messages),
  });

  return result.toUIMessageStreamResponse();
}
