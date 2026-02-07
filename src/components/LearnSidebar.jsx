import { BookOpen, Sparkles } from 'lucide-react';

const LearnSidebar = () => {
  return (
    <aside className="rounded-3xl border border-white/10 bg-sophie-panel/85 p-4 shadow-neon backdrop-blur-xl">
      <div className="mb-3 flex items-center gap-2 font-display text-xs uppercase tracking-[0.2em] text-sophie-ink">
        <BookOpen size={14} />
        Learn: Physical Modeling
      </div>

      <div className="space-y-3 text-sm leading-relaxed text-sophie-muted">
        <p>
          <span className="font-semibold text-sophie-cyan">Physical Modeling</span> simulates how a material vibrates:
          metal rings, latex snaps, and noise turbulence. You are shaping behavior, not replaying recordings.
        </p>

        <p>
          <span className="font-semibold text-sophie-pink">Sampling</span> replays captured audio. It is fast for realism,
          but less flexible for dramatic material morphs inside a single hit.
        </p>

        <div className="rounded-xl border border-white/10 bg-sophie-bg/60 p-3">
          <h3 className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-sophie-ink">
            <Sparkles size={13} />
            Machine Intent
          </h3>
          <ul className="space-y-2 text-xs">
            <li>
              <span className="text-sophie-cyan">FM_CLANG:</span> metallic transients via high harmonicity and short mod envelopes.
            </li>
            <li>
              <span className="text-sophie-pink">ELASTIC_POP:</span> aggressive pitch drop for latex and bubble articulation.
            </li>
            <li>
              <span className="text-sophie-lime">NOISE_SCULPT:</span> filtered noise bursts for fizz, air, and abrasive hiss.
            </li>
          </ul>
        </div>

        <p className="text-xs uppercase tracking-[0.12em] text-sophie-muted/80">
          Lock mode workflow: Alt+Click a step, move sliders, then hit play to hear per-step material mutations.
        </p>
      </div>
    </aside>
  );
};

export default LearnSidebar;
