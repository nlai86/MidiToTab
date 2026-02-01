import React, { useRef, useEffect, useState } from 'react';
import { ArrangedNote } from '../types/music';
import { generateAsciiTab, generateTabData } from '../utils/guitarMapping';
import { Copy, Check } from 'lucide-react';

const STRING_LABELS = ['e', 'B', 'G', 'D', 'A', 'E'];

interface TabDisplayProps {
  arrangedNotes: ArrangedNote[];
  currentNoteIndex: number;
  onNoteSelect: (index: number) => void;
}

export function TabDisplay({ arrangedNotes, currentNoteIndex, onNoteSelect }: TabDisplayProps) {
  const [copied, setCopied] = useState(false);
  const activeRef = useRef<HTMLButtonElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const columns = generateTabData(arrangedNotes);

  const handleCopy = () => {
    const tab = generateAsciiTab(arrangedNotes);
    navigator.clipboard.writeText(tab);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Scroll the active note into view
  useEffect(() => {
    if (activeRef.current && scrollRef.current) {
      activeRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center',
      });
    }
  }, [currentNoteIndex]);

  return (
    <div className="w-full bg-zinc-950 rounded-xl border border-zinc-800 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 bg-zinc-900 border-b border-zinc-800">
        <span className="text-xs font-mono text-zinc-400 uppercase tracking-wider">
          Tablature Output
        </span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-2 text-xs font-medium text-zinc-400 hover:text-white transition-colors"
        >
          {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
          {copied ? 'Copied!' : 'Copy to Clipboard'}
        </button>
      </div>
      <div ref={scrollRef} className="p-4 overflow-x-auto">
        {columns.length === 0 ? (
          <pre className="font-mono text-sm text-amber-500/90 leading-relaxed whitespace-pre">
            {STRING_LABELS.map((s) => `${s}|----`).join('\n')}
          </pre>
        ) : (
          <div className="inline-flex font-mono text-sm leading-relaxed select-none">
            {/* String labels column */}
            <div className="flex flex-col shrink-0">
              {STRING_LABELS.map((label) => (
                <div key={label} className="h-6 flex items-center text-zinc-500">
                  {label}|
                </div>
              ))}
            </div>

            {/* Note columns */}
            {columns.map((col, colIdx) => {
              // Does this column contain the currently selected note?
              const containsCurrent = col.cells.some(
                (c) => c !== null && c.noteIndex === currentNoteIndex
              );

              return (
                <div key={colIdx} className="flex flex-col shrink-0">
                  {col.cells.map((cell, stringIdx) => {
                    const isActive = cell !== null && cell.noteIndex === currentNoteIndex;

                    if (cell !== null) {
                      const fretStr = cell.fret.toString().padStart(col.maxWidth, ' ');
                      return (
                        <button
                          key={stringIdx}
                          ref={isActive ? activeRef : undefined}
                          onClick={() => onNoteSelect(cell.noteIndex)}
                          className={`h-6 px-0.5 cursor-pointer transition-colors rounded-sm ${
                            isActive
                              ? 'text-zinc-900 bg-amber-500 font-bold'
                              : containsCurrent
                                ? 'text-amber-500/70 hover:text-amber-400 hover:bg-zinc-800'
                                : 'text-amber-500/90 hover:text-amber-400 hover:bg-zinc-800'
                          }`}
                        >
                          -{fretStr}-
                        </button>
                      );
                    }

                    return (
                      <div key={stringIdx} className="h-6 text-amber-500/30">
                        -{'-'.repeat(col.maxWidth)}-
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
