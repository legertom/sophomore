import { Drum, Radio, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { MACHINE_TYPES, useSophieStore } from '../store/useSophieStore';

const MACHINE_OPTIONS = [
  { value: MACHINE_TYPES.FM_CLANG, label: 'FM_CLANG' },
  { value: MACHINE_TYPES.ELASTIC_POP, label: 'ELASTIC_POP' },
  { value: MACHINE_TYPES.NOISE_SCULPT, label: 'NOISE_SCULPT' },
];

const MACHINE_COLORS = {
  [MACHINE_TYPES.FM_CLANG]: 'from-sophie-cyan/50 to-sophie-cyan/20 border-sophie-cyan/80',
  [MACHINE_TYPES.ELASTIC_POP]: 'from-sophie-pink/50 to-sophie-pink/20 border-sophie-pink/80',
  [MACHINE_TYPES.NOISE_SCULPT]: 'from-sophie-lime/45 to-sophie-lime/20 border-sophie-lime/80',
};

const StepGrid = () => {
  const {
    tracks,
    currentStep,
    selectedTrackId,
    activeLockStep,
    toggleStep,
    selectTrack,
    selectLockStep,
    clearLockStep,
    setTrackMachine,
    toggleMute,
    toggleSolo,
    clearStepLocks,
  } = useSophieStore((state) => ({
    tracks: state.tracks,
    currentStep: state.currentStep,
    selectedTrackId: state.selectedTrackId,
    activeLockStep: state.activeLockStep,
    toggleStep: state.toggleStep,
    selectTrack: state.selectTrack,
    selectLockStep: state.selectLockStep,
    clearLockStep: state.clearLockStep,
    setTrackMachine: state.setTrackMachine,
    toggleMute: state.toggleMute,
    toggleSolo: state.toggleSolo,
    clearStepLocks: state.clearStepLocks,
  }));

  const handleStepClick = (event, trackId, stepIndex) => {
    if (event.altKey) {
      selectTrack(trackId);

      if (selectedTrackId === trackId && activeLockStep === stepIndex) {
        clearLockStep();
        return;
      }

      selectLockStep(stepIndex);
      return;
    }

    toggleStep(trackId, stepIndex);
  };

  return (
    <section className="rounded-3xl border border-white/10 bg-sophie-panel/90 p-4 shadow-neon backdrop-blur-xl">
      <div className="overflow-x-auto pb-1">
        <div className="min-w-[1180px]">
          <div className="mb-3 grid grid-cols-[88px_repeat(16,minmax(0,1fr))] gap-2 text-center font-mono text-[10px] uppercase tracking-[0.2em] text-sophie-muted">
            <div className="text-left">Track</div>
            {Array.from({ length: 16 }, (_, index) => (
              <div key={`step-${index}`}>{index + 1}</div>
            ))}
          </div>

          <div className="space-y-3">
            {tracks.map((track) => {
              const isSelectedTrack = track.id === selectedTrackId;

              return (
                <div
                  key={track.id}
                  className={`rounded-2xl border p-3 transition ${
                    isSelectedTrack
                      ? 'border-sophie-cyan/70 bg-sophie-bg/85'
                      : 'border-white/10 bg-sophie-bg/55'
                  }`}
                >
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => selectTrack(track.id)}
                      className={`rounded-lg border px-3 py-1 text-xs font-semibold tracking-wide transition ${
                        isSelectedTrack
                          ? 'border-sophie-cyan/80 bg-sophie-cyan/15 text-sophie-cyan'
                          : 'border-white/20 bg-white/5 text-sophie-ink/90'
                      }`}
                    >
                      {track.name}
                    </button>

                    <select
                      value={track.machineType}
                      onChange={(event) => setTrackMachine(track.id, event.target.value)}
                      className="rounded-lg border border-white/20 bg-white/5 px-2 py-1 font-mono text-xs text-sophie-ink outline-none transition focus:border-sophie-cyan/80"
                    >
                      {MACHINE_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value} className="bg-sophie-bg text-sophie-ink">
                          {option.label}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => toggleMute(track.id)}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold uppercase tracking-wider transition ${
                        track.mute
                          ? 'border-sophie-pink/70 bg-sophie-pink/20 text-sophie-pink'
                          : 'border-white/20 bg-white/5 text-sophie-ink/90'
                      }`}
                    >
                      {track.mute ? <VolumeX size={13} /> : <Volume2 size={13} />} Mute
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleSolo(track.id)}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold uppercase tracking-wider transition ${
                        track.solo
                          ? 'border-sophie-lime/80 bg-sophie-lime/20 text-sophie-lime'
                          : 'border-white/20 bg-white/5 text-sophie-ink/90'
                      }`}
                    >
                      <Radio size={13} /> Solo
                    </button>

                    {isSelectedTrack && activeLockStep !== null ? (
                      <button
                        type="button"
                        onClick={() => {
                          clearStepLocks(track.id, activeLockStep);
                          clearLockStep();
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-sophie-pink/60 bg-sophie-pink/15 px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-sophie-pink"
                      >
                        <Sparkles size={13} /> Clear Lock
                      </button>
                    ) : null}
                  </div>

                  <div className="grid grid-cols-[88px_repeat(16,minmax(0,1fr))] gap-2">
                    <div className="flex items-center gap-1 pt-2 font-mono text-[11px] uppercase tracking-[0.18em] text-sophie-muted">
                      <Drum size={12} />
                      {track.machineType.split('_')[0]}
                    </div>

                    {track.steps.map((step, stepIndex) => {
                      const isCurrent = currentStep === stepIndex;
                      const isLockTarget = isSelectedTrack && activeLockStep === stepIndex;
                      const hasLocks = Object.keys(step.locks || {}).length > 0;

                      return (
                        <button
                          key={`${track.id}-${stepIndex}`}
                          type="button"
                          title="Click: toggle step. Alt+Click: parameter lock target"
                          onClick={(event) => handleStepClick(event, track.id, stepIndex)}
                          className={`h-12 rounded-xl border text-[10px] font-bold uppercase tracking-[0.16em] transition md:h-14 ${
                            step.active
                              ? `bg-gradient-to-br ${MACHINE_COLORS[track.machineType]}`
                              : 'border-white/15 bg-white/5 text-sophie-muted'
                          } ${isCurrent ? 'animate-pulseStep ring-2 ring-white/40' : ''} ${
                            isLockTarget ? 'ring-2 ring-sophie-lime/90' : ''
                          } ${hasLocks ? 'border-dashed border-sophie-cyan/90' : ''}`}
                        >
                          {step.active ? 'ON' : 'OFF'}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default StepGrid;
