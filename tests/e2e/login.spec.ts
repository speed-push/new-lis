import { expect, test } from "@playwright/test";

test.describe("登录流程", () => {
  test("错误登录显示提示", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("邮箱").fill("admin@lis.com");
    await page.getByLabel("密码").fill("wrong-password");
    await page.getByRole("button", { name: "登录" }).click();
    await expect(page.getByText("邮箱或密码错误")).toBeVisible();
  });

  test("正确登录跳转到 dashboard", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("邮箱").fill("admin@lis.com");
    await page.getByLabel("密码").fill("admin123");
    await page.getByRole("button", { name: "登录" }).click();
    await page.waitForURL("**/dashboard**", { timeout: 15000 });
    await expect(page.getByText("最近检验单")).toBeVisible();
  });
});
