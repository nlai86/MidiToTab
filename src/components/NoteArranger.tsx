import React, { useEffect, useState } from 'react';
import { Song, ArrangedNote, GuitarPosition } from '../types/music';
import { getValidPositions, autoArrange } from '../utils/guitarMapping';
import { GuitarFretboard } from './GuitarFretboard';
import { PositionOption } from './PositionOption';
import { TabDisplay } from './TabDisplay';
import { ChevronLeft, ChevronRight, Play, RotateCcw } from 'lucide-react';
interface NoteArrangerProps {
  song: Song;
  onBack: () => void;
}
export function NoteArranger({ song, onBack }: NoteArrangerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [arrangedNotes, setArrangedNotes] = useState<ArrangedNote[]>([]);
  // Initialize with auto-arranged positions
  useEffect(() => {
    const positions = autoArrange(song.notes);
    setArrangedNotes(
      song.notes.map((note, i) => ({
        ...note,
        position: positions[i],
      }))
    );
  }, [song]);
  const currentNote = arrangedNotes[currentIndex];
  const validPositions = currentNote ? getValidPositions(currentNote.midi) : [];
  const handlePositionSelect = (position: GuitarPosition) => {
    const newArrangement = [...arrangedNotes];
    newArrangement[currentIndex] = {
      ...currentNote,
      position
    };
    setArrangedNotes(newArrangement);
  };
  const progress = (currentIndex + 1) / song.notes.length * 100;
  if (!currentNote) return <div>Loading...</div>;
  return (
    <div className="w-full max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
      {/* Header / Progress */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="p-2 rounded-lg hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors">

            <RotateCcw className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-2xl font-bold text-white">{song.title}</h2>
            <p className="text-zinc-400 text-sm">
              Reviewing note {currentIndex + 1} of {song.notes.length}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-sm font-medium text-zinc-300">
              {currentNote.name}
            </div>
            <div className="text-xs text-zinc-500">Current Note</div>
          </div>
          <div className="w-12 h-12 rounded-full bg-zinc-800 flex items-center justify-center border border-zinc-700 text-amber-500 font-bold text-lg">
            {currentNote.name}
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
        <div
          className="h-full bg-amber-500 transition-all duration-300 ease-out"
          style={{
            width: `${progress}%`
          }} />

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Options */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-zinc-900/50 p-6 rounded-2xl border border-zinc-800/50">
            <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-4">
              Select Position
            </h3>
            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              {validPositions.map((pos, idx) =>
              <PositionOption
                key={`${pos.string}-${pos.fret}`}
                position={pos}
                isSelected={
                currentNote.position?.string === pos.string &&
                currentNote.position?.fret === pos.fret
                }
                onSelect={() => handlePositionSelect(pos)} />

              )}
            </div>
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center justify-between gap-4 pt-4">
            <button
              onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
              disabled={currentIndex === 0}
              className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-zinc-800 text-zinc-300 hover:bg-zinc-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium">

              <ChevronLeft className="w-4 h-4" />
              Previous
            </button>
            <button
              onClick={() =>
              setCurrentIndex((prev) =>
              Math.min(song.notes.length - 1, prev + 1)
              )
              }
              disabled={currentIndex === song.notes.length - 1}
              className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-zinc-800 text-zinc-300 hover:bg-zinc-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium">

              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right Column: Visualizer & Tab */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-zinc-950 p-1 rounded-2xl border border-zinc-800 shadow-inner">
            <GuitarFretboard
              highlightedPositions={validPositions}
              selectedPosition={currentNote.position}
              onSelect={handlePositionSelect} />

          </div>

          <TabDisplay
            arrangedNotes={arrangedNotes}
            currentNoteIndex={currentIndex}
            onNoteSelect={setCurrentIndex}
          />
        </div>
      </div>
    </div>);

}