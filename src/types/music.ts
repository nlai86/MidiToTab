export interface MidiNote {
  midi: number;
  name: string;
  time: number;
  duration: number;
  velocity: number;
}

export interface GuitarPosition {
  string: number; // 1-6, where 6 is Low E, 1 is High E
  fret: number; // 0-24
  note: string; // e.g., "C#4"
}

export interface ArrangedNote extends MidiNote {
  position: GuitarPosition | null;
}

export interface ParsedTrack {
  index: number;
  name: string;
  instrument: string;
  noteCount: number;
  notes: MidiNote[];
}

export interface ParsedMidi {
  name: string;
  tracks: ParsedTrack[];
}

export interface Song {
  title: string;
  notes: MidiNote[];
}