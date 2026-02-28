import { expect, test } from "@playwright/test";
import { loginAsAdmin } from "./helpers";

test.describe("检验单管理", () => {
  test("检验单编辑流程", async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto("/dashboard/reports");

    const firstRow = page.locator("tbody tr").first();
    await expect(firstRow).toBeVisible();

    // 行内按钮顺序：状态下拉、编辑、删除
    await firstRow.locator("button").nth(1).click();
    await expect(page.getByText("编辑检验单")).toBeVisible();

    await page.getByRole("button", { name: "保存" }).click();
    await expect(page.getByText("编辑检验单")).toBeHidden();
  });
});
