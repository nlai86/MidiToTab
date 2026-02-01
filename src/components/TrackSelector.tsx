import React from 'react';
import { ParsedTrack } from '../types/music';
import { Music, Layers } from 'lucide-react';

interface TrackSelectorProps {
  midiName: string;
  tracks: ParsedTrack[];
  onSelect: (track: ParsedTrack) => void;
  onBack: () => void;
}

export function TrackSelector({ midiName, tracks, onSelect, onBack }: TrackSelectorProps) {
  return (
    <div className="w-full max-w-2xl mx-auto animate-in fade-in duration-500">
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 bg-zinc-800 px-4 py-2 rounded-full border border-zinc-700 mb-6">
          <Layers className="w-4 h-4 text-amber-500" />
          <span className="text-sm text-zinc-300 font-medium">{midiName}</span>
        </div>
        <h2 className="text-3xl font-bold text-white mb-3">Select a Track</h2>
        <p className="text-zinc-400">
          This MIDI file has {tracks.length} track{tracks.length > 1 ? 's' : ''} with notes.
          Choose which one to arrange for guitar.
        </p>
      </div>

      <div className="space-y-3">
        {tracks.map((track) => (
          <button
            key={track.index}
            onClick={() => onSelect(track)}
            className="w-full flex items-center gap-4 p-5 rounded-xl bg-zinc-900/50 border border-zinc-800/50 hover:bg-zinc-800 hover:border-zinc-700 transition-all duration-200 text-left group"
          >
            <div className="w-12 h-12 rounded-lg bg-zinc-800 flex items-center justify-center border border-zinc-700 group-hover:border-amber-500/50 group-hover:bg-amber-500/10 transition-colors">
              <Music className="w-5 h-5 text-zinc-400 group-hover:text-amber-500 transition-colors" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-white truncate">{track.name}</div>
              <div className="text-sm text-zinc-500">
                {track.instrument} &middot; {track.noteCount} note{track.noteCount !== 1 ? 's' : ''}
              </div>
            </div>
            <div className="text-xs font-mono text-zinc-600 bg-zinc-800 px-3 py-1 rounded-full">
              Track {track.index + 1}
            </div>
          </button>
        ))}
      </div>

      <div className="mt-8 text-center">
        <button
          onClick={onBack}
          className="text-sm text-zinc-500 hover:text-zinc-300 transition-colors"
        >
          &larr; Upload a different file
        </button>
      </div>
    </div>
  );
}
