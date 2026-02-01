import React from 'react';
import { GuitarPosition } from '../types/music';
import { ArrowRight } from 'lucide-react';
interface PositionOptionProps {
  position: GuitarPosition;
  isSelected: boolean;
  onSelect: () => void;
  difficulty?: 'Easy' | 'Medium' | 'Hard'; // Could be calculated based on distance from prev note
}
export function PositionOption({
  position,
  isSelected,
  onSelect
}: PositionOptionProps) {
  return (
    <button
      onClick={onSelect}
      className={`
        relative group flex items-center justify-between p-4 rounded-xl border transition-all duration-200 w-full text-left
        ${isSelected ? 'bg-amber-500/10 border-amber-500/50 shadow-[0_0_20px_rgba(245,158,11,0.1)]' : 'bg-zinc-800/50 border-zinc-700 hover:bg-zinc-800 hover:border-zinc-600'}
      `}>

      <div className="flex items-center gap-4">
        <div
          className={`
          w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm
          ${isSelected ? 'bg-amber-500 text-zinc-900' : 'bg-zinc-700 text-zinc-400 group-hover:bg-zinc-600'}
        `}>

          {position.note}
        </div>
        <div>
          <div
            className={`font-medium ${isSelected ? 'text-amber-500' : 'text-zinc-200'}`}>

            String {position.string}
          </div>
          <div className="text-sm text-zinc-500">Fret {position.fret}</div>
        </div>
      </div>

      {isSelected &&
      <ArrowRight className="w-5 h-5 text-amber-500 animate-pulse" />
      }
    </button>);

}