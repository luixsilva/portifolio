import type { Page } from "@playwright/test";

export const map = (page: Page) => page.getByTestId("mapa");
export const panel = (page: Page) => page.getByTestId("painel");
export const island = (page: Page, name: string) =>
  map(page).getByRole("button", { name, exact: true });

/** Abre o site já com as instruções dispensadas. */
export async function openMap(page: Page) {
  await page.addInitScript(() => localStorage.setItem("carta:instrucoes", "vistas"));
  await page.goto("/mapa");
  await page.waitForSelector("[data-testid=mapa][data-boat]");
}

const numbers = async (page: Page, attribute: string) =>
  (await map(page).getAttribute(attribute))!.split(",").map(Number);

export async function boat(page: Page) {
  const [x, y] = await numbers(page, "data-boat");
  return { x, y };
}

/** Clica em um ponto do mar dado em unidades do mundo. */
export async function clickSea(page: Page, x: number, y: number) {
  const [cameraX, cameraY, scale] = await numbers(page, "data-camera");
  const box = (await map(page).boundingBox())!;
  await page.mouse.click(box.x + (x - cameraX) * scale, box.y + (y - cameraY) * scale);
}
