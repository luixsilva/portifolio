import { expect, it } from "vitest";

import { projects } from "@/data/portfolio";

it("Escalados vem primeiro e não tem links", () => {
  expect(projects[0].id).toBe("escalados");
  expect(projects[0].link ?? projects[0].code).toBeUndefined();
});

it("Drive Pro avisa que está em desenvolvimento", () => {
  const drivePro = projects.find((project) => project.id === "drive-pro");
  expect(drivePro?.note).toMatch(/em desenvolvimento/i);
});
