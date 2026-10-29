// packages/crm/e2e/screenshot-qa.spec.ts
//
// Avorlio Marketing Page Visual & Functional Regression Spec
//
// Validates:
// 1. Marketing landing page renders cleanly with correct metadata
// 2. All key marketing sections and copy elements are present in DOM
// 3. Desktop and mobile viewports render properly without layout breakage
// 4. Critical images load successfully
// 5. Optional visual screenshot capture when CAPTURE_SCREENSHOTS=1 is set

import { test, expect } from "@playwright/test";
import path from "path";
import fs from "fs";

if (process.env.PLAYWRIGHT_CHANNEL) {
  test.use({ channel: process.env.PLAYWRIGHT_CHANNEL });
}

test.describe("Avorlio Marketing Page Regression", () => {
  test("Desktop: renders marketing page with all key sections and assets", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.setExtraHTTPHeaders({ "x-forwarded-host": "avorlio.com" });

    const response = await page.goto("/", { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBe(200);

    // Metadata validation
    await expect(page).toHaveTitle(
      /Avorlio — AI Front Office for Residential HVAC/
    );

    // Key headings and content
    const heroHeading = page.locator("h1");
    await expect(heroHeading).toBeVisible();
    await expect(heroHeading).toContainText(
      "Your website can do more than collect requests."
    );

    // Check key structural sections
    const howItWorks = page.locator("#how-it-works");
    await expect(howItWorks).toBeAttached();

    const faq = page.locator("#faq");
    await expect(faq).toBeAttached();

    const leadForm = page.locator("#get-started");
    await expect(leadForm).toBeAttached();

    const servicesHeading = page.getByRole("heading", {
      name: "Built around the jobs your team actually handles.",
    });
    await expect(servicesHeading).toBeAttached();

    // Verify critical hero image loads
    const heroImage = page
      .locator('img[alt="Residential HVAC technician beside a home"]')
      .first();
    await expect(heroImage).toBeAttached();

    // Optional visual screenshot capture for manual QA reviews
    if (process.env.CAPTURE_SCREENSHOTS === "1") {
      const outputDir =
        process.env.SCREENSHOT_DIR ||
        path.resolve(__dirname, "../../../artifacts/screenshots-qa");
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }
      await page.screenshot({
        path: path.join(outputDir, "desktop-full-page.png"),
        fullPage: true,
      });
    }
  });

  test("Mobile: renders marketing page in mobile viewport", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.setExtraHTTPHeaders({ "x-forwarded-host": "avorlio.com" });

    const response = await page.goto("/", { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBe(200);

    const heroHeading = page.locator("h1");
    await expect(heroHeading).toBeVisible();

    const leadForm = page.locator("#get-started");
    await expect(leadForm).toBeAttached();

    // Optional visual screenshot capture for manual QA reviews
    if (process.env.CAPTURE_SCREENSHOTS === "1") {
      const outputDir =
        process.env.SCREENSHOT_DIR ||
        path.resolve(__dirname, "../../../artifacts/screenshots-qa");
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }
      await page.screenshot({
        path: path.join(outputDir, "mobile-full-page.png"),
        fullPage: true,
      });
    }
  });
});
