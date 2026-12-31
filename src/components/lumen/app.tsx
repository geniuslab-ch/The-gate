import { useEffect, useState } from "react";
import { copy, type Role } from "@/lib/lumen/content";
import { signalCount, useLumen } from "@/lib/lumen/store";
import { Feed } from "@/components/lumen/feed";
import { FilterSheet } from "@/components/lumen/filters";
import { ChatRoom, Salon, Signals } from "@/components/lumen/rooms";
import { Wheel } from "@/components/lumen/wheel";
import { EMPTY_FILTER, FILTER_COPY, activeFilters } from "@/lib/lumen/filter";

export function LumenApp() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const persist = useLumen.persist;
    if (persist.hasHydrated()) {
      setReady(true);
      return;
    }
    const unsub = persist.onFinishHydration(() => setReady(true));
    void persist.rehydrate();
    return unsub;
  }, []);

  if (!ready) {
    return (
      <main className="grid h-dvh place-items-center bg-night">
        <p className="font-display text-5xl tracking-widest text-ink">Lumen</p>
      </main>
    );
  }

  return <House />;
}

function House() {
  const entered = useLumen((state) => state.entered);
  const lang = useLumen((state) => state.lang);
  const dict = copy[lang];

  return (
    <div className="min-h-dvh bg-deep text-ink lg:flex">
      <aside className="hidden flex-1 lg:flex lg:items-center lg:justify-end lg:pr-16">
        <div className="max-w-xs">
          <p className="font-display text-5xl">Lumen</p>
          <p className="mt-4 font-display text-2xl leading-snug text-stone italic">{dict.tagline}</p>
          <p className="mt-4 text-sm leading-relaxed text-ink">{dict.pitch}</p>
          <ul className="mt-8 space-y-3">
            {(
              [
                ["Lumen", dict.lumenHook],
                ["Pulse", dict.pulseHook],
                ["Muse", dict.museHook],
              ] as const
            ).map(([name, hook]) => (
              <li key={name}>
                <span className="text-xs tracking-widest text-gold uppercase">{name}</span>
                <span className="mt-1 block font-display text-xl leading-snug text-ink italic">{hook}</span>
              </li>
            ))}
          </ul>
          <h2 className="mt-10 text-xs tracking-widest text-gold uppercase">{dict.rulesTitle}</h2>
          <ol className="mt-4 space-y-4">
            {dict.rules.map((rule) => (
              <li key={rule} className="text-sm leading-relaxed text-pretty text-ink">
                {rule}
              </li>
            ))}
          </ol>
        </div>
      </aside>
      <div className="mx-auto flex h-dvh w-full max-w-md min-h-0 flex-col overflow-hidden bg-night pb-16 lg:mx-0 lg:shrink-0">
        {entered ? <Shell /> : <Threshold />}
      </div>
      <div className="hidden flex-1 lg:block" />
    </div>
  );
}

function Threshold() {
  const lang = useLumen((state) => state.lang);
  const enter = useLumen((state) => state.enter);
  const dict = copy[lang];
  const [role, setRole] = useState<Role | null>(null);
  const [nudge, setNudge] = useState(false);
  const roles: { id: Role; hook: string; body: string }[] = [
    { id: "lumen", hook: dict.lumenHook, body: dict.lumenBody },
    { id: "pulse", hook: dict.pulseHook, body: dict.pulseBody },
    { id: "muse", hook: dict.museHook, body: dict.museBody },
  ];
  const action =
    role === "lumen" ? dict.enterLumen : role === "pulse" ? dict.enterPulse : role === "muse" ? dict.enterMuse : dict.choose;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="flex items-center justify-between px-6 py-5">
        <p className="text-xs tracking-widest text-gold uppercase">Lumen</p>
        <LangSwitch />
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-6">
        <h1 className="font-display text-6xl leading-none">Lumen</h1>
        <p className="mt-4 max-w-xs font-display text-2xl leading-snug text-ink italic">{dict.pitch}</p>
        <div className="mt-8 border-t border-line">
          {roles.map((item) => {
            const active = role === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setRole(item.id);
                  setNudge(false);
                }}
                className={`block w-full border-b border-line py-4 text-left ${active ? "border-l border-l-gold bg-panel pr-2 pl-4" : "pl-0"}`}
              >
                <span className={`text-xs tracking-widest uppercase ${active || (nudge && !role) ? "text-gold" : "text-stone"}`}>
                  {item.id}
                </span>
                <span className="mt-1 block font-display text-2xl leading-snug text-ink italic">{item.hook}</span>
                {active ? <span className="mt-2 block text-sm leading-relaxed text-pretty text-stone">{item.body}</span> : null}
              </button>
            );
          })}
        </div>
        {role === "lumen" ? <p className="mt-5 text-sm leading-relaxed text-pretty text-stone">{dict.lumenWarn}</p> : null}
      </div>
      <footer className="shrink-0 px-6 py-4">
        <p className="mb-3 text-xs tracking-widest text-stone uppercase">{dict.thresholdNote}</p>
        <button
          type="button"
          onClick={() => {
            if (!role) {
              setNudge(true);
              return;
            }
            enter(role);
          }}
          className={`min-h-12 w-full px-3 py-3 text-xs leading-relaxed tracking-[0.16em] uppercase ${role ? "bg-gold text-night" : "bg-panel text-ink"}`}
        >
          {action}
        </button>
      </footer>
    </div>
  );
}

