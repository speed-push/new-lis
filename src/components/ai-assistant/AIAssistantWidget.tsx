"use client";

import { useMemo, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import ReactMarkdown from "react-markdown";
import {
  Bot,
  Loader2,
  MessageCircle,
  Send,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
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

export function AIAssistantWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [hasOpenedOnce, setHasOpenedOnce] = useState(false);
  const writeToolCallsRef = useRef<Map<string, "patient" | "report">>(new Map());
  const dispatchedToolCallsRef = useRef<Set<string>>(new Set());
  const QUICK_ACTIONS = [
    "查询今日待检验单",
    "新增患者",
    "查看统计概览",
    "搜索患者",
  ] as const;
  const { messages, sendMessage, status, setMessages, error } = useChat({
    transport: new DefaultChatTransport({ api: "/api/chat" }),
    onToolCall: ({ toolCall }) => {
      const mutationType =
        toolCall.toolName === "add_patient"
          ? "patient"
          : toolCall.toolName === "add_report" || toolCall.toolName === "update_report_status"
            ? "report"
            : null;
      if (mutationType) {
        writeToolCallsRef.current.set(toolCall.toolCallId, mutationType);
      }
    },
    onFinish: ({ message }) => {
      const parts = (message as { parts?: Array<{ type: string; state?: string; toolCallId?: string }> }).parts ?? [];
      for (const part of parts) {
        if (!isToolPart(part)) continue;
        if (part.state !== "output-available") continue;
        if (!part.toolCallId) continue;
        if (dispatchedToolCallsRef.current.has(part.toolCallId)) continue;

        const mutationType = writeToolCallsRef.current.get(part.toolCallId);
        if (!mutationType) continue;

        window.dispatchEvent(
          new CustomEvent("data-mutated", {
            detail: { type: mutationType },
          })
        );
        dispatchedToolCallsRef.current.add(part.toolCallId);
      }
    },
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

  const handleQuickAction = async (prompt: string) => {
    if (isLoading) return;
    setInput("");
    await sendMessage({ text: prompt });
  };

  const handleClear = () => {
    setMessages([]);
  };

  return (
    <>
      <div className="fixed bottom-6 right-6 z-50">
        {!open && (
          <Button
            type="button"
            size="icon"
            onClick={() => {
              setOpen(true);
              setHasOpenedOnce(true);
            }}
            className="relative h-14 w-14 rounded-full bg-primary text-primary-foreground shadow-[0_0_24px_rgba(59,130,246,0.55)] transition-transform hover:scale-105 hover:bg-primary/90"
            aria-label="打开 AI 助手"
          >
            <span className="absolute inset-0 rounded-full bg-primary/40 animate-ping" />
            <MessageCircle className="relative h-6 w-6" />
          </Button>
        )}
      </div>

      {open && (
        <div className="fixed bottom-6 right-6 z-50 flex h-[520px] w-[380px] flex-col rounded-xl border bg-background shadow-2xl">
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
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={handleClear}
                title="清空对话"
                aria-label="清空对话"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => setOpen(false)}
                title="关闭"
                aria-label="关闭"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <ScrollArea className="flex-1 px-4 py-3">
            <div className="space-y-3">
              {messages.length === 0 && (
                <div className="rounded-lg border bg-muted/30 p-3 text-sm text-muted-foreground">
                  <p>你好，我是 LIS 智能助手。可以帮你查询患者、检验单、统计数据并执行部分写操作。</p>
                  {hasOpenedOnce && (
                    <p className="mt-1 text-xs">
                      可直接点击下方快捷指令快速开始，也可以自由输入问题。
                    </p>
                  )}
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
                        "max-w-[85%] rounded-lg px-3 py-2 text-sm leading-6",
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
                            ul: ({ children }) => (
                              <ul className="ml-5 list-disc space-y-1">{children}</ul>
                            ),
                            ol: ({ children }) => (
                              <ol className="ml-5 list-decimal space-y-1">{children}</ol>
                            ),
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
            <div className="mb-2 text-xs text-muted-foreground">
              支持：患者查询/新增、检验单查询/新增/状态更新
            </div>
            <div className="mb-2 flex flex-wrap gap-2">
              {QUICK_ACTIONS.map((action) => (
                <Button
                  key={action}
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={isLoading}
                  onClick={() => void handleQuickAction(action)}
                  className="h-7 px-2 text-xs"
                >
                  {action}
                </Button>
              ))}
            </div>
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
      )}

      {!open && (
        <div className="pointer-events-none fixed bottom-24 right-7 z-40 hidden items-center gap-2 rounded-md border bg-background px-3 py-1.5 text-xs text-muted-foreground shadow md:flex">
          <Bot className="h-3.5 w-3.5 text-primary" />
          点击打开 AI 助手
        </div>
      )}
    </>
  );
}
