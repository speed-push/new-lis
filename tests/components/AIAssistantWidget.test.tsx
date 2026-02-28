import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { AIAssistantWidget } from "@/components/ai-assistant/AIAssistantWidget";

const sendMessageMock = vi.fn();
const setMessagesMock = vi.fn();

vi.mock("ai", () => ({
  DefaultChatTransport: class {
    constructor(_options: unknown) {}
  },
}));

vi.mock("@ai-sdk/react", () => ({
  useChat: () => ({
    messages: [],
    sendMessage: sendMessageMock,
    status: "ready",
    setMessages: setMessagesMock,
    error: undefined,
  }),
}));

vi.mock("@/components/ai-assistant/ToolCallCard", () => ({
  ToolCallCard: () => <div data-testid="tool-call-card" />,
}));

describe("AIAssistantWidget", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("支持展开、发送消息、收起", async () => {
    render(<AIAssistantWidget />);

    fireEvent.click(screen.getByRole("button", { name: "打开 AI 助手" }));
    expect(screen.getByRole("button", { name: "关闭" })).toBeInTheDocument();

    const textarea = screen.getByPlaceholderText("请输入你的问题...");
    fireEvent.change(textarea, { target: { value: "你好，帮我查患者" } });
    fireEvent.click(screen.getByRole("button", { name: "发送消息" }));

    await waitFor(() => {
      expect(sendMessageMock).toHaveBeenCalledWith({
        text: "你好，帮我查患者",
      });
    });

    fireEvent.click(screen.getByRole("button", { name: "关闭" }));
    expect(screen.getByRole("button", { name: "打开 AI 助手" })).toBeInTheDocument();
  });
});
