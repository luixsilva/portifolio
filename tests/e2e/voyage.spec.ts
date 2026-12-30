import { expect, test } from "@playwright/test";

import { boat, clickSea, island, map, openMap, panel } from "./helpers";

const NAMES = ["Escalados", "Society SaaS", "Drive Pro", "Projetos de estudo", "Experiência", "Trajetória", "Contato"];

test("a primeira tela diz quem é e oferece as sete ilhas", async ({ page }) => {
  await openMap(page);
  await expect(page.getByRole("heading", { level: 1, name: "Luiz Silva" })).toBeVisible();
  for (const name of NAMES) await expect(island(page, name)).toBeAttached();
  await page.getByRole("link", { name: /^Currículo/ }).click();
  await expect(page.locator("#texto")).toBeInViewport();
});

test.describe("instruções", () => {
  test("aparecem só na primeira visita e Zarpar entrega o leme", async ({ page, isMobile }) => {
    await page.goto("/");
    const intro = page.getByRole("dialog", { name: "Pegue o leme" });
    await expect(intro).toBeVisible();
    await expect(intro.getByText("Ou pilote você mesmo")).toBeVisible({ visible: !isMobile });
    await intro.getByRole("button", { name: "Zarpar" }).click();
    await expect(intro).toBeHidden();
    const before = await boat(page);
    await page.keyboard.down("ArrowUp");
    await expect.poll(async () => (await boat(page)).x).toBeGreaterThan(before.x + 40);
    await page.keyboard.up("ArrowUp");
    await page.reload();
    await page.waitForSelector("[data-testid=mapa][data-boat]");
    await expect(intro).toBeHidden();
    await page.getByRole("button", { name: "Como navegar" }).click();
    await expect(intro).toBeVisible();
  });

  test("levam ao currículo em texto", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Prefiro o currículo em texto" }).click();
    await expect(page.getByRole("dialog", { name: "Pegue o leme" })).toBeHidden();
    await expect(page.locator("#texto")).toBeInViewport();
  });

  test("funcionam sem localStorage", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.addInitScript(() => {
      Storage.prototype.getItem = () => { throw new Error("bloqueado"); };
      Storage.prototype.setItem = () => { throw new Error("bloqueado"); };
    });
    await page.goto("/");
    await page.getByRole("button", { name: "Zarpar" }).click();
    await expect(page.getByRole("dialog", { name: "Pegue o leme" })).toBeHidden();
    expect(errors).toEqual([]);
  });
});

test("clicar na ilha leva o barco, abre o painel e Esc devolve o foco", async ({ page }) => {
  await openMap(page);
  const before = await boat(page);
  await island(page, "Escalados").click({ position: { x: 20, y: 110 } });
  await expect(panel(page).getByRole("heading", { name: "Escalados" })).toBeVisible({ timeout: 10_000 });
  expect(await boat(page)).not.toEqual(before);
  await page.keyboard.press("Escape");
  await expect(panel(page)).toBeHidden();
  await expect(island(page, "Escalados")).toBeFocused();
});

test("pelo teclado, Enter abre a ilha na hora", async ({ page }) => {
  await openMap(page);
  await island(page, "Trajetória").focus();
  await page.keyboard.press("Enter");
  await expect(panel(page).getByText("UniFacens")).toBeVisible({ timeout: 1000 });
});

test("pilotar com as setas até uma ilha abre o conteúdo dela", async ({ page }) => {
  await openMap(page);
  await map(page).focus();
  await page.keyboard.down("ArrowUp");
  await expect(panel(page).getByRole("heading", { name: "Escalados" })).toBeVisible({ timeout: 10_000 });
  await page.keyboard.up("ArrowUp");
});

test("fora do mapa, as setas rolam a página", async ({ page }) => {
  await openMap(page);
  const before = await boat(page);
  await page.locator("#texto").getByRole("button", { name: "Letra" }).focus();
  const top = await page.evaluate(() => window.scrollY);
  await page.keyboard.press("ArrowDown");
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(top);
  expect(await boat(page)).toEqual(before);
});

test("o barco cruza a Red Line e chega ao tesouro", async ({ page }) => {
  await openMap(page);
  await island(page, "Laugh Tale").evaluate((button: HTMLElement) => button.click());
  await expect(panel(page).getByRole("heading", { name: "Você achou o tesouro" })).toBeVisible();
  await expect.poll(async () => (await boat(page)).x, { timeout: 15_000 }).toBeGreaterThan(2150);
});

test("no celular, arrastar rola a página e não muda o rumo", async ({ page, isMobile }) => {
  test.skip(!isMobile, "gesto de toque");
  await openMap(page);
  const before = await boat(page);
  const client = await page.context().newCDPSession(page);
  await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 120, y: 450 }] });
  for (let y = 430; y >= 200; y -= 20) {
    await client.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 120, y }] });
    await page.waitForTimeout(16);
  }
  await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
  await page.waitForTimeout(500);
  expect(await boat(page)).toEqual(before);
  await page.touchscreen.tap(60, 200);
  await expect.poll(() => boat(page)).not.toEqual(before);
});

