import { createContext } from "react";

export type Water = "ondas" | "brilho" | "calma";

/** Deixa o conteúdo da ilha Contato mexer com a água do mapa. Fora do mapa, não faz nada. */
export const WaterContext = createContext<(water: Water) => void>(() => {});
