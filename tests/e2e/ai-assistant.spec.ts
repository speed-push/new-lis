import { expect, test } from "@playwright/test";
import { loginAsAdmin } from "./helpers";

test.describe("AI 助手", () => {
  test("打开关闭并发送消息", async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto("/dashboard");

    await page.getByRole("button", { name: "打开 AI 助手" }).click();
    await expect(page.getByText("AI 智能助理")).toBeVisible();

    await page.getByPlaceholder("请输入你的问题...").fill("你好");
    await page.getByRole("button", { name: "发送消息" }).click();
    await expect(page.getByText("你好")).toBeVisible();

    await page.getByRole("button", { name: "关闭" }).click();
    await expect(page.getByRole("button", { name: "打开 AI 助手" })).toBeVisible();
  });
});
