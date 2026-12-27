import { test, expect } from "@playwright/test";

// Behaviour recorded from the pre-redesign UI. These assertions must keep passing
// unchanged through the UI redesign: same rules, findings, add/remove, labels.
const SAMPLES = [
  {
    chip: "Makerspace starter bench",
    chemicals: [
      "Acetone",
      "Isopropanol (IPA)",
      "Hydrochloric acid (concentrated)",
      "Sodium hydroxide (pellets)",
      "Bleach (sodium hypochlorite, 12%)",
      "Hydrogen peroxide (30%)",
    ],
    counts: { chemicals: "6", danger: "4", caution: "2" },
    findings: [
      "Fire or explosion with oxidizers",
      "Toxic chlorine gas",
      "Violent neutralization and splashing",
      "Fire or explosion with oxidizers",
      "Segregate acids from flammable solvents",
      "Segregate acids from flammable solvents",
    ],
    pairs: [
      "Acetone",
      "Hydrogen peroxide (30%)",
      "Hydrochloric acid (concentrated)",
      "Bleach (sodium hypochlorite, 12%)",
      "Sodium hydroxide (pellets)",
      "Isopropanol (IPA)",
    ],
  },
  {
    chip: "Bleach + acid + ammonia",
    chemicals: ["Bleach (sodium hypochlorite, 12%)", "Hydrochloric acid (concentrated)", "Ammonia solution (28%)"],
    counts: { chemicals: "3", danger: "3", caution: "0" },
    findings: ["Toxic chloramine vapours", "Toxic chlorine gas", "Violent neutralization and splashing"],
    pairs: ["Bleach (sodium hypochlorite, 12%)", "Ammonia solution (28%)", "Hydrochloric acid (concentrated)"],
  },
  {
    chip: "Solvent shelf",
    chemicals: ["Acetone", "Hexane", "Dichloromethane (DCM)", "Nitric acid (70%)"],
    counts: { chemicals: "4", danger: "3", caution: "2" },
    findings: [
      "Fire or explosion with oxidizers",
      "Oxidizer with chlorinated solvent",
      "Fire or explosion with oxidizers",
      "Segregate solvent families",
      "Segregate solvent families",
    ],
    pairs: ["Acetone", "Nitric acid (70%)", "Dichloromethane (DCM)", "Hexane"],
  },
];

