import { expect, type Page, test } from "@playwright/test";

const points = (page: Page) => page.getByTestId("pontos");
const entry = (page: Page, name: string) => page.locator("#projetos").getByRole("link", { name });

const watchErrors = (page: Page) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
  return errors;
};

test("a primeira tela diz quem é e o que faz", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Desenvolvedor full stack" })).toBeInViewport();
  await expect(page.getByText("Luiz Silva / Sistemas web e mobile")).toBeInViewport();
  await expect(points(page)).toHaveAttribute("data-current", "onda");
  await expect(page.getByText("Trajetória")).toHaveCount(0);
  await expect(page.getByText("Experiência")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("apontar um projeto muda a forma, e o clique abre o projeto certo", async ({ page, isMobile }) => {
  test.skip(isMobile, "não há mouse");
  await page.goto("/");
  await entry(page, "Society SaaS").hover();
  await expect(points(page)).toHaveAttribute("data-current", "quadra");
  await entry(page, "Drive Pro").hover();
  await expect(points(page)).toHaveAttribute("data-current", "carro");
  await expect(page.locator("#projetos [data-active]")).toHaveCount(1);
  await points(page).evaluate((canvas) => canvas.setAttribute("data-mesmo", ""));
  await entry(page, "Drive Pro").click();
  await expect(page).toHaveURL(/\/projetos#drive-pro$/);
  await expect(page.getByRole("heading", { level: 2, name: "Drive Pro" })).toBeInViewport();
  // O canvas sobrevive à troca de página: os pontos se transformam sem recarregar.
  await expect(points(page)).toHaveAttribute("data-mesmo", "");
});

test("pelo teclado, o foco acende o projeto", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Ver projetos" }).focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(entry(page, "Society SaaS")).toBeFocused();
  await expect(points(page)).toHaveAttribute("data-current", "quadra");
  await expect(entry(page, "Society SaaS").getByRole("heading")).toHaveCSS("color", "rgb(255, 255, 255)");
});

test("no celular, rolar troca a forma e o toque não prende o destaque", async ({ page, isMobile }) => {
  test.skip(!isMobile, "gesto de toque");
  await page.goto("/");
  for (const [name, shape] of [["Escalados", "som"], ["Drive Pro", "carro"], ["Society SaaS", "quadra"]]) {
    await entry(page, name).evaluate((link) => {
      const top = link.getBoundingClientRect().top + scrollY;
      scrollTo({ top: top - innerHeight * 0.4, behavior: "instant" });
    });
    await expect(points(page)).toHaveAttribute("data-current", shape);
  }
});

test("o link direto abre no projeto, com a forma dele", async ({ page }) => {
  await page.goto("/projetos#drive-pro");
  await expect(page.getByRole("heading", { level: 2, name: "Drive Pro" })).toBeInViewport();
  await expect(points(page)).toHaveAttribute("data-current", "carro");
});

test("o Escalados não tem links e o Drive Pro avisa que está em desenvolvimento", async ({ page }) => {
  await page.goto("/projetos");
  const escalados = page.getByRole("article", { name: "Escalados" });
  await expect(escalados).toHaveCount(1);
  await expect(escalados.getByRole("link")).toHaveCount(0);
  await expect(page.getByRole("article", { name: "Drive Pro" }).getByText(/^Em desenvolvimento/)).toBeVisible();
});

test("a amostra de palco transpõe e esconde os acordes", async ({ page }) => {
  await page.goto("/projetos");
  const stage = page.getByTestId("palco");
  await expect(stage.getByTestId("acorde").first()).toHaveText("G");
  const rowOf = async (name: string) => (await stage.getByRole("button", { name, exact: true }).boundingBox())!.y;
  expect(await rowOf("Subir o tom")).toBe(await rowOf("Cifra"));
  await stage.getByRole("button", { name: "Subir o tom" }).click();
  await stage.getByRole("button", { name: "Subir o tom" }).click();
  await expect(stage.getByTestId("acorde").first()).toHaveText("A");
  await stage.getByRole("button", { name: "Letra" }).click();
  await expect(stage.getByTestId("acorde")).toHaveCount(0);
});

test("o fim dos projetos traz o barco e leva ao contato", async ({ page }) => {
  await page.goto("/projetos");
  await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
  await expect(points(page)).toHaveAttribute("data-current", "barco");
  await page.getByRole("link", { name: "Vamos conversar" }).click();
  await expect(page.getByRole("heading", { name: "O que te trouxe aqui?" })).toBeInViewport();
});

test("o contato preenche o assunto e agita o mar", async ({ page }) => {
  await page.goto("/#contato");
  await expect(points(page)).toHaveAttribute("data-current", "barco");
  const contact = page.locator("#contato");
  await contact.getByRole("button", { name: "Tenho uma vaga" }).click();
  await expect(contact).toHaveAttribute("data-water", "ondas");
  await expect(contact.getByRole("link", { name: "felipeluiz75@outlook.com" })).toHaveAttribute(
    "href",
    `mailto:felipeluiz75@outlook.com?subject=${encodeURIComponent("Vaga para desenvolvedor")}`,
  );
});

test("o rodapé leva ao mapa, e o tema do mapa não vaza para o site", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("carta:instrucoes", "vistas"));
  await page.goto("/");
  await page.getByRole("link", { name: "Navegar pelo mapa" }).click();
  await page.waitForSelector("[data-testid=mapa][data-boat]");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.getByRole("button", { name: "Noite" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: "Dia" }).click();
  await page.getByRole("link", { name: "Ver o site" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Desenvolvedor full stack" })).toBeVisible();
  await expect(page.locator("html")).toHaveCSS("background-color", "rgb(0, 0, 0)");
  await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");
});

for (const path of ["/", "/projetos", "/mapa"]) {
  test(`${path}: nada passa da largura da tela e há imagem para compartilhar`, async ({ page, request }) => {
    await page.goto(path);
    expect(
      await page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - innerWidth),
    ).toBeLessThanOrEqual(0);
    const image = await page.locator('meta[property="og:image"]').first().getAttribute("content");
    const { pathname, search } = new URL(image!);
    const response = await request.get(pathname + search);
    expect(response.headers()["content-type"]).toBe("image/png");
  });
}

test("os textos e botões cabem na tela", async ({ page }) => {
  for (const path of ["/", "/projetos"]) {
    await page.goto(path);
    const outside = await page.evaluate(() =>
      [...document.querySelectorAll("main :is(h2, h3, p, li, a, button), h1 > span")]
        .filter((element) => !element.classList.contains("sr-only"))
        .filter((element) => element.getBoundingClientRect().right > innerWidth + 1 || element.scrollWidth > element.clientWidth + 6 && getComputedStyle(element).display !== "inline")
        .map((element) => element.textContent),
    );
    expect(outside).toEqual([]);
  }
});

test.describe("movimento reduzido", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("os pontos ficam parados e trocam de forma na hora", async ({ page }) => {
    await page.goto("/");
    await expect(points(page)).toHaveAttribute("data-current", "onda");
    const before = await page.screenshot();
    await page.waitForTimeout(500);
    expect((await page.screenshot()).equals(before)).toBe(true);
    await page.goto("/projetos#society");
    await expect(points(page)).toHaveAttribute("data-current", "quadra");
  });
});

test("sem WebGL, a página continua completa", async ({ page }) => {
  const errors = watchErrors(page);
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto("/");
  await expect(points(page)).toHaveAttribute("data-current", "onda");
  await expect(entry(page, "Escalados")).toBeVisible();
  expect(errors).toEqual([]);
});

test.describe("sem JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("todo o conteúdo está no HTML", async ({ page }) => {
    await page.goto("/");
    for (const text of ["Escalados", "Society SaaS", "Drive Pro", "felipeluiz75@outlook.com"])
      await expect(page.getByText(text).first()).toBeVisible();
    await page.goto("/projetos");
    for (const text of ["Reserva por página pública", "Cadastro de veículos com consumo", "Cronômetro", "Adivinhe o Número"])
      await expect(page.getByText(text).first()).toBeVisible();
  });
});
