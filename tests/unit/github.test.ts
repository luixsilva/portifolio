import { afterEach, expect, it, vi } from "vitest";

import { enrichProjects } from "@/lib/github";

const project = { title: "X", code: "https://github.com/a/b" };

afterEach(() => vi.unstubAllGlobals());

it("mantém os dados locais quando a API responde 403", async () => {
  vi.stubGlobal("fetch", async () => new Response("{}", { status: 403 }));
  expect(await enrichProjects([project])).toEqual([project]);
});

it("mantém os dados locais quando a rede falha", async () => {
  vi.stubGlobal("fetch", async () => {
    throw new TypeError("sem rede");
  });
  expect(await enrichProjects([project])).toEqual([project]);
});

it("acrescenta as estrelas quando a API responde", async () => {
  vi.stubGlobal("fetch", async () => Response.json({ stargazers_count: 3 }));
  const [result] = await enrichProjects([project]);
  expect(result).toMatchObject({ title: "X", github: { stars: 3 } });
});
