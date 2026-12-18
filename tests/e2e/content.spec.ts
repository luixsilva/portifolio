import { expect, test } from "@playwright/test";

import { openMap } from "./helpers";

test.describe("sem JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("o conteúdo completo está em texto", async ({ page }) => {
    await page.goto("/");
    const text = page.locator("#texto");
    for (const expected of [
      "Escalados",
      "Society SaaS",
      "Drive Pro",
      "Cronômetro",
      "Adivinhe o Número",
      "Flai Informática e Administração",
      "Etec Rubens de Faria e Souza",
      "UniFacens",
      "felipeluiz75@outlook.com",
    ])
      await expect(text.getByText(expected).first()).toBeVisible();
  });
});

test("o Escalados não tem links", async ({ page }) => {
  await openMap(page);
  const article = page.locator("#texto article", {
    has: page.getByRole("heading", { name: "Escalados" }),
  });
  await expect(article).toHaveCount(1);
  await expect(article.getByRole("link")).toHaveCount(0);
});

test("a amostra de palco transpõe e esconde os acordes", async ({ page }) => {
  await openMap(page);
  const stage = page.locator("#texto").getByTestId("palco");
  await expect(stage.getByTestId("acorde").first()).toHaveText("G");
  await stage.getByRole("button", { name: "Subir o tom" }).click();
  await stage.getByRole("button", { name: "Subir o tom" }).click();
  await expect(stage.getByTestId("acorde").first()).toHaveText("A");
  await stage.getByRole("button", { name: "Letra" }).click();
  await expect(stage.getByTestId("acorde")).toHaveCount(0);
});

test("o tema alterna e persiste", async ({ page }) => {
  await openMap(page);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.getByRole("button", { name: "Noite" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("nada passa da largura da tela", async ({ page }) => {
  await openMap(page);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test("a página tem imagem e descrição para compartilhar", async ({ page, request }) => {
  await page.goto("/");
  const image = await page.locator('meta[property="og:image"]').getAttribute("content");
  const response = await request.get(new URL(image!).pathname);
  expect(response.headers()["content-type"]).toBe("image/png");
});
