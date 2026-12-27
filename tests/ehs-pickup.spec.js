import { test, expect } from "@playwright/test";

const PEER = "http://localhost:8081/";

test.describe("Harbor EHS Pickup behaviour", () => {
  test("lists six accepted streams, the not-accepted row, four windows and the configured caller host", async ({ page }) => {
    await page.goto(PEER);
    await expect(page.locator("#stream-count")).toHaveText("6");
    await expect(page.locator("#window-count")).toHaveText("4");
    await expect(page.locator("#stream-list > *")).toHaveCount(7);
    await expect(page.locator("#window-list > *")).toHaveCount(4);
    await expect(page.locator("#stream-list")).toContainText("Not accepted in the standard pickup");
    await expect(page.locator("#caller-host")).toHaveText("127.0.0.1:8080");
    await expect(page.locator("#caller-link")).toHaveAttribute("href", "http://127.0.0.1:8080/");
    const nextDate = await page.locator("#next-window-date").innerText();
    expect(nextDate).toMatch(/\w{3}, \w{3} \d{1,2}, \d{4}/);
  });

  test("pickup window validates, confirms and returns no visitor details", async ({ page }) => {
    await page.goto(PEER);
    await page.evaluate(async () => {
      const { PickupWindow } = await import("/bridge/pickup-window.js");
      const { PickupStore } = await import("/js/waste-store.js");
      const windowId = new PickupStore().windows()[0].id;
      window.__pickupPromise = PickupWindow.start(
        { streams: ["nonhalogenated_solvents", "acid_waste"], containerCount: 2, totalLitres: 5, windowId },
        { callerOrigin: "http://127.0.0.1:8080" },
      );
    });
    await page.locator("#pickup-name").waitFor();
    await page.getByRole("button", { name: "Request this demo pickup" }).click();
    await expect(page.locator("#pickup-name-error")).toBeVisible();
    await expect(page.locator("#pickup-name")).toHaveAttribute("aria-invalid", "true");
    await expect(page.locator("#pickup-email-error")).toBeVisible();
    await expect(page.locator("#pickup-room-error")).toBeVisible();
    await expect(page.locator("#pickup-name")).toBeFocused();

    await page.locator("#pickup-name").fill("Test Visitor");
    await page.locator("#pickup-email").fill("test@example.org");
    await page.locator("#pickup-room").fill("Bench 2");
    await page.getByRole("button", { name: "Request this demo pickup" }).click();
    const result = await page.evaluate(() => window.__pickupPromise);
    expect(result.ok).toBe(true);
    expect(result.reference).toMatch(/^EHS-[A-Z2-9]{4}$/);
    expect(result.summary.containerCount).toBe(2);
    const returned = JSON.stringify(result);
    expect(returned).not.toContain("Test Visitor");
    expect(returned).not.toContain("test@example.org");
    expect(returned).not.toContain("Bench 2");
  });

  test("pickup window cancel returns a refusal and requests nothing", async ({ page }) => {
    await page.goto(PEER);
    await page.evaluate(async () => {
      const { PickupWindow } = await import("/bridge/pickup-window.js");
      const { PickupStore } = await import("/js/waste-store.js");
      const windowId = new PickupStore().windows()[0].id;
      window.__pickupPromise = PickupWindow.start(
        { streams: ["nonhalogenated_solvents"], containerCount: 1, totalLitres: 2, windowId },
        { callerOrigin: "http://127.0.0.1:8080" },
      );
    });
    await page.locator("#pickup-name").waitFor();
    await page.getByRole("button", { name: "Cancel" }).click();
    await expect(page.locator(".window-card")).toContainText("Nothing was requested");
    const result = await page.evaluate(() => window.__pickupPromise);
    expect(result.ok).toBe(false);
    expect(result.reason).toMatch(/cancelled/i);
  });
});
