import { SlidersHorizontal } from 'lucide-react';
import { MACHINE_TYPES, useSophieStore } from '../store/useSophieStore';

const BASE_CONTROLS = [
  {
    key: 'frequency',
    label: 'Frequency',
    min: 40,
    max: 4200,
    step: 1,
    tip: 'Low values feel rubbery; high values sharpen impact like struck alloy.',
  },
  {
    key: 'decay',
    label: 'Decay',
    min: 0.01,
    max: 1.5,
    step: 0.01,
    tip: 'Short decay gives hard clicks. Longer decay blooms into synthetic body.',
  },
  {
    key: 'filter',
    label: 'Filter',
    min: 120,
    max: 12000,
    step: 10,
    tip: 'Sweep this to move from muffled plastic to glossy digital glass.',
  },
];

const MACHINE_CONTROLS = {
  [MACHINE_TYPES.FM_CLANG]: [
    {
      key: 'harmonicity',
      label: 'Harmonicity',
      min: 0.2,
      max: 20,
      step: 0.1,
      tip: 'Higher ratios exaggerate metallic sidebands and bell-like dissonance.',
    },
    {
      key: 'modulationIndex',
      label: 'FM Mod Index',
      min: 0.1,
      max: 80,
      step: 0.1,
      tip: 'High FM Modulation Index creates inharmonic metallic textures.',
    },
  ],
  [MACHINE_TYPES.ELASTIC_POP]: [
    {
      key: 'popStartFreq',
      label: 'Pitch Start',
      min: 120,
      max: 9000,
      step: 10,
      tip: 'Set this high to stretch the transient into a bright latex snap.',
    },
    {
      key: 'pitchDecay',
      label: 'Pitch Decay',
      min: 0.004,
      max: 0.12,
      step: 0.001,
      tip: 'Longer pitch decay makes exaggerated bubble bends and cartoon elasticity.',
    },
  ],
  [MACHINE_TYPES.NOISE_SCULPT]: [
    {
      key: 'noiseQ',
      label: 'Bandpass Q',
      min: 0.5,
      max: 25,
      step: 0.1,
      tip: 'High Q narrows noise into fizzy whistles; low Q gives airy wash.',
    },
  ],
};

const formatValue = (value) => {
  if (Math.abs(value) >= 1000) {
    return value.toFixed(0);
  }
  if (Math.abs(value) >= 100) {
    return value.toFixed(1);
  }
  return value.toFixed(3);
};

const ParamPanel = () => {
  const {
    tracks,
    selectedTrackId,
    activeLockStep,
    setParamForSelectedTrack,
    setStepNote,
  } = useSophieStore((state) => ({
    tracks: state.tracks,
    selectedTrackId: state.selectedTrackId,
    activeLockStep: state.activeLockStep,
    setParamForSelectedTrack: state.setParamForSelectedTrack,
    setStepNote: state.setStepNote,
  }));

  const selectedTrack = tracks.find((track) => track.id === selectedTrackId);

  if (!selectedTrack) {
    return null;
  }

  const lockStep =
    activeLockStep !== null ? selectedTrack.steps[activeLockStep] : null;

  const resolveParamValue = (key) => {
    if (lockStep?.locks?.[key] !== undefined) {
      return Number(lockStep.locks[key]);
    }
    return Number(selectedTrack.globalParams[key] ?? 0);
  };

  const controls = [
    ...BASE_CONTROLS,
    ...(MACHINE_CONTROLS[selectedTrack.machineType] || []),
  ];

  return (
    <section className="rounded-3xl border border-white/10 bg-sophie-panel/85 p-4 shadow-neon backdrop-blur-xl">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-display text-sm uppercase tracking-[0.18em] text-sophie-ink">
          <SlidersHorizontal size={14} />
          {selectedTrack.name} Params
        </h2>

        <span
          className={`rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] ${
            activeLockStep !== null
              ? 'border border-sophie-lime/80 bg-sophie-lime/20 text-sophie-lime'
              : 'border border-white/20 bg-white/5 text-sophie-muted'
          }`}
        >
          {activeLockStep !== null ? `Lock Step ${activeLockStep + 1}` : 'Global Params'}
        </span>
      </div>

      {activeLockStep !== null ? (
        <div className="mb-4 rounded-xl border border-sophie-cyan/50 bg-sophie-cyan/10 p-3 text-xs text-sophie-cyan">
          Alt+Click selected Step {activeLockStep + 1}. Slider changes now write to step locks, not global params.
          <div className="mt-3 flex items-center gap-2">
            <label className="font-mono text-[11px] uppercase tracking-wider text-sophie-ink" htmlFor="step-note">
              Step Note
            </label>
            <input
              id="step-note"
              value={lockStep?.note || 'C4'}
              onChange={(event) =>
                setStepNote(selectedTrack.id, activeLockStep, event.target.value)
              }
              className="w-20 rounded-md border border-white/20 bg-sophie-bg/70 px-2 py-1 font-mono text-xs text-sophie-ink outline-none focus:border-sophie-cyan/70"
            />
          </div>
        </div>
      ) : null}

      <div className="space-y-4">
        {controls.map((control) => {
          const value = resolveParamValue(control.key);

          return (
            <div key={control.key} className="rounded-xl border border-white/10 bg-sophie-bg/65 p-3">
              <div className="mb-2 flex items-center justify-between text-xs uppercase tracking-[0.16em] text-sophie-ink">
                <span>{control.label}</span>
                <span className="font-mono text-sophie-cyan">{formatValue(value)}</span>
              </div>

              <input
                type="range"
                min={control.min}
                max={control.max}
                step={control.step}
                value={value}
                onChange={(event) => setParamForSelectedTrack(control.key, Number(event.target.value))}
                className="h-2 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-sophie-cyan"
              />

              <p className="mt-2 text-[11px] leading-relaxed text-sophie-muted">
                <span className="font-semibold uppercase tracking-[0.14em] text-sophie-pink">SOPHIE Tip:</span>{' '}
                {control.tip}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default ParamPanel;
