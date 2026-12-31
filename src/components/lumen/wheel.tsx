import { useEffect, useRef, useState, type ReactNode } from "react";
import { actorId, copy, PROFILES, tx, type Profile } from "@/lib/lumen/content";
import { FILTER_COPY, narrow } from "@/lib/lumen/filter";
import { projectRoom } from "@/lib/lumen/project";
import { useLumen, type KeptProjection } from "@/lib/lumen/store";

const MUSES = PROFILES.filter((profile) => profile.role === "muse");
const PULSES = PROFILES.filter((profile) => profile.role === "pulse");

export function Wheel() {
  const lang = useLumen((state) => state.lang);
  const dict = copy[lang];
  const likePair = useLumen((state) => state.togglePair);
  const openTrio = useLumen((state) => state.openTrio);
  const pairLikes = useLumen((state) => state.pairLikes);
  const interests = useLumen((state) => state.interests);
  const perspective = useLumen((state) => state.perspective);
  const like = useLumen((state) => state.like);
  const filter = useLumen((state) => state.filter);
  const self = actorId(perspective);
  const muses = (perspective === "muse" ? narrow(MUSES, filter).filter((profile) => profile.id === self) : narrow(MUSES, filter));
  const pulses = perspective === "pulse" ? narrow(PULSES, filter).filter((profile) => profile.id === self) : narrow(PULSES, filter);
  const keep = useLumen((state) => state.keepProjection);
  const kept = useLumen((state) => state.projections);
  const [museIndex, setMuseIndex] = useState(0);
  const [pulseIndex, setPulseIndex] = useState(0);
  const [phase, setPhase] = useState<"idle" | "working" | "result">("idle");
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const muse = muses.length ? muses[((museIndex % muses.length) + muses.length) % muses.length] : undefined;
  const pulse = pulses.length ? pulses[((pulseIndex % pulses.length) + pulses.length) % pulses.length] : undefined;
  const saved =
    muse && pulse ? kept.find((item) => item.pulseId === pulse.id && item.museId === muse.id && item.url === resultUrl) : undefined;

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
    if (perspective === "lumen") {
      if (!pairLikes.some((item) => item.pulseId === pulse.id && item.museId === muse.id)) likePair(pulse.id, muse.id);
    } else if (perspective === "pulse") like(muse.id);
    else like(pulse.id);
    useLumen.setState({ notice: dict.heldBoth });
    setPhase("idle");
  }

  function shuffle() {
    if (muses.length > 1) setMuseIndex(Math.floor(Math.random() * muses.length));
    if (pulses.length > 1) setPulseIndex(Math.floor(Math.random() * pulses.length));
  }

  const paired = Boolean(muse && pulse && pairLikes.some((item) => item.pulseId === pulse.id && item.museId === muse.id));
  const groupReady =
    perspective === "lumen" &&
    Boolean(
      muse &&
        pulse &&
        interests.some((item) => item.to === pulse.id && item.status === "accepted") &&
        interests.some((item) => item.to === muse.id && item.status === "accepted"),
    );

  function turn(which: "muse" | "pulse", direction: number) {
    const count = which === "muse" ? muses.length : pulses.length;
    if (!count) return;
    const set = which === "muse" ? setMuseIndex : setPulseIndex;
    set((value) => (value + direction + count) % count);
  }

  if (!muse || !pulse) {
    return (
      <section className="grid h-full place-items-center px-8 text-center">
        <p className="font-display text-4xl leading-tight">{FILTER_COPY[lang].none}</p>
      </section>
    );
  }

  return (
    <section className="relative flex h-full flex-col">
      <header className="flex items-start justify-between gap-4 px-5 pt-4 pb-3">
        <p className="text-xs tracking-widest text-gold uppercase">{dict.wheel}</p>
        <div className="text-right">
          <p className="max-w-40 text-xs leading-relaxed text-stone">{dict.projectPrivate}</p>
          <button type="button" onClick={shuffle} className="mt-2 min-h-11 text-xs tracking-widest text-gold uppercase">
            {dict.random}
          </button>
        </div>
      </header>
      <div className="relative min-h-0 flex-1">
        <div className="grid h-full grid-cols-2">
          <Reel items={muses} active={muses.indexOf(muse)} onStep={(direction) => turn("muse", direction)} onPick={setMuseIndex} />
          <Reel items={pulses} active={pulses.indexOf(pulse)} onStep={(direction) => turn("pulse", direction)} onPick={setPulseIndex} />
        </div>
        <div className="pointer-events-none absolute inset-y-0 left-1/2 z-20 w-px bg-gold" />
      </div>
      <div className="px-5 pt-3 pb-4">
        <p className="text-center font-display text-lg leading-snug text-stone italic">{dict.projectHint}</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => muse && pulse && likePair(pulse.id, muse.id)}
            className={`min-h-12 text-xs tracking-widest uppercase ${paired ? "border border-gold text-gold" : "border border-line text-ink"}`}
          >
            {paired ? dict.likedPair : dict.likePair}
          </button>
          <button
            type="button"
            onClick={project}
            disabled={phase === "working"}
            className="min-h-12 bg-gold text-xs tracking-widest text-night uppercase disabled:bg-panel disabled:text-stone"
          >
            {dict.fusion}
          </button>
        </div>
        <p className="mt-2 text-center text-xs leading-relaxed text-stone">{dict.pairHint}</p>
        {pairLikes.length > 0 ? (
          <ul className="mt-3 max-h-28 overflow-y-auto border-t border-line">
            {pairLikes.map((item) => {
              const museProfile = PROFILES.find((profile) => profile.id === item.museId);
              const pulseProfile = PROFILES.find((profile) => profile.id === item.pulseId);
              if (!museProfile || !pulseProfile) return null;
              const ready =
                interests.some((interest) => interest.to === item.pulseId && interest.status === "accepted") &&
                interests.some((interest) => interest.to === item.museId && interest.status === "accepted");
              return (
                <li key={`${item.pulseId}-${item.museId}`} className="flex items-center gap-3 border-b border-line py-2">
                  <button
                    type="button"
                    onClick={() => {
                      const nextMuse = muses.findIndex((profile) => profile.id === item.museId);
                      const nextPulse = pulses.findIndex((profile) => profile.id === item.pulseId);
                      if (nextMuse >= 0) setMuseIndex(nextMuse);
                      if (nextPulse >= 0) setPulseIndex(nextPulse);
                    }}
                    className="min-w-0 flex-1 text-left font-display text-lg leading-tight"
                  >
                    {museProfile.name}
                    <span className="text-stone"> / </span>
                    {tx(lang, pulseProfile.place)}
                  </button>
                  {ready ? (
                    <button type="button" onClick={() => openTrio(item.pulseId, item.museId)} className="text-xs tracking-widest text-gold uppercase">
                      {dict.createGroup}
                    </button>
                  ) : (
                    <button type="button" onClick={() => likePair(item.pulseId, item.museId)} className="text-xs tracking-widest text-stone uppercase">
                      {dict.unlikePair}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        ) : null}
        {kept.length > 0 ? (
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
            {kept.map((item) => (
              <KeptThumb
                key={item.id}
                item={item}
                onOpen={() => {
                  const nextMuse = muses.findIndex((profile) => profile.id === item.museId);
                  const nextPulse = pulses.findIndex((profile) => profile.id === item.pulseId);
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
                <Compare before={pulse.image} cutLabel={dict.before} afterLabel={dict.after}>
                  {resultUrl ? <img src={resultUrl} alt="" className="h-full w-full object-cover" /> : <Study pulse={pulse} muse={muse} />}
                </Compare>
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-night via-transparent to-night/70" />
                <div className="pointer-events-none absolute right-0 bottom-0 left-0 z-20 px-5 py-5">
                  <p className="text-xs tracking-widest text-gold uppercase">{resultUrl ? dict.restaged : dict.study}</p>
                  <p className="mt-2 font-display text-3xl leading-tight">
                    {tx(lang, pulse.place)}
                    <span className="text-stone"> / </span>
                    {muse.name}
                  </p>
                  <p className="mt-2 text-sm text-stone">{dict.projectPrivate}</p>
                </div>
              </div>
              {groupReady ? (
                <div className="px-5 py-3">
                  <p className="mb-2 text-xs leading-relaxed text-stone">{dict.groupReady}</p>
                  <button
                    type="button"
                    onClick={() => openTrio(pulse.id, muse.id)}
                    className="min-h-12 w-full bg-gold text-xs tracking-widest text-night uppercase"
                  >
                    {dict.createGroup}
                  </button>
                </div>
              ) : null}
              <div className="grid grid-cols-3 border-t border-line">
                <button type="button" onClick={() => setPhase("idle")} className="min-h-14 text-xs tracking-widest text-stone uppercase">
                  {dict.close}
                </button>
                <button
                  type="button"
                  onClick={() => keep(pulse.id, muse.id, resultUrl)}
                  className="min-h-14 text-xs tracking-widest text-gold uppercase"
                >
                  {saved ? dict.kept : dict.keep}
                </button>
                <button type="button" onClick={holdBoth} className="min-h-14 text-xs tracking-widest text-ink uppercase">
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

function Compare({
  before,
  cutLabel,
  afterLabel,
  children,
}: {
  before: string;
  cutLabel: string;
  afterLabel: string;
  children: ReactNode;
}) {
  const [cut, setCut] = useState(52);
  return (
    <div className="relative h-full">
      <img src={before} alt="" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0" style={{ clipPath: `inset(0 0 0 ${cut}%)` }}>
        {children}
      </div>
      <div className="pointer-events-none absolute inset-y-0 z-20 w-px bg-gold" style={{ left: `${cut}%` }} />
      <p className="pointer-events-none absolute top-4 left-4 z-20 text-xs tracking-widest text-ink uppercase">{cutLabel}</p>
      <p className="pointer-events-none absolute top-4 right-4 z-20 text-xs tracking-widest text-gold uppercase">{afterLabel}</p>
      <input
        type="range"
        min={8}
        max={92}
        value={cut}
        aria-label={afterLabel}
        onChange={(event) => setCut(Number(event.target.value))}
        className="absolute inset-0 z-30 h-full w-full cursor-ew-resize opacity-0"
      />
    </div>
  );
}

function Reel({
  items,
  active,
  onStep,
  onPick,
}: {
  items: Profile[];
  active: number;
  onStep: (direction: number) => void;
  onPick: (index: number) => void;
}) {
  const lang = useLumen((state) => state.lang);
  const drag = useRef({ y: 0, moved: false });

  return (
    <div
      className="relative h-full overflow-hidden"
      style={{ containerType: "size", touchAction: "none" }}
      onPointerDown={(event) => {
        drag.current = { y: event.clientY, moved: false };
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        if (Math.abs(event.clientY - drag.current.y) > 8) drag.current.moved = true;
      }}
      onPointerUp={(event) => {
        const delta = event.clientY - drag.current.y;
        if (delta > 36) onStep(-1);
        else if (delta < -36) onStep(1);
      }}
    >
      <div
        className="reel-track absolute inset-x-0 flex flex-col"
        style={{ top: "13cqh", gap: "4cqh", transform: `translateY(calc(${-active} * 78cqh))` }}
      >
        {items.map((item, index) => {
          const chosen = index === active;
          const label = item.role === "muse" ? item.name : tx(lang, item.place);
          return (
            <button
              key={item.id}
              type="button"
              aria-current={chosen ? "true" : undefined}
              aria-label={label}
              onClick={() => {
                if (drag.current.moved) return;
                onPick(index);
              }}
              className={`relative w-full shrink-0 overflow-hidden text-left transition-opacity duration-700 ${chosen ? "opacity-100" : "opacity-40"}`}
              style={{ height: "74cqh" }}
            >
              <img src={item.image} alt="" draggable={false} className="h-full w-full object-cover" />
              {chosen ? (
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-night via-night/75 to-transparent px-3 pt-12 pb-3">
                  <span className="block text-[10px] tracking-widest text-gold uppercase">{item.role}</span>
                  <span className="mt-1 block font-display text-2xl leading-none">{label}</span>
                  <span className="mt-1 block text-xs text-stone">{tx(lang, item.city)}</span>
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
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
    <button type="button" onClick={onOpen} className="h-14 w-10 shrink-0 overflow-hidden">
      <img src={item.url || pulse.image} alt="" className="h-full w-full object-cover" />
    </button>
  );
}