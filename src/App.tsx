import React, { useState } from 'react';
import { MidiUploader } from './components/MidiUploader';
import { NoteArranger } from './components/NoteArranger';
import { TrackSelector } from './components/TrackSelector';
import { parseMidiFile, DEMO_SONG } from './utils/midiParser';
import { Song, ParsedMidi } from './types/music';
import { Guitar } from 'lucide-react';

export function App() {
  const [song, setSong] = useState<Song | null>(null);
  const [parsedMidi, setParsedMidi] = useState<ParsedMidi | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleUpload = async (file: File) => {
    setIsProcessing(true);
    setError(null);
    try {
      const result = await parseMidiFile(file);
      if (result.tracks.length === 1) {
        // Single track — skip selection and go straight to arranger
        setSong({
          title: result.name,
          notes: result.tracks[0].notes,
        });
      } else {
        // Multiple tracks — show track selector
        setParsedMidi(result);
      }
    } catch (err) {
      console.error('Failed to parse MIDI', err);
      setError(
        err instanceof Error
          ? err.message
          : 'Could not parse MIDI file. Please try a different file.'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleTrackSelect = (track: { name: string; notes: Song['notes'] }) => {
    setSong({
      title: `${parsedMidi!.name} — ${track.name}`,
      notes: track.notes,
    });
    setParsedMidi(null);
  };

  const handleDemo = () => {
    setIsProcessing(true);
    setError(null);
    setTimeout(() => {
      setSong(DEMO_SONG);
      setIsProcessing(false);
    }, 600);
  };

  const handleBack = () => {
    setSong(null);
    setParsedMidi(null);
    setError(null);
  };

  return (
    <div className="min-h-screen w-full bg-zinc-950 text-zinc-100 font-sans selection:bg-amber-500/30">
      {/* Navbar */}
      <header className="border-b border-zinc-800 bg-zinc-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-amber-500/20">
              <Guitar className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-lg font-bold tracking-tight text-white">
              Fret<span className="text-amber-500">Works</span>
            </h1>
          </div>
          <div className="text-xs font-medium text-zinc-500 bg-zinc-900 px-3 py-1 rounded-full border border-zinc-800">
            v1.0.0 Beta
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-12">
        {song ? (
          <NoteArranger song={song} onBack={handleBack} />
        ) : parsedMidi ? (
          <TrackSelector
            midiName={parsedMidi.name}
            tracks={parsedMidi.tracks}
            onSelect={handleTrackSelect}
            onBack={handleBack}
          />
        ) : (
          <div className="flex flex-col items-center justify-center min-h-[60vh] animate-in fade-in zoom-in duration-500">
            <div className="text-center mb-12">
              <h2 className="text-4xl md:text-5xl font-bold text-white mb-6 tracking-tight">
                Turn MIDI into{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-600">
                  Masterpieces
                </span>
              </h2>
              <p className="text-lg text-zinc-400 max-w-2xl mx-auto leading-relaxed">
                Upload any MIDI file and interactively arrange it for guitar.
                Choose the perfect position for every note to create playable,
                professional tablature.
              </p>
            </div>

            <MidiUploader
              onUpload={handleUpload}
              onDemo={handleDemo}
              isProcessing={isProcessing}
            />

            {error && (
              <div className="mt-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm max-w-xl text-center">
                {error}
              </div>
            )}

            {/* Features Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-24 w-full max-w-4xl">
              {[
                {
                  title: 'Smart Parsing',
                  desc: 'Instantly analyzes MIDI note data and timing.',
                },
                {
                  title: 'Visual Fretboard',
                  desc: 'See every possible position for every note.',
                },
                {
                  title: 'Tab Export',
                  desc: 'Generate clean, readable ASCII tablature.',
                },
              ].map((feature, i) => (
                <div
                  key={i}
                  className="p-6 rounded-2xl bg-zinc-900/50 border border-zinc-800/50 hover:bg-zinc-900 transition-colors"
                >
                  <h3 className="font-semibold text-white mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-zinc-500">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
