import * as Tone from 'tone';

export class MasterChain {
  constructor() {
    this.input = new Tone.Gain(0.9);
    this.distortion = new Tone.Distortion({ distortion: 0.18, oversample: '4x' });
    this.limiter = new Tone.Limiter(-1);
    this.analyser = new Tone.Analyser('waveform', 1024);

    this.input.connect(this.distortion);
    this.distortion.connect(this.limiter);
    this.limiter.toDestination();
    this.limiter.connect(this.analyser);
  }

  dispose() {
    this.input.dispose();
    this.distortion.dispose();
    this.limiter.dispose();
    this.analyser.dispose();
  }
}
