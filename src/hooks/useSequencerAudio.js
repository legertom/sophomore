import { useEffect, useRef, useState } from 'react';
import * as Tone from 'tone';
import { createMachine } from '../audio/machines';
import { MasterChain } from '../audio/masterChain';
import { useSophieStore } from '../store/useSophieStore';

const STEP_COUNT = 16;

const getStepDuration = () => Tone.Time('16n').toSeconds();

export const useSequencerAudio = () => {
  const tracks = useSophieStore((state) => state.tracks);
  const bpm = useSophieStore((state) => state.bpm);
  const isPlaying = useSophieStore((state) => state.isPlaying);

  const enginesRef = useRef(new Map());
  const masterRef = useRef(null);
  const sequenceRef = useRef(null);
  const [analyser, setAnalyser] = useState(null);

  useEffect(() => {
    if (masterRef.current) {
      return undefined;
    }

    Tone.context.lookAhead = 0.04;
    Tone.context.updateInterval = 0.02;

    const master = new MasterChain();
    masterRef.current = master;
    setAnalyser(master.analyser);

    const transport = Tone.getTransport();
    transport.bpm.value = useSophieStore.getState().bpm;
    transport.loop = true;
    transport.loopStart = 0;
    transport.loopEnd = '1m';

    const stepIndexes = Array.from({ length: STEP_COUNT }, (_, index) => index);
    const sequence = new Tone.Sequence((time, stepIndex) => {
      const state = useSophieStore.getState();
      const soloIsActive = state.tracks.some((track) => track.solo);

      state.tracks.forEach((track) => {
        if (soloIsActive && !track.solo) {
          return;
        }

        if (!soloIsActive && track.mute) {
          return;
        }

        const step = track.steps[stepIndex];
        if (!step?.active) {
          return;
        }

        const engine = enginesRef.current.get(track.id);
        if (!engine) {
          return;
        }

        const mergedParams = {
          ...track.globalParams,
          ...step.locks,
        };

        engine.set(mergedParams, time);
        engine.trigger(step.note || 'C4', time, '16n');

        const resetTime = time + getStepDuration() * 0.12;
        engine.set(track.globalParams, resetTime);
      });

      Tone.Draw.schedule(() => {
        useSophieStore.getState().setCurrentStep(stepIndex);
      }, time);
    }, stepIndexes, '16n');

    sequence.start(0);
    sequenceRef.current = sequence;

    return () => {
      Tone.getTransport().stop();
      Tone.getTransport().cancel();

      if (sequenceRef.current) {
        sequenceRef.current.dispose();
        sequenceRef.current = null;
      }

      enginesRef.current.forEach((engine) => engine.dispose());
      enginesRef.current.clear();

      if (masterRef.current) {
        masterRef.current.dispose();
        masterRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    Tone.getTransport().bpm.rampTo(bpm, 0.05);
  }, [bpm]);

  useEffect(() => {
    if (!masterRef.current) {
      return;
    }

    const registry = enginesRef.current;

    tracks.forEach((track) => {
      const existing = registry.get(track.id);
      if (!existing || existing.machineType !== track.machineType) {
        if (existing) {
          existing.dispose();
        }

        const replacement = createMachine(track.machineType, masterRef.current.input);
        registry.set(track.id, replacement);
      }

      registry.get(track.id)?.set(track.globalParams);
    });

    const liveIds = new Set(tracks.map((track) => track.id));
    Array.from(registry.keys()).forEach((trackId) => {
      if (!liveIds.has(trackId)) {
        registry.get(trackId)?.dispose();
        registry.delete(trackId);
      }
    });
  }, [tracks]);

  useEffect(() => {
    const run = async () => {
      if (isPlaying) {
        await Tone.start();
        Tone.getTransport().start();
      } else {
        Tone.getTransport().pause();
      }
    };

    run();
  }, [isPlaying]);

  return { analyser };
};
