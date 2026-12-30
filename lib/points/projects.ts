import type { Shape } from "./shapes";

/** Forma dos pontos de cada projeto. Projeto sem forma própria usa o mar. */
export const SHAPE_OF: Record<string, Shape> = {
  escalados: "som",
  society: "quadra",
  "drive-pro": "carro",
  estudos: "mar",
};
