import { create } from 'zustand';

export const MACHINE_TYPES = {
  FM_CLANG: 'FM_CLANG',
  ELASTIC_POP: 'ELASTIC_POP',
  NOISE_SCULPT: 'NOISE_SCULPT',
};

const trackNotes = ['C4', 'D4', 'F4', 'A3', 'E4', 'G3'];
const machineCycle = [
  MACHINE_TYPES.FM_CLANG,
  MACHINE_TYPES.ELASTIC_POP,
  MACHINE_TYPES.NOISE_SCULPT,
  MACHINE_TYPES.FM_CLANG,
  MACHINE_TYPES.ELASTIC_POP,
  MACHINE_TYPES.NOISE_SCULPT,
];

const makeDefaultStep = (note) => ({
  active: false,
  note,
  locks: {},
});

const makeDefaultTrack = (id) => ({
  id,
  name: `Track ${id + 1}`,
  mute: false,
  solo: false,
  machineType: machineCycle[id],
  globalParams: {
    frequency: 220,
    decay: 0.18,
    filter: 2200,
    harmonicity: 8,
    modulationIndex: 26,
    pitchDecay: 0.02,
    popStartFreq: 2000,
    noiseQ: 9,
  },
  steps: Array.from({ length: 16 }, () => makeDefaultStep(trackNotes[id])),
});

const updateTrack = (tracks, trackId, updater) =>
  tracks.map((track) => (track.id === trackId ? updater(track) : track));

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export const useSophieStore = create((set, get) => ({
  bpm: 138,
  isPlaying: false,
  currentStep: 0,
  activeLockStep: null,
  selectedTrackId: 0,
  tracks: Array.from({ length: 6 }, (_, index) => makeDefaultTrack(index)),

  setBpm: (bpm) => set({ bpm: clamp(Number(bpm) || 0, 30, 220) }),

  setPlaying: (isPlaying) => set({ isPlaying }),
  togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),

  setCurrentStep: (currentStep) => set({ currentStep }),

  selectTrack: (selectedTrackId) =>
    set((state) => {
      if (state.selectedTrackId === selectedTrackId) {
        return state;
      }
      return {
        selectedTrackId,
        activeLockStep: null,
      };
    }),

  toggleMute: (trackId) =>
    set((state) => ({
      tracks: updateTrack(state.tracks, trackId, (track) => ({
        ...track,
        mute: !track.mute,
      })),
    })),

  toggleSolo: (trackId) =>
    set((state) => ({
      tracks: updateTrack(state.tracks, trackId, (track) => ({
        ...track,
        solo: !track.solo,
      })),
    })),

  setTrackMachine: (trackId, machineType) =>
    set((state) => ({
      tracks: updateTrack(state.tracks, trackId, (track) => ({
        ...track,
        machineType,
      })),
    })),

  toggleStep: (trackId, stepIndex) =>
    set((state) => ({
      tracks: updateTrack(state.tracks, trackId, (track) => ({
        ...track,
        steps: track.steps.map((step, index) =>
          index === stepIndex
            ? {
                ...step,
                active: !step.active,
              }
            : step,
        ),
      })),
    })),

  setStepNote: (trackId, stepIndex, note) =>
    set((state) => ({
      tracks: updateTrack(state.tracks, trackId, (track) => ({
        ...track,
        steps: track.steps.map((step, index) =>
          index === stepIndex
            ? {
                ...step,
                note,
              }
            : step,
        ),
      })),
    })),

  selectLockStep: (stepIndex) => set({ activeLockStep: stepIndex }),
  clearLockStep: () => set({ activeLockStep: null }),

  setParamForSelectedTrack: (key, value) => {
    const { selectedTrackId, activeLockStep } = get();
    set((state) => ({
      tracks: updateTrack(state.tracks, selectedTrackId, (track) => {
        if (activeLockStep !== null) {
          return {
            ...track,
            steps: track.steps.map((step, index) =>
              index === activeLockStep
                ? {
                    ...step,
                    locks: {
                      ...step.locks,
                      [key]: value,
                    },
                  }
                : step,
            ),
          };
        }

        return {
          ...track,
          globalParams: {
            ...track.globalParams,
            [key]: value,
          },
        };
      }),
    }));
  },

  clearStepLocks: (trackId, stepIndex) =>
    set((state) => ({
      tracks: updateTrack(state.tracks, trackId, (track) => ({
        ...track,
        steps: track.steps.map((step, index) =>
          index === stepIndex
            ? {
                ...step,
                locks: {},
              }
            : step,
        ),
      })),
    })),
}));
