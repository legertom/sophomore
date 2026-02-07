import * as Tone from 'tone';
import { MACHINE_TYPES } from '../store/useSophieStore';

const clamp = (value, min, max, fallback) => {
  const parsed = Number(value);
  if (Number.isNaN(parsed)) {
    return fallback;
  }
  return Math.min(max, Math.max(min, parsed));
};

class FMClangMachine {
  constructor(output) {
    this.machineType = MACHINE_TYPES.FM_CLANG;
    this.filter = new Tone.Filter({
      type: 'highpass',
      frequency: 2200,
      Q: 1.1,
      rolloff: -24,
    });

    this.synth = new Tone.FMSynth({
      harmonicity: 8,
      modulationIndex: 24,
      oscillator: { type: 'square4' },
      modulation: { type: 'sine' },
      envelope: { attack: 0.001, decay: 0.16, sustain: 0, release: 0.08 },
      modulationEnvelope: { attack: 0.001, decay: 0.06, sustain: 0, release: 0.03 },
      volume: -4,
    });

    this.synth.connect(this.filter);
    this.filter.connect(output);
  }

  set(params, time = Tone.now()) {
    const decay = clamp(params.decay, 0.02, 2, 0.16);
    const harmonicity = clamp(params.harmonicity, 0.2, 20, 8);
    const modulationIndex = clamp(params.modulationIndex, 0.1, 80, 26);
    const filter = clamp(params.filter, 120, 14000, 2200);

    this.synth.set({
      harmonicity,
      modulationIndex,
      envelope: {
        attack: 0.001,
        decay,
        sustain: 0,
        release: decay * 0.6,
      },
      modulationEnvelope: {
        attack: 0.001,
        decay: Math.max(0.01, decay * 0.35),
        sustain: 0,
        release: Math.max(0.01, decay * 0.2),
      },
    });

    this.filter.frequency.setValueAtTime(filter, time);
  }

  trigger(note, time, duration = '16n') {
    this.synth.triggerAttackRelease(note, duration, time, 0.9);
  }

  dispose() {
    this.synth.dispose();
    this.filter.dispose();
  }
}

class ElasticPopMachine {
  constructor(output) {
    this.machineType = MACHINE_TYPES.ELASTIC_POP;
    this.currentParams = {};

    this.filter = new Tone.Filter({
      type: 'lowpass',
      frequency: 3000,
      Q: 0.8,
      rolloff: -24,
    });

    this.synth = new Tone.MonoSynth({
      oscillator: { type: 'sawtooth' },
      envelope: { attack: 0.001, decay: 0.13, sustain: 0, release: 0.04 },
      filterEnvelope: {
        attack: 0.001,
        decay: 0.12,
        sustain: 0,
        release: 0.05,
        baseFrequency: 220,
        octaves: 3,
      },
      volume: -7,
    });

    this.synth.connect(this.filter);
    this.filter.connect(output);
  }

  set(params, time = Tone.now()) {
    this.currentParams = {
      ...this.currentParams,
      ...params,
    };

    const decay = clamp(this.currentParams.decay, 0.01, 1.5, 0.14);
    const filter = clamp(this.currentParams.filter, 120, 12000, 3000);

    this.synth.set({
      envelope: {
        attack: 0.001,
        decay,
        sustain: 0,
        release: Math.max(0.02, decay * 0.4),
      },
      filterEnvelope: {
        attack: 0.001,
        decay: Math.max(0.01, decay),
        sustain: 0,
        release: 0.05,
        baseFrequency: Math.max(80, filter * 0.12),
        octaves: 3.5,
      },
    });

    this.filter.frequency.setValueAtTime(filter, time);
  }

  trigger(note, time, duration = '16n') {
    const startFreq = clamp(this.currentParams.popStartFreq, 100, 9000, 2000);
    const endFreq = clamp(this.currentParams.frequency, 30, 4000, Tone.Frequency(note).toFrequency());
    const pitchDecay = clamp(this.currentParams.pitchDecay, 0.004, 0.12, 0.02);

    this.synth.frequency.cancelScheduledValues(time);
    this.synth.frequency.setValueAtTime(startFreq, time);
    this.synth.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), time + pitchDecay);

    this.synth.triggerAttackRelease(endFreq, duration, time, 0.98);
  }

  dispose() {
    this.synth.dispose();
    this.filter.dispose();
  }
}

class NoiseSculptMachine {
  constructor(output) {
    this.machineType = MACHINE_TYPES.NOISE_SCULPT;
    this.filter = new Tone.Filter({
      type: 'bandpass',
      frequency: 3000,
      Q: 10,
    });

    this.synth = new Tone.NoiseSynth({
      noise: { type: 'pink' },
      envelope: { attack: 0.001, decay: 0.17, sustain: 0, release: 0.06 },
      volume: -8,
    });

    this.synth.connect(this.filter);
    this.filter.connect(output);
  }

  set(params, time = Tone.now()) {
    const decay = clamp(params.decay, 0.01, 2, 0.17);
    const filter = clamp(params.filter, 220, 12000, 3000);
    const q = clamp(params.noiseQ, 0.5, 25, 10);

    this.synth.set({
      envelope: {
        attack: 0.001,
        decay,
        sustain: 0,
        release: Math.max(0.02, decay * 0.35),
      },
    });

    this.filter.frequency.setValueAtTime(filter, time);
    this.filter.Q.setValueAtTime(q, time);
  }

  trigger(_note, time, duration = '16n') {
    this.synth.triggerAttackRelease(duration, time, 0.88);
  }

  dispose() {
    this.synth.dispose();
    this.filter.dispose();
  }
}

export const createMachine = (machineType, output) => {
  switch (machineType) {
    case MACHINE_TYPES.FM_CLANG:
      return new FMClangMachine(output);
    case MACHINE_TYPES.ELASTIC_POP:
      return new ElasticPopMachine(output);
    case MACHINE_TYPES.NOISE_SCULPT:
      return new NoiseSculptMachine(output);
    default:
      return new FMClangMachine(output);
  }
};
