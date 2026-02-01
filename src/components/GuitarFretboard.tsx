import React from 'react';
import { GuitarPosition } from '../types/music';
interface GuitarFretboardProps {
  highlightedPositions: GuitarPosition[];
  selectedPosition: GuitarPosition | null;
  onSelect: (pos: GuitarPosition) => void;
}
export function GuitarFretboard({
  highlightedPositions,
  selectedPosition,
  onSelect
}: GuitarFretboardProps) {
  const strings = [1, 2, 3, 4, 5, 6]; // 1 is High E (top visually in tab, but let's render standard view)
  // Let's render standard view: High E at top (String 1), Low E at bottom (String 6)
  const frets = Array.from(
    {
      length: 16
    },
    (_, i) => i
  ); // Show first 15 frets + open
  const getMarkerOpacity = (fret: number) => {
    return [3, 5, 7, 9, 12, 15].includes(fret) ? 1 : 0;
  };
  return (
    <div className="w-full overflow-x-auto bg-zinc-900 p-8 rounded-xl border border-zinc-800 shadow-2xl">
      <div className="relative min-w-[800px] select-none">
        {/* Fretboard Wood Texture/Background */}
        <div className="absolute inset-0 bg-zinc-800/50 rounded-lg" />

        {/* Frets (Vertical Lines) */}
        <div className="absolute inset-0 flex justify-between px-8 pointer-events-none">
          {frets.map((fret) =>
          <div
            key={fret}
            className={`relative flex flex-col items-center h-full ${fret === 0 ? 'border-r-4 border-zinc-500' : 'border-r border-zinc-600'}`}
            style={{
              width: `${100 / frets.length}%`
            }}>

              {/* Fret Number */}
              <span className="absolute -bottom-8 text-xs text-zinc-500 font-mono">
                {fret}
              </span>

              {/* Fret Marker Dots */}
              {getMarkerOpacity(fret) === 1 &&
            <div
              className={`absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-zinc-700 ${fret === 12 ? 'flex gap-4' : ''}`}>

                  {fret === 12 &&
              <div className="w-4 h-4 rounded-full bg-zinc-700 -ml-6" />
              }
                </div>
            }
            </div>
          )}
        </div>

        {/* Strings (Horizontal Lines) */}
        <div className="relative flex flex-col justify-between py-4 h-48">
          {strings.map((stringNum) =>
          <div key={stringNum} className="relative w-full group">
              {/* The String Line */}
              <div
              className="w-full bg-zinc-400 shadow-sm transition-colors group-hover:bg-zinc-300"
              style={{
                height: `${stringNum * 0.5 + 1}px`
              }} // Thicker strings for lower notes
            />

              {/* Interactive Hit Area for Positions */}
              <div className="absolute top-1/2 -translate-y-1/2 w-full h-8 flex justify-between px-8 pointer-events-none">
                {frets.map((fret) => {
                const isHighlighted = highlightedPositions.some(
                  (p) => p.string === stringNum && p.fret === fret
                );
                const isSelected =
                selectedPosition?.string === stringNum &&
                selectedPosition?.fret === fret;
                if (!isHighlighted && !isSelected)
                return (
                  <div
                    key={fret}
                    style={{
                      width: `${100 / frets.length}%`
                    }} />);


                return (
                  <div
                    key={fret}
                    className="pointer-events-auto flex items-center justify-center relative z-10"
                    style={{
                      width: `${100 / frets.length}%`,
                      transform: 'translateX(50%)'
                    }}>

                      <button
                      onClick={() => {
                        const pos = highlightedPositions.find(
                          (p) => p.string === stringNum && p.fret === fret
                        );
                        if (pos) onSelect(pos);
                      }}
                      className={`
                          w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-200
                          ${isSelected ? 'bg-amber-500 text-zinc-900 scale-125 shadow-[0_0_15px_rgba(245,158,11,0.5)]' : 'bg-zinc-700 text-zinc-300 hover:bg-amber-500/50 hover:text-white hover:scale-110 cursor-pointer ring-2 ring-zinc-600'}
                        `}>

                        {
                      highlightedPositions.find(
                        (p) => p.string === stringNum && p.fret === fret
                      )?.note
                      }
                      </button>
                    </div>);

              })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>);

}