test("girar a tela mantém o barco visível", async ({ page }) => {
  await openMap(page);
  await island(page, "Drive Pro").evaluate((button: HTMLElement) => button.click());
  await page.setViewportSize({ width: 740, height: 360 });
  await page.waitForTimeout(300);
  await page.setViewportSize({ width: 360, height: 740 });
  await page.waitForTimeout(500);
  const { x, y } = await boat(page);
  const [cameraX, cameraY, scale] = (await map(page).getAttribute("data-camera"))!.split(",").map(Number);
  expect((x - cameraX) * scale).toBeGreaterThan(0);
  expect((x - cameraX) * scale).toBeLessThan(360);
  expect((y - cameraY) * scale).toBeGreaterThan(0);
  expect((y - cameraY) * scale).toBeLessThan(740);
});

test.describe("movimento reduzido", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("o barco vai direto e a bússola percorre as sete ilhas e termina no tesouro", async ({ page }) => {
    await openMap(page);
    const compass = page.getByRole("button", { name: /^Próxima ilha/ });
    const seen = new Set<string>();
    for (let i = 0; i < 7; i++) {
      seen.add((await compass.innerText()).split("\n").pop()!);
      await compass.click();
      await expect(panel(page)).toBeVisible({ timeout: 1000 });
      await page.getByRole("button", { name: "Voltar ao mar" }).click();
    }
    expect([...seen].sort()).toEqual([...NAMES].sort());
    await expect(compass).toContainText("Laugh Tale");
    await compass.click();
    await expect(panel(page).getByRole("heading", { name: "Você achou o tesouro" })).toBeVisible();
    await expect(panel(page).getByRole("link", { name: "Contar que achei" })).toHaveAttribute(
      "href",
      `mailto:felipeluiz75@outlook.com?subject=${encodeURIComponent("Achei o tesouro")}`,
    );
    await page.getByRole("button", { name: "Voltar ao mar" }).click();
    await expect(compass).toContainText("Contato");
  });
});

test("clicar no mar fecha o painel", async ({ page, isMobile }) => {
  test.skip(isMobile, "o painel cobre quase todo o mar");
  await openMap(page);
  await island(page, "Contato").focus();
  await page.keyboard.press("Enter");
  await expect(panel(page)).toBeVisible();
  const { x, y } = await boat(page);
  await clickSea(page, x - 60, y + 60);
  await expect(panel(page)).toBeHidden();
});

test("o foco sobre o mar usa a cor de texto, que contrasta com a água", async ({ page }) => {
  await openMap(page);
  await island(page, "Escalados").focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await expect(island(page, "Escalados")).toHaveCSS("outline-color", "rgb(6, 43, 64)");
});

test.describe("revisão", () => {
  test("segurar a seta não fecha o painel que acabou de abrir", async ({ page }) => {
    await openMap(page);
    await map(page).focus();
    await page.keyboard.down("ArrowUp");
    await expect(async () => {
      await page.keyboard.down("ArrowUp"); // repetição automática do teclado
      await expect(panel(page)).toBeVisible({ timeout: 20 });
    }).toPass({ timeout: 10_000, intervals: [30] });
    for (let i = 0; i < 10; i++) {
      await page.keyboard.down("ArrowUp");
      await page.waitForTimeout(30);
    }
    await expect(panel(page)).toBeVisible();
    await page.keyboard.up("ArrowUp");
  });

  test("focar uma ilha distante traz a câmera sem deslocar o mapa", async ({ page }) => {
    await openMap(page);
    await island(page, "Society SaaS").focus();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Shift+Tab");
    await expect(island(page, "Society SaaS")).toBeInViewport({ ratio: 0.9 });
    expect(await map(page).evaluate((element) => [element.scrollLeft, element.scrollTop])).toEqual([0, 0]);
    await page.keyboard.press("Enter");
    const box = (await panel(page).boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
  });

  test("painel fechado antes da chegada não reabre sozinho", async ({ page }) => {
    await openMap(page);
    await island(page, "Escalados").focus();
    await page.keyboard.press("Enter");
    await expect(panel(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect.poll(async () => (await boat(page)).x, { timeout: 10_000 }).toBeGreaterThan(1200);
    await page.waitForTimeout(800);
    await expect(panel(page)).toBeHidden();
  });

  test("depois de fechar uma ilha, as setas e o WASD continuam pilotando", async ({ page }) => {
    await openMap(page);
    await island(page, "Escalados").focus();
    await page.keyboard.press("Enter");
    await page.keyboard.press("Escape");
    await page.waitForTimeout(4500);
    const before = await boat(page);
    await page.keyboard.down("W"); // com Caps Lock
    await page.waitForTimeout(700);
    const { x, y } = await boat(page);
    expect(Math.hypot(x - before.x, y - before.y)).toBeGreaterThan(25);
    await page.keyboard.up("w"); // solto sem Caps Lock
    await page.waitForTimeout(3000);
    const stopped = await boat(page);
    await page.waitForTimeout(400);
    const after = await boat(page);
    expect(Math.hypot(after.x - stopped.x, after.y - stopped.y)).toBeLessThan(3);
  });

  test("fechar as instruções com Esc também entrega o leme", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("dialog", { name: "Pegue o leme" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(map(page)).toBeFocused();
  });

  test("o botão de voltar continua visível ao rolar o painel, e a pinça funciona", async ({ page }) => {
    await openMap(page);
    await expect(map(page)).toHaveCSS("touch-action", "pan-y pinch-zoom");
    await island(page, "Trajetória").focus();
    await page.keyboard.press("Enter");
    await panel(page).evaluate((element) => element.scrollTo(0, element.scrollHeight));
    await expect(page.getByRole("button", { name: "Voltar ao mar" })).toBeInViewport();
  });
});
