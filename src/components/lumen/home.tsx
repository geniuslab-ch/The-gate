import { actorId, copy, tx } from "@/lib/lumen/content";
import { narrow } from "@/lib/lumen/filter";
import { feedFor, signalCount, useLumen } from "@/lib/lumen/store";

export function Home() {
  const lang = useLumen((state) => state.lang);
  const dict = copy[lang];
  const perspective = useLumen((state) => state.perspective);
  const passes = useLumen((state) => state.passes);
  const interests = useLumen((state) => state.interests);
  const peerLikes = useLumen((state) => state.peerLikes);
  const trios = useLumen((state) => state.trios);
  const filter = useLumen((state) => state.filter);
  const setScreen = useLumen((state) => state.setScreen);
  const cards = narrow(feedFor({ perspective, passes, interests, peerLikes }), filter);
  const lead = cards[0];
  const waiting = signalCount({ perspective, interests, peerLikes });
  const me = actorId(perspective);
  const rooms =
    perspective === "lumen"
      ? interests.filter((item) => item.status === "accepted").length + trios.length
      : interests.filter((item) => item.to === me && item.status === "accepted").length +
        trios.filter((item) => item.pulseId === me || item.museId === me).length;

  return (
    <section className="h-full overflow-y-auto px-6 py-8">
      <p className="text-xs tracking-widest text-gold uppercase">{dict.home}</p>
      <h1 className="mt-3 max-w-xs font-display text-5xl leading-none italic">{dict.homeLine}</h1>
      <div className="mt-8 grid grid-cols-3 border-y border-line">
        <Fact n={cards.length} label={dict.still} />
        <Fact n={rooms} label={dict.roomsOpen} />
        <Fact n={waiting} label={dict.waiting} />
      </div>
      {waiting > 0 ? (
        <button type="button" onClick={() => setScreen("signals")} className="mt-6 min-h-11 text-xs tracking-widest text-gold uppercase">
          {dict.signals}
        </button>
      ) : null}
      {lead ? (
        <button type="button" onClick={() => setScreen("feed")} className="mt-8 block w-full text-left">
          <img src={lead.image} alt="" className="h-52 w-full object-cover" />
          <p className="mt-3 text-xs tracking-widest text-stone uppercase">
            {lead.role} · {tx(lang, lead.city)}
          </p>
          <p className="mt-2 font-display text-3xl leading-tight">{tx(lang, lead.intent)}</p>
        </button>
      ) : (
        <p className="mt-10 font-display text-3xl leading-tight">{dict.emptyFeed}</p>
      )}
      <div className="mt-8 grid grid-cols-2 gap-3">
        <button type="button" onClick={() => setScreen("feed")} className="min-h-12 border border-line text-xs tracking-widest text-ink uppercase">
          {dict.discover}
        </button>
        <button type="button" onClick={() => setScreen("wheel")} className="min-h-12 bg-gold text-xs tracking-widest text-night uppercase">
          {dict.wheel}
        </button>
      </div>
    </section>
  );
}

function Fact({ n, label }: { n: number; label: string }) {
  return (
    <div className="px-1 py-4 text-center">
      <p className="font-display text-3xl leading-none text-gold">{n}</p>
      <p className="mt-2 text-[10px] tracking-widest text-stone uppercase">{label}</p>
    </div>
  );
}
