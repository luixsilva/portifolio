const NOTES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const FLATS: Record<string, string> = { Db: "C#", Eb: "D#", Gb: "F#", Ab: "G#", Bb: "A#", Cb: "B", Fb: "E" };

/** Transpõe a tônica e o baixo de um acorde, preservando o resto da cifra. */
export function transposeChord(chord: string, semitones: number): string {
  return chord.replace(/(^|\/)([A-G][#b]?)/g, (_, separator: string, note: string) => {
    const index = NOTES.indexOf(FLATS[note] ?? note);
    return separator + NOTES[(((index + semitones) % 12) + 12) % 12];
  });
}
