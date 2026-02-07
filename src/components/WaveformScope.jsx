import { Activity } from 'lucide-react';
import { useEffect, useRef } from 'react';

const WaveformScope = ({ analyser }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!analyser || !canvasRef.current) {
      return undefined;
    }

    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    let frameId = null;

    const draw = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const dpr = window.devicePixelRatio || 1;

      if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
      }

      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.clearRect(0, 0, width, height);

      const gradient = context.createLinearGradient(0, 0, width, 0);
      gradient.addColorStop(0, 'rgba(255,59,191,0.9)');
      gradient.addColorStop(0.5, 'rgba(23,231,255,0.95)');
      gradient.addColorStop(1, 'rgba(200,255,66,0.9)');

      context.strokeStyle = 'rgba(255,255,255,0.12)';
      context.lineWidth = 1;
      context.beginPath();
      context.moveTo(0, height / 2);
      context.lineTo(width, height / 2);
      context.stroke();

      const waveform = analyser.getValue();
      const slice = width / waveform.length;

      context.strokeStyle = gradient;
      context.lineWidth = 2;
      context.beginPath();

      waveform.forEach((sample, index) => {
        const x = index * slice;
        const y = ((sample + 1) / 2) * height;

        if (index === 0) {
          context.moveTo(x, y);
        } else {
          context.lineTo(x, y);
        }
      });

      context.stroke();
      frameId = window.requestAnimationFrame(draw);
    };

    frameId = window.requestAnimationFrame(draw);

    return () => {
      if (frameId) {
        window.cancelAnimationFrame(frameId);
      }
    };
  }, [analyser]);

  return (
    <section className="rounded-3xl border border-white/10 bg-sophie-panel/85 p-4 shadow-neon backdrop-blur-xl">
      <div className="mb-3 flex items-center gap-2 font-display text-xs uppercase tracking-[0.2em] text-sophie-ink">
        <Activity size={14} />
        Master Waveform
      </div>
      <div className="h-44 overflow-hidden rounded-2xl border border-white/10 bg-sophie-bg/80">
        <canvas ref={canvasRef} className="h-full w-full" />
      </div>
    </section>
  );
};

export default WaveformScope;
