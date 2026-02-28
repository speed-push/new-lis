import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ReportFormDialog } from "@/components/reports/ReportFormDialog";

const { toastSuccess, toastError } = vi.hoisted(() => ({
  toastSuccess: vi.fn(),
  toastError: vi.fn(),
}));

vi.mock("sonner", () => ({
  toast: {
    success: toastSuccess,
    error: toastError,
  },
}));

describe("ReportFormDialog", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    global.fetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.startsWith("/api/patients?")) {
        return {
          json: async () => ({
            success: true,
            data: [{ id: 1, name: "张三" }],
          }),
        } as Response;
      }

      if (url === "/api/reports") {
        return {
          json: async () => ({ success: true }),
        } as Response;
      }

      return {
        json: async () => ({ success: false, error: "unknown route" }),
      } as Response;
    }) as unknown as typeof fetch;
  });

  it("渲染并可选择患者、填写表单后提交", async () => {
    const onOpenChange = vi.fn();
    const onSuccess = vi.fn();

    render(
      <ReportFormDialog
        open
        onOpenChange={onOpenChange}
        onSuccess={onSuccess}
      />
    );

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith("/api/patients?pageSize=20");
    });

    fireEvent.click(screen.getByText("选择患者..."));
    fireEvent.click(await screen.findByText("张三"));

    fireEvent.change(screen.getByLabelText("检验项目"), {
      target: { value: "血常规" },
    });
    fireEvent.change(screen.getByLabelText("送检医生"), {
      target: { value: "李医生" },
    });

    fireEvent.click(screen.getByRole("button", { name: "新增" }));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId: 1,
          sampleType: "血液",
          testItem: "血常规",
          doctorName: "李医生",
        }),
      });
    });

    await waitFor(() => {
      expect(onOpenChange).toHaveBeenCalledWith(false);
      expect(onSuccess).toHaveBeenCalledTimes(1);
      expect(toastSuccess).toHaveBeenCalled();
      expect(toastError).not.toHaveBeenCalled();
    });
  });
});
