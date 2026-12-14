import { test, expect } from "@playwright/test";

async function mockWorkspace(page, initialRole) {
  let role = initialRole;
  const requests = [];
  await page.route("**/api/**", async (route) => {
    const path = new URL(route.request().url()).pathname;
    requests.push(path);
    switch (path) {
      case "/api/auth/session":
        if (!role) return route.fulfill({ status: 401, json: {} });
        return route.fulfill({ json: { user: { id: "test", role }, csrfToken: "test" } });
      case "/api/auth/login":
        role = "USER";
        return route.fulfill({ json: {} });
      case "/api/files":
        return route.fulfill({ json: { files: [] } });
      case "/api/jobs":
        return route.fulfill({ json: { jobs: [] } });
      case "/api/admin/overview":
        return route.fulfill({ json: { healthy: true } });
      default:
        return route.fulfill({ status: 404, json: {} });
    }
  });
  return requests;
}

test("a protected deep link survives auth navigation, history and sign-in", async ({ page }) => {
  await mockWorkspace(page);
  await page.goto("/workspace/files");
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
  await page.getByLabel("Email address").fill("example@example.invalid");
  await page.getByRole("link", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/workspace\/register\?next=%2Fworkspace%2Ffiles$/);
  await expect(page.locator("#auth-form").getByLabel("Display name")).toBeVisible();
  await expect(page.getByLabel("Email address")).toHaveValue("example@example.invalid");
  await page.reload();
  await expect(page.getByRole("heading", { name: "Create an account" })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
  await page.getByRole("link", { name: "Forgot password?" }).click();
  await page.getByRole("link", { name: "I have a reset code" }).click();
  await expect(page.getByRole("heading", { name: "Set a new password" })).toBeVisible();
  await page.getByRole("link", { name: "Back to sign in" }).click();
  await page.getByLabel("Email address").fill("example@example.invalid");
  await page.getByLabel("Password", { exact: true }).fill("browser-test");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/workspace\/files$/);
  await expect(page.getByRole("heading", { name: "My files" })).toBeVisible();
});

test("workspace links restore the active page and the selected conversion", async ({ page }) => {
  const requests = await mockWorkspace(page, "USER");
  await page.goto("/studio.html#conversions/ocr-text");
  await expect(page).toHaveURL(/\/workspace\/conversions\/ocr-text$/);
  const conversion = page.getByRole("combobox", { name: "Conversion" });
  await expect(conversion).toHaveValue("ocr-text");
  await conversion.selectOption("image-png");
  await expect(page).toHaveURL(/\/workspace\/conversions\/image-png$/);
  await page.getByRole("link", { name: "Conversion history", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Conversion history" })).toBeVisible();
  await page.goBack();
  await expect(conversion).toHaveValue("image-png");
  await page.reload();
  await expect(conversion).toHaveValue("image-png");
  await page.goto("/workspace/admin");
  await expect(page).toHaveURL(/\/workspace\/dashboard$/);
  await expect(page.locator("#dashboard")).toBeVisible();
  expect(requests).not.toContain("/api/admin/overview");
});

test("an administrator can open the administration URL directly", async ({ page }) => {
  await mockWorkspace(page, "ADMIN");
  await page.goto("/workspace/admin");
  await expect(page.locator("#admin")).toBeVisible();
  await expect(page.locator("#admin-link")).toHaveAttribute("aria-current", "page");
});
