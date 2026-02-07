import { CircleCheckBig, CircleDashed, GraduationCap, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { MACHINE_TYPES, useSophieStore } from '../store/useSophieStore';

const TutorialOverlay = () => {
  const [open, setOpen] = useState(true);

  const { tracks, selectedTrackId, activeLockStep, isPlaying } = useSophieStore((state) => ({
    tracks: state.tracks,
    selectedTrackId: state.selectedTrackId,
    activeLockStep: state.activeLockStep,
    isPlaying: state.isPlaying,
  }));

  const tutorial = useMemo(() => {
    const selected = tracks.find((track) => track.id === selectedTrackId) || tracks[0];
    const hasElastic = tracks.some((track) => track.machineType === MACHINE_TYPES.ELASTIC_POP);

    const lockStep = selected?.steps?.[0];
    const pitchDecay = Number(lockStep?.locks?.pitchDecay ?? selected?.globalParams?.pitchDecay ?? 0);

    const lockSelected = selected?.machineType === MACHINE_TYPES.ELASTIC_POP && activeLockStep === 0;
    const pitchCranked = pitchDecay >= 0.05;
    const latexHeard = isPlaying && hasElastic && lockSelected && pitchCranked;

    return {
      hasElastic,
      lockSelected,
      pitchCranked,
      latexHeard,
    };
  }, [tracks, selectedTrackId, activeLockStep, isPlaying]);

  const tutorialItems = [
    {
      label: 'Set any track machine to ELASTIC_POP.',
      done: tutorial.hasElastic,
    },
    {
      label: 'Alt+Click Step 1 on that track to enter lock mode.',
      done: tutorial.lockSelected,
    },
    {
      label: 'Raise Pitch Decay above 0.05 to stretch the latex bend.',
      done: tutorial.pitchCranked,
    },
    {
      label: 'Press play and hear the exaggerated rubber pop.',
      done: tutorial.latexHeard,
    },
  ];

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-4 right-4 z-20 rounded-full border border-sophie-cyan/60 bg-sophie-cyan/15 px-3 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-sophie-cyan"
      >
        Open Tutorial
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 z-20 w-[min(92vw,380px)] rounded-2xl border border-white/15 bg-sophie-panel/95 p-4 shadow-neon backdrop-blur-xl">
      <div className="mb-3 flex items-start justify-between gap-3">
        <h3 className="flex items-center gap-2 font-display text-xs uppercase tracking-[0.2em] text-sophie-ink">
          <GraduationCap size={14} />
          Tutorial Overlay
        </h3>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-md border border-white/15 bg-white/5 p-1 text-sophie-muted transition hover:text-sophie-ink"
          aria-label="Close tutorial"
        >
          <X size={14} />
        </button>
      </div>

      <p className="mb-3 text-xs leading-relaxed text-sophie-muted">
        Goal: produce the SOPHIE-style latex pop by parameter-locking ELASTIC_POP pitch behavior.
      </p>

      <div className="space-y-2">
        {tutorialItems.map((item) => (
          <div key={item.label} className="flex items-start gap-2 rounded-lg border border-white/10 bg-sophie-bg/60 p-2 text-xs text-sophie-ink/90">
            {item.done ? (
              <CircleCheckBig size={14} className="mt-[1px] text-sophie-lime" />
            ) : (
              <CircleDashed size={14} className="mt-[1px] text-sophie-muted" />
            )}
            <span>{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TutorialOverlay;
