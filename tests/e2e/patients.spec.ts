import { expect, test } from "@playwright/test";
import { loginAsAdmin } from "./helpers";

test.describe("患者管理", () => {
  test("患者新增流程", async ({ page }) => {
    const patientName = `E2E患者${Date.now()}`;

    await loginAsAdmin(page);
    await page.goto("/dashboard/patients");
    await page.getByRole("button", { name: "新增患者" }).click();

    await page.getByLabel("姓名").fill(patientName);
    await page.getByLabel("年龄").fill("33");
    await page.getByLabel("手机号").fill("13800138123");
    await page.getByRole("button", { name: "新增" }).click();

    await expect(page.getByText(patientName)).toBeVisible();
  });
});
