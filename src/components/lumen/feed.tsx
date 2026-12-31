import { useEffect, useRef, useState, type PointerEvent } from "react";
import { copy, tx, type Profile } from "@/lib/lumen/content";
import { FILTER_COPY, narrow } from "@/lib/lumen/filter";
import { feedFor, heldYou, useLumen } from "@/lib/lumen/store";

export function Feed() {
  const lang = useLumen((state) => state.lang);
  const perspective = useLumen((state) => state.perspective);
  const passes = useLumen((state) => state.passes);
  const interests = useLumen((state) => state.interests);
  const peerLikes = useLumen((state) => state.peerLikes);
  const pass = useLumen((state) => state.pass);
  const like = useLumen((state) => state.like);
  const filter = useLumen((state) => state.filter);
  const dict = copy[lang];
  const cards = narrow(feedFor({ perspective, passes, interests, peerLikes }), filter);
  const card = cards[0];

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (useLumen.getState().maison) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea")) return;
      if (event.key === "ArrowLeft") passCurrent();
      if (event.key === "ArrowRight") likeCurrent();
    }
    function passCurrent() {
      const current = narrow(feedFor(useLumen.getState()), useLumen.getState().filter)[0];
      if (current) useLumen.getState().pass(current.id);
    }
    function likeCurrent() {
      const current = narrow(feedFor(useLumen.getState()), useLumen.getState().filter)[0];
      if (current) useLumen.getState().like(current.id);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (!card) {
    return (
      <div className="flex h-full flex-col justify-end px-6 py-16">
        <p className="font-display text-4xl leading-tight text-ink">{FILTER_COPY[lang].none}</p>
      </div>
    );
  }

  const cue = perspective === "lumen" ? dict.cueLumen : perspective === "pulse" ? dict.cuePulse : dict.cueMuse;
  const liked = heldYou({ perspective, peerLikes }, card.id);

  return (
    <Card
      key={card.id}
      profile={card}
      liked={liked}
      cue={cue}
      onPass={() => pass(card.id)}
      onLike={() => like(card.id)}
    />
  );
}

function Card({
  profile,
  liked,
  cue,
  onPass,
  onLike,
}: {
  profile: Profile;
  liked: boolean;
  cue: string;
  onPass: () => void;
  onLike: () => void;
}) {
  const lang = useLumen((state) => state.lang);
  const dict = copy[lang];
  const [dx, setDx] = useState(0);
  const [open, setOpen] = useState(false);
  const [reduce, setReduce] = useState(false);
  const drag = useRef(false);
  const start = useRef(0);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduce(media.matches);
  }, []);

  function down(event: PointerEvent<HTMLElement>) {
    const target = event.target as HTMLElement;
    if (target.closest("button")) return;
    drag.current = true;
    start.current = event.clientX;
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function move(event: PointerEvent<HTMLElement>) {
    if (!drag.current) return;
    setDx(event.clientX - start.current);
  }

  function up() {
    if (!drag.current) return;
    drag.current = false;
    if (dx > 96) onLike();
    else if (dx < -96) onPass();
    else setDx(0);
  }

  const tilt = reduce ? 0 : dx / 38;

  return (
    <article
      className="lumen-in relative h-full touch-none overflow-hidden bg-night"
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      style={{ transform: `translateX(${dx}px) rotate(${tilt}deg)` }}
    >
      <img
        src={profile.image}
        alt=""
        draggable={false}
        className="lumen-drift absolute inset-0 h-full w-full object-cover"
      />
      {profile.video ? (
        <video
          src={profile.video}
          poster={profile.image}
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : null}
      <div className="lumen-grain absolute inset-0" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-night via-transparent to-night/80" />
      <div className="relative flex h-full flex-col justify-between p-5">
        <div className="flex items-start justify-between gap-4 text-xs tracking-widest text-ink uppercase">
          <span>
            {profile.role}
            <span className="mt-2 block max-w-44 text-xs leading-relaxed tracking-normal text-stone normal-case">{cue}</span>
          </span>
          <span className="text-stone">{tx(lang, profile.city)}</span>
        </div>
        <div className="max-h-80 overflow-y-auto">
          {liked ? (
            <p className="mb-3 text-xs tracking-widest text-gold uppercase">{dict.heldYou}</p>
          ) : null}
          <button type="button" onClick={() => setOpen((value) => !value)} className="max-w-sm text-left">
            <p className="font-display text-3xl leading-tight text-ink italic">{tx(lang, profile.intent)}</p>
            <p className="mt-3 text-xs tracking-widest text-stone uppercase">{open ? dict.hide : dict.read}</p>
          </button>
          {open ? (
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-pretty text-ink">
              <span className="text-gold">{profile.role === "muse" ? profile.name : tx(lang, profile.place)}</span>
              <span className="text-stone"> — </span>
              {tx(lang, profile.statement)}
            </p>
          ) : null}
          <div className="mt-6 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={onPass}
              className="min-h-12 border border-line text-xs tracking-widest text-stone uppercase"
            >
              {dict.pass}
            </button>
            <button
              type="button"
              onClick={onLike}
              className="min-h-12 border border-gold text-xs tracking-widest text-gold uppercase"
            >
              {dict.hold}
            </button>
          </div>
        </div>
      </div>
      {dx > 24 ? (
        <p className="absolute top-8 left-5 text-xs tracking-widest text-gold uppercase">{dict.hold}</p>
      ) : null}
      {dx < -24 ? (
        <p className="absolute top-8 right-5 text-xs tracking-widest text-stone uppercase">{dict.pass}</p>
      ) : null}
    </article>
  );
}
