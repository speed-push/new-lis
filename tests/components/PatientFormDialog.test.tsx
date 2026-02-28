import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { PatientFormDialog } from "@/components/patients/PatientFormDialog";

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

describe("PatientFormDialog", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    global.fetch = vi.fn().mockResolvedValue({
      json: async () => ({ success: true }),
    }) as unknown as typeof fetch;
  });

  it("渲染并可填写表单后提交", async () => {
    const onOpenChange = vi.fn();
    const onSuccess = vi.fn();

    render(
      <PatientFormDialog
        open
        onOpenChange={onOpenChange}
        onSuccess={onSuccess}
      />
    );

    fireEvent.change(screen.getByLabelText("姓名"), {
      target: { value: "测试患者" },
    });
    fireEvent.change(screen.getByLabelText("年龄"), {
      target: { value: "28" },
    });
    fireEvent.change(screen.getByLabelText("手机号"), {
      target: { value: "13800138000" },
    });

    fireEvent.click(screen.getByRole("button", { name: "新增" }));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith("/api/patients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "测试患者",
          age: 28,
          gender: "male",
          phone: "13800138000",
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
