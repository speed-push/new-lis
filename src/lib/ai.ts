import { createOpenAI } from "@ai-sdk/openai";

function getApiKey() {
  return process.env.MINIMAX_API_KEY?.trim();
}

export function isAIConfigured(): boolean {
  const apiKey = getApiKey();
  return Boolean(apiKey && apiKey.length > 0);
}

export function getDefaultModel() {
  const minimax = createOpenAI({
    baseURL: "https://api.minimax.chat/v1",
    apiKey: getApiKey() || "sk-placeholder",
  });
  return minimax.chat("MiniMax-M2.5");
}
