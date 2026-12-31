import { useEffect, useRef, useState } from "react";
import { copy, profileById, tx, type Profile } from "@/lib/lumen/content";
import {
  myInterests,
  pairKey,
  trioProposals,
  useLumen,
  visibleTrios,
  type ChatRef,
  type Msg,
} from "@/lib/lumen/store";
import { actorId } from "@/lib/lumen/content";

function personLabel(profile: Profile, lang: "en" | "fr") {
  if (profile.role === "pulse") return tx(lang, profile.place);
  return `${profile.name} · ${tx(lang, profile.place)}`;
}

export function Signals() {
  const lang = useLumen((state) => state.lang);
  const perspective = useLumen((state) => state.perspective);
  const interests = useLumen((state) => state.interests);
  const peerLikes = useLumen((state) => state.peerLikes);
  const respond = useLumen((state) => state.respond);
  const like = useLumen((state) => state.like);
  const dict = copy[lang];
  const mine = myInterests({ perspective, interests });
  const self = actorId(perspective);

  const peers =
    perspective === "lumen"
      ? []
      : peerLikes.filter(
          (likeItem) =>
            likeItem.to === self &&
            !peerLikes.some((back) => back.from === self && back.to === likeItem.from),
        );

  const lumenRows = perspective === "lumen" ? mine : mine.filter((item) => item.status === "pending");

  if (lumenRows.length === 0 && peers.length === 0) {
    return (
      <section className="flex h-full flex-col justify-end px-6 py-16">
        <p className="font-display text-4xl leading-tight">{dict.noSignals}</p>
      </section>
    );
  }

  return (
    <section className="h-full overflow-y-auto px-6 py-8">
      <h1 className="font-display text-4xl">{dict.signals}</h1>
      {perspective === "lumen" ? <p className="mt-3 max-w-xs text-sm leading-relaxed text-stone">{dict.outgoingHint}</p> : null}
      <div className="mt-8">
        {lumenRows.map((item) => {
          const profile = profileById(item.to);
          if (!profile) return null;
          const status =
            item.status === "pending" ? dict.pending : item.status === "accepted" ? dict.accepted : dict.declined;
          return (
            <article key={item.id} className="border-t border-line py-6">
              {perspective === "lumen" ? (
                <>
                  <p className="text-xs tracking-widest text-gold uppercase">{profile.role}</p>
                  <h2 className="mt-2 font-display text-3xl leading-tight">{personLabel(profile, lang)}</h2>
                  <p className="mt-2 text-sm text-stone">{tx(lang, profile.city)}</p>
                  <p className="mt-4 text-sm leading-relaxed text-ink">{status}</p>
                </>
              ) : (
                <>
                  <p className="text-xs tracking-widest text-gold uppercase">{dict.fromLumen}</p>
                  <h2 className="mt-2 font-display text-3xl leading-tight">{dict.interestedTitle}</h2>
                  <p className="mt-3 max-w-xs text-sm leading-relaxed text-stone">{dict.interestedBody}</p>
                  <div className="mt-5 flex gap-6">
                    <button type="button" onClick={() => respond(item.id, false)} className="min-h-12 text-xs tracking-widest text-stone uppercase">
                      {dict.decline}
                    </button>
                    <button type="button" onClick={() => respond(item.id, true)} className="min-h-12 text-xs tracking-widest text-gold uppercase">
                      {dict.open}
                    </button>
                  </div>
                </>
              )}
            </article>
          );
        })}
        {peers.map((item) => {
          const profile = profileById(item.from);
          if (!profile) return null;
          return (
            <article key={`${item.from}-${item.to}`} className="border-t border-line py-6">
              <p className="text-xs tracking-widest text-stone uppercase">{dict.direct}</p>
              <h2 className="mt-2 font-display text-3xl leading-tight">{personLabel(profile, lang)}</h2>
              <p className="mt-2 text-sm text-stone">
                {tx(lang, profile.city)} · {dict.peerHeld}
              </p>
              <button type="button" onClick={() => like(profile.id)} className="mt-5 min-h-12 text-xs tracking-widest text-gold uppercase">
                {dict.holdBack}
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function Salon() {
  const lang = useLumen((state) => state.lang);
  const perspective = useLumen((state) => state.perspective);
  const interests = useLumen((state) => state.interests);
  const peerLikes = useLumen((state) => state.peerLikes);
  const trios = useLumen((state) => state.trios);
  const openChat = useLumen((state) => state.openChat);
  const openTrio = useLumen((state) => state.openTrio);
  const dict = copy[lang];
  const self = actorId(perspective);
  const rooms = (perspective === "lumen" ? interests : interests.filter((item) => item.to === self)).filter(
    (item) => item.status === "accepted",
  );
  const mutuals =
    perspective === "lumen"
      ? []
      : peerLikes
          .filter((like) => like.from === self && peerLikes.some((back) => back.from === like.to && back.to === self))
          .map((like) => profileById(like.to))
          .filter((profile): profile is Profile => Boolean(profile));
  const proposals = perspective === "lumen" ? trioProposals({ interests, trios }).filter((item) => !item.opened) : [];
  const rooms3 = visibleTrios({ perspective, trios });
  const empty = rooms.length === 0 && mutuals.length === 0 && proposals.length === 0 && rooms3.length === 0;

  if (empty) {
    return (
      <section className="flex h-full flex-col justify-end px-6 py-16">
        <p className="font-display text-4xl leading-tight">{dict.salonEmpty}</p>
      </section>
    );
  }

  return (
    <section className="h-full overflow-y-auto px-6 py-8">
      <h1 className="font-display text-4xl">{dict.salonTitle}</h1>
      <div className="mt-8">
        {proposals.map((item) => {
          const pulse = profileById(item.pulseId);
          const muse = profileById(item.museId);
          if (!pulse || !muse) return null;
          return (
            <article key={`${item.pulseId}-${item.museId}`} className="border-t border-line py-6">
              <p className="text-xs tracking-widest text-gold uppercase">{dict.trioOffer}</p>
              <h2 className="mt-2 font-display text-3xl leading-tight">
                {tx(lang, pulse.place)}
                <span className="text-stone"> / </span>
                {muse.name}
              </h2>
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-stone">{dict.proposalHint}</p>
              <button
                type="button"
                onClick={() => openTrio(item.pulseId, item.museId)}
                className="mt-5 min-h-12 text-xs tracking-widest text-gold uppercase"
              >
                {dict.createGroup}
              </button>
            </article>
          );
        })}
        {rooms.map((item) => {
          const profile = profileById(item.to);
          if (!profile) return null;
          const title = perspective === "lumen" ? personLabel(profile, lang) : item.revealed ? item.revealedName : dict.fromLumen;
          return (
            <RoomRow
              key={item.id}
              kicker={perspective === "lumen" ? profile.role : dict.unnamed}
              title={title}
              meta={perspective === "lumen" ? tx(lang, profile.city) : dict.stillHidden}
              action={dict.enterRoom}
              onOpen={() => openChat({ kind: "interest", id: item.id })}
            />
          );
        })}
        {mutuals.map((profile) => (
          <RoomRow
            key={profile.id}
            kicker={dict.direct}
            title={personLabel(profile, lang)}
            meta={tx(lang, profile.city)}
            action={dict.enterRoom}
            onOpen={() => openChat({ kind: "peer", key: pairKey(self, profile.id) })}
          />
        ))}
        {rooms3.map((trio) => {
          const pulse = profileById(trio.pulseId);
          const muse = profileById(trio.museId);
          if (!pulse || !muse) return null;
          const title =
            perspective === "lumen"
              ? `${tx(lang, pulse.place)} / ${muse.name}`
              : perspective === "pulse"
                ? muse.name
                : tx(lang, pulse.place);
          return (
            <RoomRow
              key={trio.id}
              kicker={dict.threeRoom}
              title={title}
              meta={trio.revealed ? trio.revealedName : dict.stillHidden}
              action={dict.enterRoom}
              onOpen={() => openChat({ kind: "trio", id: trio.id })}
            />
          );
        })}
      </div>
    </section>
  );
}

function RoomRow({
  kicker,
  title,
  meta,
  action,
  onOpen,
}: {
  kicker: string;
  title: string;
  meta: string;
  action: string;
  onOpen: () => void;
}) {
  return (
    <article className="border-t border-line py-6">
      <p className="text-xs tracking-widest text-stone uppercase">{kicker}</p>
      <h2 className="mt-2 font-display text-3xl leading-tight">{title}</h2>
      <p className="mt-2 text-sm text-stone">{meta}</p>
      <button type="button" onClick={onOpen} className="mt-5 min-h-12 text-xs tracking-widest text-gold uppercase">
        {action}
      </button>
    </article>
  );
}

export function ChatRoom() {
  const lang = useLumen((state) => state.lang);
  const chat = useLumen((state) => state.chat);
  const closeChat = useLumen((state) => state.closeChat);
  const interests = useLumen((state) => state.interests);
  const trios = useLumen((state) => state.trios);
  const peerMessages = useLumen((state) => state.peerMessages);
  const perspective = useLumen((state) => state.perspective);
  const privateName = useLumen((state) => state.privateName);
  const setPrivateName = useLumen((state) => state.setPrivateName);
  const send = useLumen((state) => state.send);
  const reveal = useLumen((state) => state.reveal);
  const setDossier = useLumen((state) => state.setDossier);
  const dossierId = useLumen((state) => state.dossierId);
  const openTrio = useLumen((state) => state.openTrio);
  const roomNotes = useLumen((state) => state.roomNotes);
  const setNote = useLumen((state) => state.setNote);
  const dict = copy[lang];
  const [text, setText] = useState("");
  const [arm, setArm] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const view = resolveChat(chat, { interests, trios, peerMessages });
  const messages = view?.messages ?? [];

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length, dossierId]);

  if (!chat || !view) {
    return (
      <section className="flex h-full flex-col justify-end px-6 py-16">
        <button type="button" onClick={closeChat} className="text-xs tracking-widest text-gold uppercase">
          {dict.back}
        </button>
        <p className="mt-6 font-display text-4xl">{dict.salonEmpty}</p>
      </section>
    );
  }

  if (dossierId) {
    const profile = profileById(dossierId);
    if (profile) return <Dossier profile={profile} />;
  }

  const canReveal = perspective === "lumen" && (chat.kind === "interest" || chat.kind === "trio") && !view.revealed;

  return (
    <section className="flex h-full flex-col">
      <header className="border-b border-line px-5 py-4">
        <div className="flex items-start justify-between gap-4">
          <button type="button" onClick={closeChat} className="min-h-11 text-xs tracking-widest text-stone uppercase">
            {dict.back}
          </button>
          <div className="flex gap-4">
            {view.docs.map((id) => {
              const profile = profileById(id);
              if (!profile) return null;
              const short = profile.role === "muse" ? profile.name : tx(lang, profile.place);
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setDossier(id)}
                  className="min-h-11 text-xs tracking-widest text-gold uppercase"
                >
                  {dict.dossier}
                  <span className="text-stone"> {short}</span>
                </button>
              );
            })}
          </div>
        </div>
        <p className="mt-3 text-xs tracking-widest text-gold uppercase">{view.kicker}</p>
        <h1 className="font-display text-3xl leading-tight">{view.title}</h1>
        <p className="mt-1 text-sm text-stone">{view.meta}</p>
        {perspective === "lumen"
          ? trioProposals({ interests, trios })
              .filter((item) => !item.opened && view.docs.some((id) => id === item.pulseId || id === item.museId))
              .map((item) => (
                <button
                  key={`${item.pulseId}-${item.museId}`}
                  type="button"
                  onClick={() => openTrio(item.pulseId, item.museId)}
                  className="mt-4 min-h-11 text-xs tracking-widest text-gold uppercase"
                >
                  {dict.connect}
                </button>
              ))
          : null}
      </header>
      <div className="flex-1 space-y-8 overflow-y-auto px-5 py-6">
        {canReveal ? (
          <div className="border border-line px-4 py-4">
            <p className="text-sm leading-relaxed text-stone">{arm ? dict.revealWarn : dict.anonymousLine}</p>
            {arm ? (
              <div className="mt-4">
                <input
                  value={privateName}
                  onChange={(event) => setPrivateName(event.target.value)}
                  placeholder={dict.namePlaceholder}
                  autoComplete="off"
                  className="w-full border-b border-line bg-transparent py-2 text-sm text-ink outline-none placeholder:text-stone"
                />
                <div className="mt-4 flex gap-6">
                  <button type="button" onClick={() => setArm(false)} className="min-h-11 text-xs tracking-widest text-stone uppercase">
                    {dict.keepHidden}
                  </button>
                  <button
                    type="button"
                    disabled={!privateName.trim()}
                    onClick={() => {
                      reveal();
                      setArm(false);
                    }}
                    className="min-h-11 text-xs tracking-widest text-gold uppercase disabled:opacity-40"
                  >
                    {dict.confirmReveal}
                  </button>
                </div>
              </div>
            ) : (
              <button type="button" onClick={() => setArm(true)} className="mt-4 min-h-11 text-xs tracking-widest text-gold uppercase">
                {dict.reveal}
              </button>
            )}
          </div>
        ) : null}
        {messages.map((message) => (
          <Message key={message.id} message={message} revealedName={view.revealedName} />
        ))}
        <div ref={endRef} />
      </div>
      <label className="block border-t border-line px-5 py-3">
        <span className="text-xs tracking-widest text-stone uppercase">{dict.note}</span>
        <textarea
          value={roomNotes[chat.kind === "peer" ? chat.key : chat.id] ?? ""}
          onChange={(event) => setNote(chat.kind === "peer" ? chat.key : chat.id, event.target.value)}
          placeholder={dict.noteHint}
          className="mt-2 h-16 w-full resize-none bg-transparent text-sm leading-relaxed text-ink outline-none placeholder:text-stone"
        />
      </label>
      <form
        className="flex items-center gap-3 border-t border-line px-5 py-3"
        onSubmit={(event) => {
          event.preventDefault();
          send(text);
          setText("");
        }}
      >
        <label className="sr-only" htmlFor="letter">
          {dict.write}
        </label>
        <input
          id="letter"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder={dict.write}
          className="min-w-0 flex-1 bg-transparent py-3 text-sm text-ink outline-none placeholder:text-stone"
        />
        <button type="submit" className="min-h-11 text-xs tracking-widest text-gold uppercase">
          {dict.send}
        </button>
      </form>
    </section>
  );
}

function Message({ message, revealedName }: { message: Msg; revealedName: string }) {
  const lang = useLumen((state) => state.lang);
  const perspective = useLumen((state) => state.perspective);
  const dict = copy[lang];
  if (message.from === "system") {
    return <p className="text-center text-sm leading-relaxed text-pretty text-stone">{message.body}</p>;
  }
  const self = actorId(perspective);
  const mine = message.from === self;
  let label = dict.fromLumen;
  if (mine) label = dict.you;
  else if (message.from === "viewer-lumen") label = revealedName || dict.fromLumen;
  else {
    const profile = profileById(message.from);
    label = profile ? personLabel(profile, lang) : dict.fromLumen;
  }
  return (
    <div className={mine ? "ml-auto w-4/5 text-right" : "w-4/5"}>
      <p className="text-xs tracking-widest text-gold uppercase">{label}</p>
      <p className="mt-2 font-display text-2xl leading-snug text-pretty text-ink">{message.body}</p>
    </div>
  );
}

function Dossier({ profile }: { profile: Profile }) {
  const lang = useLumen((state) => state.lang);
  const setDossier = useLumen((state) => state.setDossier);
  const dict = copy[lang];
  return (
    <section className="flex h-full flex-col">
      <header className="px-5 py-4">
        <button type="button" onClick={() => setDossier(null)} className="min-h-11 text-xs tracking-widest text-stone uppercase">
          {dict.close}
        </button>
      </header>
      <div className="flex-1 overflow-y-auto px-6 pb-12">
        <p className="text-xs tracking-widest text-gold uppercase">
          {profile.role} · {tx(lang, profile.city)}
        </p>
        <h1 className="mt-3 font-display text-4xl leading-tight">{tx(lang, profile.docTitle)}</h1>
        <p className="mt-2 text-sm text-stone">{profile.role === "muse" ? profile.name : tx(lang, profile.place)}</p>
        {profile.docBody[lang].map((paragraph) => (
          <p key={paragraph} className="mt-5 text-sm leading-relaxed text-pretty text-ink">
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
    </section>
  );
}

function resolveChat(
  chat: ChatRef | null,
  state: {
    interests: ReturnType<typeof useLumen.getState>["interests"];
    trios: ReturnType<typeof useLumen.getState>["trios"];
    peerMessages: ReturnType<typeof useLumen.getState>["peerMessages"];
  },
): { title: string; kicker: string; meta: string; messages: Msg[]; docs: string[]; revealed: boolean; revealedName: string } | null {
  if (!chat) return null;
  const lang = useLumen.getState().lang;
  const perspective = useLumen.getState().perspective;
  const dict = copy[lang];
  if (chat.kind === "interest") {
    const interest = state.interests.find((item) => item.id === chat.id);
    const profile = interest ? profileById(interest.to) : null;
    if (!interest || !profile || interest.status !== "accepted") return null;
    const named = interest.revealed ? interest.revealedName : "";
    return {
      kicker: perspective === "lumen" ? profile.role : dict.unnamed,
      title: perspective === "lumen" ? personLabel(profile, lang) : named || dict.fromLumen,
      meta: perspective === "lumen" ? tx(lang, profile.city) : interest.revealed ? "" : dict.stillHidden,
      messages: interest.messages,
      docs: [profile.id],
      revealed: interest.revealed,
      revealedName: named,
    };
  }
  if (chat.kind === "peer") {
    const [a, b] = chat.key.split("~");
    const self = actorId(perspective);
    const otherId = self === a ? b : a;
    const profile = profileById(otherId);
    if (!profile) return null;
    return {
      kicker: dict.direct,
      title: personLabel(profile, lang),
      meta: tx(lang, profile.city),
      messages: state.peerMessages[chat.key] ?? [],
      docs: [profile.id],
      revealed: false,
      revealedName: "",
    };
  }
  const trio = state.trios.find((item) => item.id === chat.id);
  if (!trio) return null;
  const pulse = profileById(trio.pulseId);
  const muse = profileById(trio.museId);
  if (!pulse || !muse) return null;
  const title =
    perspective === "lumen"
      ? `${tx(lang, pulse.place)} / ${muse.name}`
      : perspective === "pulse"
        ? muse.name
        : tx(lang, pulse.place);
  return {
    kicker: dict.threeRoom,
    title,
    meta: trio.revealed ? trio.revealedName : dict.stillHidden,
    messages: trio.messages,
    docs: [pulse.id, muse.id].filter((id) => perspective === "lumen" || id !== actorId(perspective)),
    revealed: trio.revealed,
    revealedName: trio.revealedName,
  };
}