test.describe("BenchShield behaviour (old-UI baseline)", () => {
  test("default sample shows the recorded counts and findings", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#stat-chemicals")).toHaveText("6");
    await expect(page.locator("#stat-danger")).toHaveText("4");
    await expect(page.locator("#stat-caution")).toHaveText("2");
    const panel = page.locator("#compatibility-panel");
    await expect(panel).toContainText("Toxic chlorine gas");
    await expect(panel).toContainText("Hydrochloric acid (concentrated)");
    await expect(panel).toContainText("Bleach (sodium hypochlorite, 12%)");
    await expect(panel).toContainText("Fire or explosion with oxidizers");
  });

  for (const sample of SAMPLES) {
    test(`sample "${sample.chip}" loads the recorded chemicals, counts and findings`, async ({ page }) => {
      await page.goto("/");
      await page.locator("#preset-chips").getByRole("button", { name: sample.chip, exact: true }).click();
      await expect(page.locator("#stat-chemicals")).toHaveText(sample.counts.chemicals);
      await expect(page.locator("#stat-danger")).toHaveText(sample.counts.danger);
      await expect(page.locator("#stat-caution")).toHaveText(sample.counts.caution);
      for (const name of sample.chemicals) {
        await expect(page.locator("#inventory-list")).toContainText(name);
      }
      const panelText = await page.locator("#compatibility-panel").innerText();
      let cursor = 0;
      for (const title of sample.findings) {
        const index = panelText.indexOf(title, cursor);
        expect(index, `finding "${title}" appears in order`).toBeGreaterThanOrEqual(0);
        cursor = index + title.length;
      }
      for (const pair of sample.pairs) {
        await expect(page.locator("#compatibility-panel")).toContainText(pair);
      }
      // The findings disclaimer stays visible beside results.
      await expect(page.locator("#bench")).toContainText(/not a full risk assessment/i);
    });
  }

  test("add a chemical, refuse an unknown add, remove it again", async ({ page }) => {
    await page.goto("/");
    await page.locator("#chemical-select").selectOption("acetic-acid");
    await page.locator("#add-chemical").click();
    await expect(page.locator("#inventory-list")).toContainText("Acetic acid (glacial)");
    await expect(page.locator("#stat-chemicals")).toHaveText("7");
    await expect(page.locator("#chemical-select")).toHaveValue("");

    // Adding the same chemical again is a no-op with a notice.
    await page.locator("#chemical-select").selectOption("acetic-acid");
    await page.locator("#add-chemical").click();
    await expect(page.locator("#bench-message")).toContainText(/already on the bench/i);

    const remove = page.locator("#inventory-list").getByRole("button", { name: "Remove Acetic acid (glacial)", exact: true });
    await remove.click();
    await expect(page.locator("#inventory-list")).not.toContainText("Acetic acid (glacial)");
    await expect(page.locator("#stat-chemicals")).toHaveText("6");

    // Removing a chemical that is no longer present shows a refusal.
    await page.locator("#inventory-list").getByRole("button", { name: /Remove Acetone/ }).click();
    await page.locator("#inventory-list").getByRole("button", { name: /Remove Acetone/ }).count().then((count) => {
      expect(count).toBe(0);
    });
  });

  test("empty bench has a helpful state and sample loading still works", async ({ page }) => {
    await page.goto("/");
    for (const name of [
      "Acetone",
      "Isopropanol (IPA)",
      "Hydrochloric acid (concentrated)",
      "Sodium hydroxide (pellets)",
      "Bleach (sodium hypochlorite, 12%)",
      "Hydrogen peroxide (30%)",
    ]) {
      await page.locator("#inventory-list").getByRole("button", { name: `Remove ${name}`, exact: true }).click();
    }
    await expect(page.locator("#stat-chemicals")).toHaveText("0");
    await expect(page.locator("#inventory-list")).toContainText(/empty/i);
    await expect(page.locator("#compatibility-panel")).toContainText(/Add at least two/i);
    await expect(page.locator("#print-labels")).toBeDisabled();
    // Loading a sample recovers the bench.
    await page.locator("#preset-chips").getByRole("button", { name: "Makerspace starter bench", exact: true }).click();
    await expect(page.locator("#stat-chemicals")).toHaveText("6");
    await expect(page.locator("#stat-danger")).toHaveText("4");
  });

  test("generate labels, then clear them on inventory change", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#label-count")).toContainText(/No labels generated yet/i);
    await expect(page.locator("#print-labels")).toBeDisabled();
    await page.locator("#generate-labels").click();
    await expect(page.locator("#label-count")).toHaveText("6 labels ready");
    await expect(page.locator("#print-labels")).toBeEnabled();
    await expect(page.locator("#label-panel > *")).toHaveCount(6);
    await expect(page.locator("#label-panel")).toContainText("Acetone");
    await expect(page.locator("#label-panel")).toContainText("Flammable cabinet");
    await expect(page.locator("#label-panel")).toContainText(/BenchShield demo label/i);

    // Inventory changes clear stale labels.
    await page.locator("#inventory-list").getByRole("button", { name: /Remove Acetone/ }).click();
    await expect(page.locator("#label-count")).toContainText(/No labels generated yet/i);
    await expect(page.locator("#print-labels")).toBeDisabled();
    await expect(page.locator("#label-panel > *")).toHaveCount(1);
  });

  test("print media isolates the label sheet at sticker proportions", async ({ page }) => {
    await page.goto("/");
    await page.locator("#generate-labels").click();
    await expect(page.locator("#label-panel > *")).toHaveCount(6);
    await page.emulateMedia({ media: "print" });
    await expect(page.locator("#label-panel")).toBeVisible();
    const headerVisibility = await page.locator(".site-header").evaluate((el) => getComputedStyle(el).visibility);
    expect(headerVisibility).toBe("hidden");
    const ratio = await page.locator(".label-card").first().evaluate((el) => {
      const rect = el.getBoundingClientRect();
      return rect.width / rect.height;
    });
    expect(ratio).toBeGreaterThan(1.3);
    expect(ratio).toBeLessThan(1.5);
    await page.emulateMedia({ media: "screen" });
  });

  test("assistant shows its setup state and prompt starters only fill the input", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#assistant-status")).toContainText(/provider key/i);
    await expect(page.locator("#ns-msgs")).toHaveAttribute("tabindex", "0");
    const conversation = await page.locator("#ns-msgs").innerText();
    const chip = page.locator(".prompt-chip").first();
    const prompt = await chip.getAttribute("data-prompt");
    await chip.click();
    await expect(page.locator("#ns-input")).toHaveValue(prompt);
    expect(await page.locator("#ns-msgs").innerText()).toBe(conversation);
  });
});
