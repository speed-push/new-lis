"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import ReactMarkdown from "react-markdown";
import { Loader2, Send, Sparkles, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { ToolCallCard } from "@/components/ai-assistant/ToolCallCard";
import { cn } from "@/lib/utils";

function getMessageText(message: { parts?: Array<{ type: string; text?: string }> }) {
  if (!message.parts || message.parts.length === 0) {
    return "";
  }

  return message.parts
    .filter((part) => part.type === "text" && typeof part.text === "string")
    .map((part) => part.text)
    .join("\n");
}

function isToolPart(
  part: { type: string } & Record<string, unknown>
): part is {
  type: string;
  state: string;
  toolCallId: string;
  input?: unknown;
  output?: unknown;
  errorText?: string;
  toolName?: string;
} {
  return part.type === "dynamic-tool" || part.type.startsWith("tool-");
}

export function EmbedChatPanel() {
  const [input, setInput] = useState("");
  const mountedRef = useRef(false);
  const { messages, sendMessage, status, setMessages, error } = useChat({
    transport: new DefaultChatTransport({ api: "/api/chat" }),
  });

  const isLoading = status !== "ready";
  const canSend = input.trim().length > 0 && !isLoading;

  const titleDesc = useMemo(() => {
    if (isLoading) return "思考中...";
    return "LIS 智能助手";
  }, [isLoading]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || isLoading) return;
    setInput("");
    await sendMessage({ text });
  };

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      window.parent?.postMessage(
        {
          type: "lis-assistant:ready",
          payload: {
            pathname: window.location.pathname,
          },
        },
        "*"
      );
    }

    const onMessage = (event: MessageEvent) => {
      const data = event.data as
        | {
            type?: string;
            payload?: {
              prompt?: string;
            };
          }
        | undefined;
      if (!data || data.type !== "lis-assistant:config") return;
      const prompt = data.payload?.prompt?.trim();
      if (prompt) {
        void sendMessage({ text: prompt });
      }
    };

    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [sendMessage]);

  useEffect(() => {
    if (messages.length === 0) return;
    const last = messages[messages.length - 1];
    if (!last) return;
    const text = getMessageText(last);

    window.parent?.postMessage(
      {
        type: "lis-assistant:message",
        payload: {
          role: last.role,
          text,
        },
      },
      "*"
    );
  }, [messages]);

  return (
    <div className="flex h-dvh w-full flex-col bg-background">
      <div className="flex items-center justify-between border-b px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="rounded-md bg-primary/10 p-1.5 text-primary">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <p className="text-sm font-semibold">AI 智能助理</p>
            <p className="text-xs text-muted-foreground">{titleDesc}</p>
          </div>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => setMessages([])}
          title="清空对话"
          aria-label="清空对话"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>

      <ScrollArea className="flex-1 px-4 py-3">
        <div className="space-y-3">
          {messages.length === 0 && (
            <div className="rounded-lg border bg-muted/30 p-3 text-sm text-muted-foreground">
              你好，我是 LIS 智能助手。请直接输入你的问题。
            </div>
          )}

          {messages.map((message) => {
            const isUser = message.role === "user";
            const text = getMessageText(message);
            const rawParts = (
              message as unknown as {
                parts?: Array<{ type: string } & Record<string, unknown>>;
              }
            ).parts ?? [];
            const toolParts = rawParts.filter(isToolPart);
            const hasContent = text || toolParts.length > 0;
            if (!hasContent) return null;

            return (
              <div
                key={message.id}
                className={cn("flex", isUser ? "justify-end" : "justify-start")}
              >
                <div
                  className={cn(
                    "max-w-[90%] rounded-lg px-3 py-2 text-sm leading-6",
                    isUser
                      ? "bg-primary text-primary-foreground"
                      : "border bg-card text-card-foreground"
                  )}
                >
                  {isUser && text ? (
                    text
                  ) : (
                    <ReactMarkdown
                      components={{
                        p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                        ul: ({ children }) => <ul className="ml-5 list-disc space-y-1">{children}</ul>,
                        ol: ({ children }) => <ol className="ml-5 list-decimal space-y-1">{children}</ol>,
                        table: ({ children }) => (
                          <div className="overflow-x-auto">
                            <table className="w-full border-collapse text-xs">{children}</table>
                          </div>
                        ),
                        th: ({ children }) => (
                          <th className="border px-2 py-1 text-left font-medium">{children}</th>
                        ),
                        td: ({ children }) => <td className="border px-2 py-1">{children}</td>,
                      }}
                    >
                      {text}
                    </ReactMarkdown>
                  )}

                  {!isUser && toolParts.length > 0 && (
                    <div className="mt-2 space-y-2">
                      {toolParts.map((part) => (
                        <ToolCallCard key={part.toolCallId} part={part} />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {isLoading && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>AI 正在思考...</span>
            </div>
          )}

          {error && (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
              请求失败：{error.message}
            </div>
          )}
        </div>
      </ScrollArea>

      <div className="border-t p-3">
        <div className="flex items-end gap-2">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void handleSend();
              }
            }}
            placeholder="请输入你的问题..."
            className="min-h-[72px] resize-none"
          />
          <Button
            type="button"
            size="icon"
            onClick={() => void handleSend()}
            disabled={!canSend}
            aria-label="发送消息"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
