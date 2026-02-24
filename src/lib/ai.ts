import { createOpenAI } from "@ai-sdk/openai";

const apiKey = process.env.MINIMAX_API_KEY;

export const minimax = createOpenAI({
  baseURL: "https://api.minimax.chat/v1",
  apiKey: apiKey || "sk-placeholder",
});

export const DEFAULT_MODEL = minimax("MiniMax-Text-01");

export function isAIConfigured(): boolean {
  return !!apiKey && apiKey.length > 0;
}
