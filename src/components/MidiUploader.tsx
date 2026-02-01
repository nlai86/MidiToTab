import React, { useCallback, useState } from 'react';
import { Upload, Music } from 'lucide-react';
interface MidiUploaderProps {
  onUpload: (file: File) => void;
  onDemo: () => void;
  isProcessing: boolean;
}
export function MidiUploader({
  onUpload,
  onDemo,
  isProcessing
}: MidiUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);
  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);
  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file && (file.name.endsWith('.mid') || file.name.endsWith('.midi'))) {
        onUpload(file);
      }
    },
    [onUpload]
  );
  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        onUpload(file);
      }
    },
    [onUpload]
  );
  return (
    <div className="w-full max-w-xl mx-auto">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          relative overflow-hidden rounded-2xl border-2 border-dashed transition-all duration-300
          flex flex-col items-center justify-center p-12 text-center
          ${isDragging ? 'border-amber-500 bg-amber-500/5 scale-[1.02]' : 'border-zinc-700 bg-zinc-800/30 hover:bg-zinc-800/50 hover:border-zinc-600'}
        `}>

        <div className="bg-zinc-800 p-4 rounded-full mb-6 shadow-xl ring-1 ring-white/10">
          <Upload
            className={`w-8 h-8 ${isDragging ? 'text-amber-500' : 'text-zinc-400'}`} />

        </div>

        <h3 className="text-xl font-bold text-white mb-2">Upload MIDI File</h3>
        <p className="text-zinc-400 mb-8 max-w-xs mx-auto">
          Drag and drop your .mid file here, or click to browse your computer.
        </p>

        <div className="flex flex-col gap-4 w-full max-w-xs">
          <label className="relative cursor-pointer">
            <input
              type="file"
              accept=".mid,.midi"
              onChange={handleFileChange}
              className="hidden"
              disabled={isProcessing} />

            <span className="flex items-center justify-center w-full py-3 px-4 bg-white text-zinc-900 font-semibold rounded-lg hover:bg-zinc-100 transition-colors">
              {isProcessing ? 'Processing...' : 'Select File'}
            </span>
          </label>

          <div className="relative flex items-center py-2">
            <div className="flex-grow border-t border-zinc-700"></div>
            <span className="flex-shrink-0 mx-4 text-zinc-600 text-xs uppercase tracking-widest">
              Or
            </span>
            <div className="flex-grow border-t border-zinc-700"></div>
          </div>

          <button
            onClick={onDemo}
            className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-zinc-700 text-white font-medium rounded-lg hover:bg-zinc-600 transition-colors">

            <Music className="w-4 h-4" />
            Try Demo Song
          </button>
        </div>
      </div>
    </div>);

}