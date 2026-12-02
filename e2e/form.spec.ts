import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const key = "project100:027:definition:v1";
for (const width of [375, 768, 1440])
  test(`responsive form studio and accessibility at ${width}px`, async ({
    page,
  }) => {
    const errors: string[] = [],
      failed: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    page.on("response", (r) => {
      if (r.status() >= 400) failed.push(r.url());
    });
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("./");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await page.screenshot({
      path: `docs/screenshots/form-${width}.png`,
      fullPage: true,
    });
    expect(errors).toEqual([]);
    expect(failed).toEqual([]);
  });
test("keyboard editing, stable reorder, persistence, and removal confirmation", async ({
  page,
}) => {
  await page.goto("./");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Skip to form builder" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#builder")).toBeFocused();
  await page.getByRole("button", { name: "Email", exact: true }).click();
  await page.getByLabel("Field label").fill("Fictional email");
  await page.getByLabel("Help text").fill("Try alex@example.test");
  await page.getByLabel("Required field").check();
  await page.getByRole("button", { name: "Save field" }).click();
  await page.getByRole("button", { name: "Move Fictional email up" }).focus();
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("button", { name: "Configure Fictional email" }),
  ).toBeFocused();
  const saved = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key) || "{}"),
    key,
  );
  expect(saved.fields[3].label).toBe("Fictional email");
  const id = saved.fields[3].id;
  await page.reload();
  await expect(
    page.getByRole("textbox", { name: "Fictional email", exact: true }),
  ).toHaveAttribute("id", `answer-${id}`);
  await expect(
    page.getByRole("textbox", { name: "Fictional email", exact: true }),
  ).toHaveAccessibleDescription("Try alex@example.test");
  page.once("dialog", (d) => d.dismiss());
  await page.getByRole("button", { name: "Remove Fictional email" }).click();
  await expect(
    page.getByRole("textbox", { name: "Fictional email", exact: true }),
  ).toBeVisible();
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Remove Fictional email" }).click();
  await expect(
    page.getByRole("textbox", { name: "Fictional email", exact: true }),
  ).toHaveCount(0);
});
test("validation summary, error focus, all controls, and private simulated success", async ({
  page,
}) => {
  await page.goto("./");
  await page.getByRole("button", { name: "Email", exact: true }).click();
  await page.getByRole("button", { name: "Number", exact: true }).click();
  await page.getByLabel("Minimum").fill("2");
  await page.getByLabel("Maximum").fill("5");
  await page.getByRole("button", { name: "Save field" }).click();
  await page.getByRole("button", { name: "Test submission" }).click();
  await expect(page.getByRole("alert")).toBeFocused();
  await page
    .getByRole("link", { name: /Project name: Project name is required/ })
    .click();
  await expect(
    page.getByRole("textbox", { name: "Project name", exact: true }),
  ).toBeFocused();
  await page
    .getByRole("textbox", { name: "Project name", exact: true })
    .fill("Fictional orbital studio");
  await page
    .getByRole("combobox", { name: "What are you creating?", exact: true })
    .selectOption("A dashboard");
  await page
    .getByRole("textbox", {
      name: "What would success look like?",
      exact: true,
    })
    .fill("A clear fictional prototype.");
  await page
    .getByRole("checkbox", {
      name: "I understand this is a local demo",
      exact: true,
    })
    .check();
  await page
    .getByRole("textbox", { name: "Demo email", exact: true })
    .fill("bad");
  await page
    .getByRole("spinbutton", { name: "A number", exact: true })
    .fill("8");
  await page.getByRole("button", { name: "Test submission" }).click();
  await expect(page.locator(".error-summary")).toContainText("2 fields");
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page
    .getByRole("textbox", { name: "Demo email", exact: true })
    .fill("alex@example.test");
  await page
    .getByRole("spinbutton", { name: "A number", exact: true })
    .fill("3");
  await page.getByRole("button", { name: "Test submission" }).click();
  await expect(page.getByText("Looks good. Your form works.")).toBeVisible();
  await expect(
    page.getByRole("textbox", { name: "Project name", exact: true }),
  ).toHaveValue("");
  const stored = await page.evaluate((key) => localStorage.getItem(key), key);
  expect(stored).not.toContain("Fictional orbital studio");
  expect(stored).not.toContain("alex@example.test");
  await page.reload();
  await expect(
    page.getByRole("textbox", { name: "Demo email", exact: true }),
  ).toHaveValue("");
});
test("schema validation and select options apply only on save", async ({
  page,
}) => {
  await page.goto("./");
  await page.getByLabel("Field label").fill("");
  await page.getByRole("button", { name: "Save field" }).click();
  await expect(page.getByRole("alert")).toContainText("field label");
  await expect(
    page.getByRole("textbox", { name: "Project name", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Configure What are you creating?" })
    .click();
  await page.getByLabel("Options").fill("Prototype\nPrototype");
  await page.getByRole("button", { name: "Save field" }).click();
  await expect(page.getByRole("alert")).toContainText("unique options");
  await page.getByLabel("Options").fill("Prototype\nExperiment");
  await page.getByRole("button", { name: "Save field" }).click();
  await expect(
    page.getByRole("combobox", { name: "What are you creating?", exact: true }),
  ).toContainText("Experiment");
});
test("malformed definitions are preserved and quota failures recover", async ({
  page,
}) => {
  await page.goto("./");
  await page.evaluate((key) => localStorage.setItem(key, "{broken"), key);
  await page.reload();
  await expect(page.getByRole("alert")).toContainText("preserved");
  await page.getByRole("button", { name: "Short text", exact: true }).click();
  expect(await page.evaluate((key) => localStorage.getItem(key), key)).toBe(
    "{broken",
  );
  await page.evaluate((key) => localStorage.removeItem(key), key);
  await page.reload();
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    let attempts = 0;
    Storage.prototype.setItem = function (key: string, value: string) {
      if (attempts++ === 0)
        throw new DOMException("Full", "QuotaExceededError");
      original.call(this, key, value);
    };
  });
  await page.getByRole("button", { name: "Long text", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("could not be saved");
  await page.getByRole("button", { name: "Retry save" }).click();
  await expect(page.getByRole("alert")).toHaveCount(0);
  expect(
    await page.evaluate((key) => localStorage.getItem(key), key),
  ).toContain("Long answer");
});
