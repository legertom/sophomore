import { Lock, Pause, Play, RotateCcw, Timer } from 'lucide-react';
import LearnSidebar from './components/LearnSidebar';
import ParamPanel from './components/ParamPanel';
import StepGrid from './components/StepGrid';
import TutorialOverlay from './components/TutorialOverlay';
import WaveformScope from './components/WaveformScope';
import { useSequencerAudio } from './hooks/useSequencerAudio';
import { useSophieStore } from './store/useSophieStore';

const App = () => {
  const {
    bpm,
    isPlaying,
    currentStep,
    activeLockStep,
    selectedTrackId,
    tracks,
    togglePlay,
    setBpm,
    clearLockStep,
  } = useSophieStore((state) => ({
    bpm: state.bpm,
    isPlaying: state.isPlaying,
    currentStep: state.currentStep,
    activeLockStep: state.activeLockStep,
    selectedTrackId: state.selectedTrackId,
    tracks: state.tracks,
    togglePlay: state.togglePlay,
    setBpm: state.setBpm,
    clearLockStep: state.clearLockStep,
  }));

  const selectedTrack = tracks.find((track) => track.id === selectedTrackId);
  const { analyser } = useSequencerAudio();

  return (
    <div className="min-h-screen bg-sophie-bg text-sophie-ink">
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(circle_at_20%_20%,rgba(255,59,191,0.2),transparent_40%),radial-gradient(circle_at_80%_0%,rgba(23,231,255,0.18),transparent_35%),radial-gradient(circle_at_50%_100%,rgba(200,255,66,0.15),transparent_40%)]" />
      <div className="fixed inset-0 -z-10 bg-grid opacity-35" />

      <main className="mx-auto w-full max-w-[1480px] px-4 pb-20 pt-6 md:px-6">
        <header className="mb-5 rounded-3xl border border-white/10 bg-sophie-panel/90 p-4 shadow-neon backdrop-blur-xl">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-sophie-cyan">SOPHIE-Machine</p>
              <h1 className="font-display text-2xl uppercase tracking-[0.14em] text-sophie-ink md:text-3xl">
                Physical Modeling Sequencer
              </h1>
              <p className="mt-1 max-w-3xl text-sm text-sophie-muted">
                6 tracks, 16 steps, and per-step lockable synthesis parameters inspired by Monomachine workflow.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={togglePlay}
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold uppercase tracking-[0.12em] transition ${
                  isPlaying
                    ? 'border-sophie-pink/80 bg-sophie-pink/20 text-sophie-pink'
                    : 'border-sophie-cyan/80 bg-sophie-cyan/15 text-sophie-cyan'
                }`}
              >
                {isPlaying ? <Pause size={16} /> : <Play size={16} />}
                {isPlaying ? 'Pause' : 'Play'}
              </button>

              <div className="rounded-xl border border-white/20 bg-white/5 px-3 py-2">
                <label className="mb-1 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-sophie-muted">
                  <Timer size={12} /> BPM {Math.round(bpm)}
                </label>
                <input
                  type="range"
                  min="60"
                  max="200"
                  step="1"
                  value={bpm}
                  onChange={(event) => setBpm(Number(event.target.value))}
                  className="w-44 accent-sophie-lime"
                />
              </div>

              <div className="rounded-xl border border-white/20 bg-white/5 px-3 py-2 text-right">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-sophie-muted">Current Step</p>
                <p className="font-display text-xl text-sophie-lime">{currentStep + 1}</p>
              </div>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full border border-white/20 bg-white/5 px-3 py-1 font-mono uppercase tracking-[0.14em] text-sophie-muted">
              Selected: {selectedTrack?.name} · {selectedTrack?.machineType}
            </span>

            {activeLockStep !== null ? (
              <>
                <span className="inline-flex items-center gap-1 rounded-full border border-sophie-lime/70 bg-sophie-lime/15 px-3 py-1 font-mono uppercase tracking-[0.14em] text-sophie-lime">
                  <Lock size={12} /> Lock Mode Step {activeLockStep + 1}
                </span>
                <button
                  type="button"
                  onClick={clearLockStep}
                  className="inline-flex items-center gap-1 rounded-full border border-sophie-pink/60 bg-sophie-pink/15 px-3 py-1 font-mono uppercase tracking-[0.14em] text-sophie-pink"
                >
                  <RotateCcw size={12} /> Exit Lock Mode
                </button>
              </>
            ) : (
              <span className="rounded-full border border-sophie-cyan/50 bg-sophie-cyan/10 px-3 py-1 font-mono uppercase tracking-[0.14em] text-sophie-cyan">
                Alt+Click any step to lock parameters per step
              </span>
            )}
          </div>
        </header>

        <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
          <div className="space-y-4">
            <StepGrid />
            <WaveformScope analyser={analyser} />
          </div>

          <div className="space-y-4">
            <ParamPanel />
            <LearnSidebar />
          </div>
        </div>
      </main>

      <TutorialOverlay />
    </div>
  );
};

export default App;
