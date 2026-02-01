import { Midi } from '@tonejs/midi';
import { Song, MidiNote, ParsedMidi, ParsedTrack } from '../types/music';
import { getNoteName } from './guitarMapping';

export const DEMO_SONG: Song = {
  title: "Demo - C Major Scale + A Chord",
  notes: [
    { midi: 48, name: 'C3', time: 0, duration: 0.5, velocity: 0.8 },
    { midi: 50, name: 'D3', time: 0.5, duration: 0.5, velocity: 0.8 },
    { midi: 52, name: 'E3', time: 1.0, duration: 0.5, velocity: 0.8 },
    { midi: 53, name: 'F3', time: 1.5, duration: 0.5, velocity: 0.8 },
    { midi: 55, name: 'G3', time: 2.0, duration: 0.5, velocity: 0.8 },
    { midi: 57, name: 'A3', time: 2.5, duration: 0.5, velocity: 0.8 },
    { midi: 59, name: 'B3', time: 3.0, duration: 0.5, velocity: 0.8 },
    { midi: 60, name: 'C4', time: 3.5, duration: 0.5, velocity: 0.8 },
    { midi: 45, name: 'A2', time: 4.0, duration: 1, velocity: 0.8 },
    { midi: 52, name: 'E3', time: 4.0, duration: 1, velocity: 0.8 },
    { midi: 57, name: 'A3', time: 4.0, duration: 1, velocity: 0.8 },
    { midi: 61, name: 'C#4', time: 4.0, duration: 1, velocity: 0.8 },
  ],
};

export async function parseMidiFile(file: File): Promise<ParsedMidi> {
  const arrayBuffer = await file.arrayBuffer();
  const midi = new Midi(arrayBuffer);

  const tracks: ParsedTrack[] = midi.tracks
    .map((track, index) => {
      const notes: MidiNote[] = track.notes.map((note) => ({
        midi: note.midi,
        name: getNoteName(note.midi),
        time: note.time,
        duration: note.duration,
        velocity: note.velocity,
      }));

      return {
        index,
        name: track.name || `Track ${index + 1}`,
        instrument: track.instrument?.name || 'Unknown',
        noteCount: notes.length,
        notes,
      };
    })
    .filter((track) => track.noteCount > 0);

  if (tracks.length === 0) {
    throw new Error('No tracks with notes found in this MIDI file.');
  }

  return {
    name: file.name.replace(/\.(mid|midi)$/i, ''),
    tracks,
  };
}
