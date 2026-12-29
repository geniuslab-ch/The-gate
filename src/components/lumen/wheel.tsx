import { useEffect, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { copy, PROFILES, tx, type Profile } from "@/lib/lumen/content";
import { projectRoom } from "@/lib/lumen/project";
import { useLumen, type KeptProjection } from "@/lib/lumen/store";

const MUSES = PROFILES.filter((profile) => profile.role === "muse");
const PULSES = PROFILES.filter((profile) => profile.role === "pulse");

function offsetOf(index: number, active: number, count: number) {
  let delta = (index - active) % count;
  if (delta > count / 2) delta -= count;
  if (delta < -count / 2) delta += count;
  return delta;
}

export function Wheel() {
  const lang = useLumen((state) => state.lang);
  const dict = copy[lang];
  const like = useLumen((state) => state.like);
  const keep = useLumen((state) => state.keepProjection);
  const kept = useLumen((state) => state.projections);
  const [museIndex, setMuseIndex] = useState(0);
  const [pulseIndex, setPulseIndex] = useState(0);
  const [phase, setPhase] = useState<"idle" | "working" | "result">("idle");
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const muse = MUSES[museIndex] ?? MUSES[0];
  const pulse = PULSES[pulseIndex] ?? PULSES[0];
  const saved = kept.find((item) => item.pulseId === pulse.id && item.museId === muse.id && item.url === resultUrl);

  function project() {
    if (!muse || !pulse || phase !== "idle") return;
    setResultUrl(null);
    setPhase("result");
  }

  useEffect(() => {
    if (phase !== "result" || resultUrl || !muse || !pulse) return;
    let cancel = false;
    const pulseId = pulse.id;
    const museId = muse.id;
    const timer = window.setTimeout(() => {
      void projectRoom({ data: { pulseId, museId } })
        .then((result) => {
          if (cancel || !result.ok || !result.url.startsWith("http")) return;
          setResultUrl(result.url);
        })
        .catch(() => undefined);
    }, 400);
    return () => {
      cancel = true;
      window.clearTimeout(timer);
    };
  }, [phase, resultUrl, muse, pulse]);

  function holdBoth() {
    if (!muse || !pulse) return;
    like(pulse.id);
    like(muse.id);
    useLumen.setState({ notice: dict.heldBoth });
    setPhase("idle");
  }

  if (!muse || !pulse) return null;

  return (
    <section className="relative flex h-full flex-col">
      <div className="flex-1 overflow-y-auto px-5 py-4">
        <p className="text-xs tracking-widest text-gold uppercase">{dict.wheel}</p>
        <h1 className="mt-2 font-display text-4xl leading-none">{dict.project}</h1>
        <p className="mt-3 max-w-xs text-sm leading-relaxed text-stone">{dict.projectPrivate}</p>
        <div className="relative mx-auto mt-6 h-80 w-full max-w-sm">
          <div className="pointer-events-none absolute top-8 right-6 bottom-8 left-6 rounded-full border border-line" />
          <div className="pointer-events-none absolute top-1/2 right-10 left-10 h-px -translate-y-1/2 bg-gold" />
          <Half
            items={MUSES}
            active={museIndex}
            side="muse"
            onStep={(direction) => setMuseIndex((value) => (value + direction + MUSES.length) % MUSES.length)}
          />
          <Half
            items={PULSES}
            active={pulseIndex}
            side="pulse"
            onStep={(direction) => setPulseIndex((value) => (value + direction + PULSES.length) % PULSES.length)}
          />
        </div>
        <div className="mt-2 grid grid-cols-2 gap-4 text-center">
          <PairCaption profile={muse} />
          <PairCaption profile={pulse} />
        </div>
        <p className="mt-4 text-center font-display text-xl leading-snug text-stone italic">{dict.projectHint}</p>
        <button
          type="button"
          onClick={project}
          disabled={phase === "working"}
          className="mt-5 min-h-12 w-full bg-gold text-xs tracking-widest text-night uppercase disabled:bg-panel disabled:text-stone"
        >
          {dict.project}
        </button>
        {kept.length > 0 ? (
          <div className="mt-6 flex gap-3 overflow-x-auto pb-2">
            {kept.map((item) => (
              <KeptThumb
                key={item.id}
                item={item}
                onOpen={() => {
                  const nextMuse = MUSES.findIndex((profile) => profile.id === item.museId);
                  const nextPulse = PULSES.findIndex((profile) => profile.id === item.pulseId);
                  if (nextMuse >= 0) setMuseIndex(nextMuse);
                  if (nextPulse >= 0) setPulseIndex(nextPulse);
                  setResultUrl(item.url);
                  setPhase("result");
                }}
              />
            ))}
          </div>
        ) : null}
      </div>
      {phase !== "idle" ? (
        <div className="absolute inset-0 z-30 flex flex-col bg-night">
          {phase === "working" ? (
            <div className="flex flex-1 flex-col justify-end px-6 py-16">
              <p className="font-display text-4xl leading-tight">{dict.projecting}</p>
              <div className="mt-6 h-px w-24 bg-gold" />
            </div>
          ) : (
            <>
              <div className="relative min-h-0 flex-1">
                {resultUrl ? (
                  <img src={resultUrl} alt="" className="h-full w-full object-cover" />
                ) : (
                  <Study pulse={pulse} muse={muse} />
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-night via-transparent to-night/70" />
                <div className="absolute right-0 bottom-0 left-0 px-5 py-5">
                  <p className="text-xs tracking-widest text-gold uppercase">
                    {resultUrl ? dict.restaged : dict.study}
                  </p>
                  <p className="mt-2 font-display text-3xl leading-tight">
                    {tx(lang, pulse.place)}
                    <span className="text-stone"> / </span>
                    {muse.name}
                  </p>
                  <p className="mt-2 text-sm text-stone">{dict.projectPrivate}</p>
                </div>
              </div>
              <div className="grid grid-cols-3 border-t border-line">
                <button
                  type="button"
                  onClick={() => setPhase("idle")}
                  className="min-h-14 text-xs tracking-widest text-stone uppercase"
                >
                  {dict.close}
                </button>
                <button
                  type="button"
                  onClick={() => keep(pulse.id, muse.id, resultUrl)}
                  className="min-h-14 text-xs tracking-widest text-gold uppercase"
                >
                  {saved ? dict.kept : dict.keep}
                </button>
                <button
                  type="button"
                  onClick={holdBoth}
                  className="min-h-14 text-xs tracking-widest text-ink uppercase"
                >
                  {dict.holdBoth}
                </button>
              </div>
            </>
          )}
        </div>
      ) : null}
    </section>
  );
}

function Half({
  items,
  active,
  side,
  onStep,
}: {
  items: Profile[];
  active: number;
  side: "muse" | "pulse";
  onStep: (direction: number) => void;
}) {
  return (
    <div
      className={`absolute top-0 bottom-0 ${side === "muse" ? "left-0 w-1/2" : "right-0 w-1/2"}`}
      onPointerDown={(event) => {
        const start = event.clientY;
        event.currentTarget.setPointerCapture(event.pointerId);
        event.currentTarget.onpointerup = (up) => {
          const delta = up.clientY - start;
          if (delta > 28) onStep(-1);
          else if (delta < -28) onStep(1);
        };
      }}
    >
      <button
        type="button"
        onClick={() => onStep(-1)}
        className="absolute top-0 left-1/2 z-10 grid h-11 w-11 -translate-x-1/2 place-items-center text-stone"
        aria-label="Previous"
      >
        <ChevronUp className="size-4" />
      </button>
      {items.map((item, index) => {
        const delta = offsetOf(index, active, items.length);
        if (Math.abs(delta) > 1) return null;
        const angle = (side === "muse" ? 0 : 180) + delta * 52;
        const rad = (angle * Math.PI) / 180;
        const x = Math.cos(rad) * 46;
        const y = Math.sin(rad) * 108;
        const chosen = delta === 0;
        return (
          <img
            key={item.id}
            src={item.image}
            alt=""
            draggable={false}
            className={`absolute top-1/2 left-1/2 object-cover ${chosen ? "z-10 h-24 w-16" : "h-14 w-10 opacity-50"}`}
            style={{ transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))` }}
          />
        );
      })}
      <button
        type="button"
        onClick={() => onStep(1)}
        className="absolute bottom-0 left-1/2 z-10 grid h-11 w-11 -translate-x-1/2 place-items-center text-stone"
        aria-label="Next"
      >
        <ChevronDown className="size-4" />
      </button>
    </div>
  );
}

function PairCaption({ profile }: { profile: Profile }) {
  const lang = useLumen((state) => state.lang);
  const label = profile.role === "muse" ? profile.name : tx(lang, profile.place);
  return (
    <div>
      <p className="text-xs tracking-widest text-stone uppercase">{profile.role}</p>
      <p className="mt-1 font-display text-2xl leading-tight">{label}</p>
      <p className="text-sm text-stone">{tx(lang, profile.city)}</p>
    </div>
  );
}

function Study({ pulse, muse }: { pulse: Profile; muse: Profile }) {
  return (
    <div className={`grade-${muse.id} relative h-full w-full overflow-hidden`}>
      <img src={pulse.image} alt="" className={`lumen-drift grade-photo-${muse.id} absolute inset-0 h-full w-full object-cover`} />
      <div className={`grade-wash-${muse.id} absolute inset-0`} />
      <div className="lumen-grain absolute inset-0" />
    </div>
  );
}

function KeptThumb({ item, onOpen }: { item: KeptProjection; onOpen: () => void }) {
  const pulse = PROFILES.find((profile) => profile.id === item.pulseId);
  if (!pulse) return null;
  return (
    <button type="button" onClick={onOpen} className="h-16 w-12 shrink-0 overflow-hidden">
      <img src={item.url || pulse.image} alt="" className="h-full w-full object-cover" />
    </button>
  );
}
