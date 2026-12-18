import { expect, it } from "vitest";

import { transposeChord } from "@/lib/chords";

it.each([
  ["G", 2, "A"],
  ["B", 1, "C"],
  ["C", -1, "B"],
  ["F#m7", 1, "Gm7"],
  ["D/F#", 2, "E/G#"],
  ["Bb", 2, "C"],
  ["G", 12, "G"],
  ["G", -26, "F"],
])("transpõe %s em %i semitons para %s", (chord, semitones, expected) => {
  expect(transposeChord(chord, semitones)).toBe(expected);
});
