import { expect, test } from "@playwright/test";

import { boat, clickSea, island, map, openMap, panel } from "./helpers";

test("o contato pergunta o motivo e preenche o assunto", async ({ page }) => {
  await openMap(page);
  await island(page, "Contato").focus();
  await page.keyboard.press("Enter");
  const email = panel(page).getByRole("link", { name: "felipeluiz75@outlook.com" });
  await expect(email).toBeVisible();
  await expect(panel(page).getByRole("link", { name: "LinkedIn" })).toBeVisible();
  await expect(panel(page).getByRole("link", { name: "GitHub" })).toBeVisible();
  for (const [answer, subject, water] of [
    ["Tenho uma vaga", "Vaga para desenvolvedor", "ondas"],
    ["Tenho uma ideia", "Quero tirar uma ideia do papel", "brilho"],
    ["Vim olhar", "Vi seu portfólio", "calma"],
  ]) {
    await panel(page).getByRole("button", { name: answer }).click();
    await expect(email).toHaveAttribute("href", `mailto:felipeluiz75@outlook.com?subject=${encodeURIComponent(subject)}`);
    await expect(map(page)).toHaveAttribute("data-water", water);
  }
});

test("os anos passam ao chegar na Trajetória", async ({ page }) => {
  await openMap(page);
  expect(await map(page).getAttribute("data-year")).toBeNull();
  await island(page, "Trajetória").evaluate((button: HTMLElement) => button.click());
  const years = new Set<number>();
  await expect(async () => {
    const year = await map(page).getAttribute("data-year");
    if (year) years.add(Number(year));
    expect(years.has(new Date().getFullYear())).toBe(true);
  }).toPass({ timeout: 20_000, intervals: [50] });
  expect(years.size).toBeGreaterThan(2);
  expect(Math.min(...years)).toBeGreaterThanOrEqual(2018);
});

test("empurrar a bola para o gol marca", async ({ page, isMobile }) => {
  test.skip(isMobile, "mesmo código, com menos mar visível para mirar");
  await openMap(page);
  // Dali há distância para embalar; fica perto do Drive Pro, que se abre na chegada.
  await clickSea(page, 1420, 980);
  let last = { x: 0, y: 0 };
  await expect(async () => {
    const now = await boat(page);
    const stopped = now.x > 1400 && now.x === last.x && now.y === last.y;
    last = now;
    expect(stopped).toBe(true);
  }).toPass({ timeout: 12_000, intervals: [300] });
  await page.getByRole("button", { name: "Voltar ao mar" }).click();
  await page.waitForTimeout(1200); // a câmera volta ao centro
  await clickSea(page, 1565, 745);
  await expect(map(page).getByRole("status")).toHaveText("Gol!", { timeout: 8000 });
});