function Shell() {
  const screen = useLumen((state) => state.screen);
  const setScreen = useLumen((state) => state.setScreen);
  const maison = useLumen((state) => state.setMaison);
  const maisonOpen = useLumen((state) => state.maison);
  const notice = useLumen((state) => state.notice);
  const clearNotice = useLumen((state) => state.clearNotice);
  const lang = useLumen((state) => state.lang);
  const perspective = useLumen((state) => state.perspective);
  const setPerspective = useLumen((state) => state.setPerspective);
  const spark = useLumen((state) => state.spark);
  const filtersOpen = useLumen((state) => state.filtersOpen);
  const setFiltersOpen = useLumen((state) => state.setFiltersOpen);
  const filter = useLumen((state) => state.filter);
  const setFilter = useLumen((state) => state.setFilter);
  const browse = useLumen((state) => state.browse);
  const setBrowse = useLumen((state) => state.setBrowse);
  const interests = useLumen((state) => state.interests);
  const peerLikes = useLumen((state) => state.peerLikes);
  const dict = copy[lang];
  const filterCopy = FILTER_COPY[lang];
  const filterCount = activeFilters(filter);
  const dot = signalCount({ perspective, interests, peerLikes });
  const chatting = screen === "chat";

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(clearNotice, 2400);
    return () => window.clearTimeout(timer);
  }, [notice, clearNotice]);

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      {chatting ? null : (
        <header className="flex items-center justify-between px-5 py-4">
          <div>
            <p className="font-display text-2xl leading-none">Lumen</p>
            <p className="mt-1 text-xs tracking-widest text-stone uppercase">{perspective}</p>
          </div>
          <div className="flex items-center gap-4">
            {perspective !== "muse" ? (
              <button
                type="button"
                onClick={() => setPerspective(perspective === "lumen" ? "pulse" : "lumen")}
                className="min-h-11 max-w-24 text-right text-[10px] leading-tight tracking-[0.12em] text-stone uppercase"
              >
                {perspective === "lumen" ? dict.becomePulse : dict.becomeLumen}
              </button>
            ) : null}
            <button type="button" onClick={() => maison(true)} className="min-h-11 text-xs tracking-widest text-gold uppercase">
              {dict.maison}
            </button>
          </div>
        </header>
      )}
      {!chatting && (screen === "feed" || screen === "wheel") ? (
        <div className="flex items-center justify-between border-b border-line px-5 py-1">
          <button type="button" onClick={() => setFiltersOpen(true)} className="min-h-10 text-xs tracking-widest text-ink uppercase">
            {filterCount > 0
              ? `${filterCount} ${filterCount > 1 ? filterCopy.activePlural : filterCopy.active}`
              : filterCopy.title}
          </button>
          {filterCount > 0 ? (
            <button type="button" onClick={() => setFilter(EMPTY_FILTER)} className="min-h-10 text-xs tracking-widest text-gold uppercase underline decoration-gold/60 underline-offset-4">
              {filterCopy.reset}
            </button>
          ) : null}
        </div>
      ) : null}
      {!chatting && screen === "feed" ? (
        <div className="grid grid-cols-2 border-b border-line">
          {(["film", "lists"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setBrowse(mode)}
              className={`relative min-h-10 text-xs tracking-widest uppercase ${browse === mode ? "text-gold" : "text-stone"}`}
            >
              {browse === mode ? <span className="absolute right-8 bottom-0 left-8 h-px bg-gold" /> : null}
              {mode === "film" ? dict.film : dict.lists}
            </button>
          ))}
        </div>
      ) : null}
      {notice && !chatting ? (
        <p className="pointer-events-none absolute top-16 right-0 left-0 z-10 px-6 text-center text-xs tracking-widest text-gold uppercase">
          {notice}
        </p>
      ) : null}
      <main className="relative min-h-0 flex-1">
        {screen === "feed" ? <Feed /> : null}
        {screen === "signals" ? <Signals /> : null}
        {screen === "salon" ? <Salon /> : null}
        {screen === "wheel" && perspective === "lumen" ? <Wheel /> : null}
        {screen === "chat" ? <ChatRoom /> : null}
      </main>
      {chatting ? null : (
        <nav className={`grid shrink-0 border-t border-line bg-night ${perspective === "lumen" ? "grid-cols-4" : "grid-cols-3"}`}>
          {(
            [
              ["feed", dict.discover],
              ["signals", dict.signals],
              ["salon", dict.salon],
              ...(perspective === "lumen" ? [["wheel", dict.wheel] as const] : []),
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setScreen(id)}
              className={`relative min-h-14 px-1 text-[10px] tracking-[0.14em] uppercase ${screen === id ? "text-gold" : "text-stone"}`}
            >
              {screen === id ? <span className="absolute top-0 right-3 left-3 h-px bg-gold" /> : null}
              <span className="inline-flex items-center gap-1.5">
                {label}
                {id === "signals" && dot > 0 ? <span className="h-1.5 w-1.5 rounded-full bg-gold" /> : null}
              </span>
            </button>
          ))}
        </nav>
      )}
      {maisonOpen ? <Maison /> : null}
      {filtersOpen ? <FilterSheet /> : null}
      {spark ? <Spark /> : null}
    </div>
  );
}

