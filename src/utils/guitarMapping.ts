import { GuitarPosition } from '../types/music';

// Standard Tuning MIDI numbers for open strings
// 6: E2 (40), 5: A2 (45), 4: D3 (50), 3: G3 (55), 2: B3 (59), 1: E4 (64)
const STRING_TUNING = [
{ string: 6, openMidi: 40, name: 'E' },
{ string: 5, openMidi: 45, name: 'A' },
{ string: 4, openMidi: 50, name: 'D' },
{ string: 3, openMidi: 55, name: 'G' },
{ string: 2, openMidi: 59, name: 'B' },
{ string: 1, openMidi: 64, name: 'e' }];


const NOTE_NAMES = [
'C',
'C#',
'D',
'D#',
'E',
'F',
'F#',
'G',
'G#',
'A',
'A#',
'B'];


export function getNoteName(midi: number): string {
  const noteIndex = midi % 12;
  const octave = Math.floor(midi / 12) - 1;
  return `${NOTE_NAMES[noteIndex]}${octave}`;
}

export function getValidPositions(midiNote: number): GuitarPosition[] {
  const positions: GuitarPosition[] = [];
  const MAX_FRET = 24;

  STRING_TUNING.forEach((str) => {
    const fret = midiNote - str.openMidi;
    if (fret >= 0 && fret <= MAX_FRET) {
      positions.push({
        string: str.string,
        fret: fret,
        note: getNoteName(midiNote)
      });
    }
  });

  // Sort by string (low to high) for consistent display
  return positions.sort((a, b) => b.string - a.string);
}

export function autoArrange(
  notes: { midi: number; time: number }[]
): (GuitarPosition | null)[] {
  const result: (GuitarPosition | null)[] = [];
  let anchorFret = 3; // Start near the low frets

  // Group notes by time so we can handle chords together
  interface NoteEntry {
    index: number;
    midi: number;
    time: number;
  }
  const groups: NoteEntry[][] = [];
  let currentGroup: NoteEntry[] = [];
  let currentTime = -1;

  for (let i = 0; i < notes.length; i++) {
    const entry = { index: i, midi: notes[i].midi, time: notes[i].time };
    if (Math.abs(notes[i].time - currentTime) < 0.01) {
      currentGroup.push(entry);
    } else {
      if (currentGroup.length > 0) groups.push(currentGroup);
      currentGroup = [entry];
      currentTime = notes[i].time;
    }
  }
  if (currentGroup.length > 0) groups.push(currentGroup);

  // Pre-fill result array
  for (let i = 0; i < notes.length; i++) result.push(null);

  for (const group of groups) {
    const usedStrings = new Set<number>();
    const chosen: { index: number; pos: GuitarPosition }[] = [];

    // Sort group notes by MIDI value (low to high) so lower notes get
    // assigned to lower (thicker) strings first — more natural for guitar
    const sorted = [...group].sort((a, b) => a.midi - b.midi);

    for (const entry of sorted) {
      const positions = getValidPositions(entry.midi).filter(
        (p) => !usedStrings.has(p.string)
      );

      if (positions.length === 0) {
        // Fallback: allow any valid position even if string is reused
        const fallback = getValidPositions(entry.midi);
        if (fallback.length > 0) {
          const best = fallback.reduce((a, b) =>
            Math.abs(a.fret - anchorFret) <= Math.abs(b.fret - anchorFret) ? a : b
          );
          chosen.push({ index: entry.index, pos: best });
        }
        continue;
      }

      // Pick position closest to anchor fret, tie-break by lower fret
      const best = positions.reduce((a, b) => {
        const distA = Math.abs(a.fret - anchorFret);
        const distB = Math.abs(b.fret - anchorFret);
        if (distA !== distB) return distA < distB ? a : b;
        return a.fret <= b.fret ? a : b;
      });

      usedStrings.add(best.string);
      chosen.push({ index: entry.index, pos: best });
    }

    // Update anchor to the average fret of this group
    if (chosen.length > 0) {
      anchorFret = Math.round(
        chosen.reduce((sum, c) => sum + c.pos.fret, 0) / chosen.length
      );
    }

    for (const c of chosen) {
      result[c.index] = c.pos;
    }
  }

  return result;
}

export interface TabCell {
  fret: number;
  noteIndex: number;
}

export interface TabColumn {
  // One entry per string (index 0 = string 1 high e, index 5 = string 6 low E)
  cells: (TabCell | null)[];
  maxWidth: number;
}

export function generateTabData(
  arrangedNotes: { position: GuitarPosition | null; time: number }[]
): TabColumn[] {
  const indexed = arrangedNotes
    .map((n, i) => ({ ...n, noteIndex: i }))
    .filter((n) => n.position !== null)
    .sort((a, b) => a.time - b.time);

  if (indexed.length === 0) return [];

  // Group by time
  const groups: typeof indexed[] = [];
  let currentGroup: typeof indexed = [];
  let currentTime = -1;

  for (const note of indexed) {
    if (Math.abs(note.time - currentTime) < 0.01) {
      currentGroup.push(note);
    } else {
      if (currentGroup.length > 0) groups.push(currentGroup);
      currentGroup = [note];
      currentTime = note.time;
    }
  }
  if (currentGroup.length > 0) groups.push(currentGroup);

  return groups.map((group) => {
    const maxWidth = Math.max(
      ...group.map((n) => n.position!.fret.toString().length)
    );
    const cells: (TabCell | null)[] = [null, null, null, null, null, null];

    for (const note of group) {
      const stringIdx = note.position!.string - 1;
      cells[stringIdx] = { fret: note.position!.fret, noteIndex: note.noteIndex };
    }

    return { cells, maxWidth };
  });
}

export function generateAsciiTab(
  arrangedNotes: { position: GuitarPosition | null; time: number }[]
): string {
  const lines: string[][] = [
    ['e|'], // String 1 (High E)
    ['B|'], // String 2
    ['G|'], // String 3
    ['D|'], // String 4
    ['A|'], // String 5
    ['E|'], // String 6 (Low E)
  ];

  // Filter to only arranged notes and sort by time
  const validNotes = arrangedNotes
    .filter((n) => n.position !== null)
    .sort((a, b) => a.time - b.time);

  if (validNotes.length === 0) {
    return lines.map((line) => line[0] + '----').join('\n');
  }

  // Group notes by time to handle chords (simultaneous notes)
  const groups: { position: GuitarPosition; time: number }[][] = [];
  let currentGroup: { position: GuitarPosition; time: number }[] = [];
  let currentTime = -1;

  for (const note of validNotes) {
    if (Math.abs(note.time - currentTime) < 0.01) {
      currentGroup.push(note as { position: GuitarPosition; time: number });
    } else {
      if (currentGroup.length > 0) groups.push(currentGroup);
      currentGroup = [note as { position: GuitarPosition; time: number }];
      currentTime = note.time;
    }
  }
  if (currentGroup.length > 0) groups.push(currentGroup);

  // Render each group as a single column
  for (const group of groups) {
    // Find the widest fret number in this group for alignment
    const maxWidth = Math.max(...group.map((n) => n.position.fret.toString().length));

    for (let i = 0; i < 6; i++) {
      const stringNum = i + 1; // lines[0] = string 1, lines[5] = string 6
      const match = group.find((n) => n.position.string === stringNum);
      if (match) {
        const fretStr = match.position.fret.toString().padStart(maxWidth, ' ');
        lines[i].push(`-${fretStr}-`);
      } else {
        lines[i].push(`-${'-'.repeat(maxWidth)}-`);
      }
    }
  }

  return lines.map((line) => line.join('')).join('\n');
}