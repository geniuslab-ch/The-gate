import { useEffect, useRef, useState, type PointerEvent } from "react";
import { copy, tx, type Profile } from "@/lib/lumen/content";
import { FILTER_COPY, factsOf, narrow } from "@/lib/lumen/filter";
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
  const browse = useLumen((state) => state.browse);
  const dict = copy[lang];
  const cards = narrow(feedFor({ perspective, passes, interests, peerLikes }), filter);
  const card = cards[0];

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (useLumen.getState().maison || useLumen.getState().browse === "lists" || useLumen.getState().filtersOpen) return;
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

  if (browse === "lists") {
    return <Lists cards={cards} />;
  }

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
      {dx > 36 ? (
        <p className="absolute top-16 left-6 -rotate-12 border-2 border-gold px-3 py-1 text-sm tracking-widest text-gold uppercase">
          {dict.hold}
        </p>
      ) : null}
      {dx < -36 ? (
        <p className="absolute top-16 right-6 rotate-12 border-2 border-stone px-3 py-1 text-sm tracking-widest text-stone uppercase">
          {dict.pass}
        </p>
      ) : null}
    </article>
  );
}

function Lists({ cards }: { cards: Profile[] }) {
  const lang = useLumen((state) => state.lang);
  const dict = copy[lang];
  const pass = useLumen((state) => state.pass);
  const like = useLumen((state) => state.like);
  const peerLikes = useLumen((state) => state.peerLikes);
  const perspective = useLumen((state) => state.perspective);
  const [detail, setDetail] = useState<Profile | null>(null);
  const places = cards.filter((profile) => profile.role === "pulse");
  const creators = cards.filter((profile) => profile.role === "muse");

  return (
    <section className="relative h-full overflow-y-auto px-5 py-4">
      {places.length === 0 && creators.length === 0 ? (
        <p className="mt-16 font-display text-4xl leading-tight">{FILTER_COPY[lang].none}</p>
      ) : null}
      <Roll title={dict.places} items={places} lang={lang} dict={dict} peerLikes={peerLikes} perspective={perspective} onPass={pass} onLike={like} onOpen={setDetail} />
      <Roll title={dict.creators} items={creators} lang={lang} dict={dict} peerLikes={peerLikes} perspective={perspective} onPass={pass} onLike={like} onOpen={setDetail} />
      {detail ? <Detail profile={detail} onClose={() => setDetail(null)} onPass={() => { pass(detail.id); setDetail(null); }} onLike={() => { like(detail.id); setDetail(null); }} /> : null}
    </section>
  );
}

function Roll({
  title,
  items,
  lang,
  dict,
  peerLikes,
  perspective,
  onPass,
  onLike,
  onOpen,
}: {
  title: string;
  items: Profile[];
  lang: "en" | "fr";
  dict: (typeof copy)["en"];
  peerLikes: { from: string; to: string }[];
  perspective: "lumen" | "pulse" | "muse";
  onPass: (id: string) => void;
  onLike: (id: string) => void;
  onOpen: (profile: Profile) => void;
}) {
  if (items.length === 0) return null;
  return (
    <div className="mb-8">
      <p className="text-xs tracking-widest text-gold uppercase">
        {title}
        <span className="ml-2 text-stone">{items.length}</span>
      </p>
      <ul>
        {items.map((profile) => {
          const titleText = profile.role === "muse" ? profile.name : tx(lang, profile.place);
          const liked = heldYou({ perspective, peerLikes }, profile.id);
          return (
            <li key={profile.id} className="border-b border-line py-4">
              <div className="flex gap-3">
                <img src={profile.image} alt="" className="h-20 w-14 shrink-0 object-cover" />
                <div className="min-w-0">
                  <p className="font-display text-2xl leading-none">{titleText}</p>
                  <p className="mt-2 text-xs tracking-widest text-stone uppercase">{tx(lang, profile.city)}</p>
                  <p className="mt-2 line-clamp-2 text-sm leading-snug text-ink">{tx(lang, profile.intent)}</p>
                  {liked ? <p className="mt-2 text-xs tracking-widest text-gold uppercase">{dict.heldYou}</p> : null}
                </div>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => onPass(profile.id)}
                  aria-label={dict.pass}
                  className="min-h-11 border border-line text-lg leading-none text-stone"
                >
                  ×
                </button>
                <button
                  type="button"
                  onClick={() => onLike(profile.id)}
                  className="min-h-11 border border-gold text-xs tracking-widest text-gold uppercase"
                >
                  {dict.hold}
                </button>
                <button
                  type="button"
                  onClick={() => onOpen(profile)}
                  className="min-h-11 border border-line text-xs tracking-widest text-ink uppercase"
                >
                  {dict.details}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Facts({ profileId, lang }: { profileId: string; lang: "en" | "fr" }) {
  const facts = factsOf(profileId);
  const labels = FILTER_COPY[lang];
  if (!facts) return null;
  const standing = facts.standing === "new" ? labels.fresh : facts.standing === "open" ? labels.open : labels.transform;
  return (
    <div className="mt-5 grid grid-cols-3 gap-2">
      <Fact label={labels.capacity} value={String(facts.seats)} />
      <Fact label={labels.budget} value={labels[facts.budget]} />
      <Fact label={labels.status} value={standing} />
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-line px-2 py-3 text-center">
      <p className="text-[10px] tracking-widest text-stone uppercase">{label}</p>
      <p className="mt-1 text-sm text-ink">{value}</p>
    </div>
  );
}

function Detail({
  profile,
  onClose,
  onPass,
  onLike,
}: {
  profile: Profile;
  onClose: () => void;
  onPass: () => void;
  onLike: () => void;
}) {
  const lang = useLumen((state) => state.lang);
  const dict = copy[lang];
  return (
    <div className="absolute inset-0 z-20 flex flex-col bg-night">
      <header className="flex items-center justify-between px-5 py-4">
        <p className="text-xs tracking-widest text-gold uppercase">{dict.details}</p>
        <button type="button" onClick={onClose} className="min-h-11 text-xs tracking-widest text-stone uppercase">
          {dict.close}
        </button>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <img src={profile.image} alt="" className="h-52 w-full object-cover" />
        <div className="px-6 py-6">
          <p className="text-xs tracking-widest text-gold uppercase">
            {profile.role} · {tx(lang, profile.city)}
          </p>
          <h2 className="mt-3 font-display text-4xl leading-tight">{tx(lang, profile.docTitle)}</h2>
          <p className="mt-2 text-sm text-stone">{profile.role === "muse" ? profile.name : tx(lang, profile.place)}</p>
          <Facts profileId={profile.id} lang={lang} />
          {profile.docBody[lang].map((paragraph) => (
            <p key={paragraph} className="mt-5 text-sm leading-relaxed text-pretty">
              {paragraph}
            </p>
          ))}
          <ul className="mt-8 space-y-3 border-t border-line pt-6">
            {profile.docNotes[lang].map((note) => (
              <li key={note} className="text-sm text-stone">
                {note}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 border-t border-line px-5 py-4">
        <button type="button" onClick={onPass} aria-label={dict.pass} className="min-h-12 border border-line text-lg text-stone">
          ×
        </button>
        <button type="button" onClick={onLike} className="min-h-12 border border-gold text-xs tracking-widest text-gold uppercase">
          {dict.hold}
        </button>
      </div>
    </div>
  );
}