function Maison() {
  const lang = useLumen((state) => state.lang);
  const perspective = useLumen((state) => state.perspective);
  const setPerspective = useLumen((state) => state.setPerspective);
  const privateName = useLumen((state) => state.privateName);
  const setPrivateName = useLumen((state) => state.setPrivateName);
  const close = useLumen((state) => state.setMaison);
  const reset = useLumen((state) => state.reset);
  const dict = copy[lang];
  const regard = perspective === "muse" ? [] : (["lumen", "pulse"] as const);

  return (
    <div className="absolute inset-0 z-20 flex flex-col bg-night">
      <header className="flex items-center justify-between px-5 py-4">
        <p className="text-xs tracking-widest text-gold uppercase">{dict.maison}</p>
        <button type="button" onClick={() => close(false)} className="min-h-11 text-xs tracking-widest text-stone uppercase">
          {dict.close}
        </button>
      </header>
      <div className="flex-1 overflow-y-auto px-6 pb-12">
        <div className="flex items-center justify-between">
          <p className="text-xs tracking-widest text-stone uppercase">{dict.language}</p>
          <LangSwitch />
        </div>
        {perspective === "muse" ? (
          <p className="mt-8 max-w-xs font-display text-3xl leading-snug italic">{dict.museFixed}</p>
        ) : (
          <>
            <h2 className="mt-8 font-display text-3xl">{dict.enterAs}</h2>
            <div className="mt-4 flex gap-6">
              {regard.map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setPerspective(role)}
                  className={`min-h-11 text-xs tracking-widest uppercase ${perspective === role ? "text-gold" : "text-stone"}`}
                >
                  {role}
                </button>
              ))}
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-stone">{dict.switchHint}</p>
          </>
        )}
        {perspective === "lumen" ? (
          <label className="mt-10 block">
            <span className="text-xs tracking-widest text-stone uppercase">{dict.privateName}</span>
            <input
              value={privateName}
              onChange={(event) => setPrivateName(event.target.value)}
              placeholder={dict.namePlaceholder}
              autoComplete="off"
              className="mt-3 w-full border-b border-line bg-transparent py-2 text-sm outline-none placeholder:text-stone"
            />
            <span className="mt-3 block text-sm leading-relaxed text-stone">{dict.privateHint}</span>
          </label>
        ) : null}
        <h2 className="mt-12 text-xs tracking-widest text-gold uppercase">{dict.rulesTitle}</h2>
        <ol className="mt-4 space-y-4">
          {dict.rules.map((rule) => (
            <li key={rule} className="text-sm leading-relaxed text-pretty text-ink">
              {rule}
            </li>
          ))}
        </ol>
        <button type="button" onClick={() => reset()} className="mt-12 min-h-11 text-xs tracking-widest text-stone uppercase">
          {dict.reset}
        </button>
      </div>
    </div>
  );
}

function Spark() {
  const lang = useLumen((state) => state.lang);
  const spark = useLumen((state) => state.spark);
  const dismiss = useLumen((state) => state.dismissSpark);
  const dict = copy[lang];
  if (!spark) return null;
  return (
    <div className="absolute inset-0 z-40 flex flex-col bg-night px-8">
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <Matchstick />
        <p className="mt-8 text-xs tracking-widest text-gold uppercase">{dict.matchKicker}</p>
        <h2 className="mt-3 font-display text-6xl leading-none italic">{dict.matchDone}</h2>
        <p className="mt-4 max-w-xs text-sm leading-relaxed text-stone">{spark.line}</p>
      </div>
      <button type="button" onClick={dismiss} className="mb-6 min-h-12 w-full bg-gold text-xs tracking-widest text-night uppercase">
        {spark.group ? dict.createGroup : dict.enterRoom}
      </button>
    </div>
  );
}

function Matchstick() {
  return (
    <div className="relative h-28 w-24" aria-hidden>
      <span className="absolute top-8 left-1/2 h-16 w-px origin-bottom -translate-x-3 -rotate-[32deg] bg-gold" />
      <span className="absolute top-8 left-1/2 h-16 w-px origin-bottom translate-x-3 rotate-[32deg] bg-gold" />
      <span className="absolute top-5 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-gold" />
      <span className="absolute top-2 left-1/2 h-4 w-px -translate-x-1/2 bg-ink" />
    </div>
  );
}
function LangSwitch() {
  const lang = useLumen((state) => state.lang);
  const setLang = useLumen((state) => state.setLang);
  return (
    <div className="flex gap-3 text-xs tracking-widest uppercase">
      {(["en", "fr"] as const).map((item) => (
        <button key={item} type="button" onClick={() => setLang(item)} className={lang === item ? "text-gold" : "text-stone"}>
          {item}
        </button>
      ))}
    </div>
  );
}
