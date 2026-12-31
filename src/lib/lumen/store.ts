import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { actorId, copy, PROFILES, profileById, type Lang, type Role } from "@/lib/lumen/content";
import { EMPTY_FILTER, type FeedFilter } from "@/lib/lumen/filter";

export type ChatRef =
  | { kind: "interest"; id: string }
  | { kind: "peer"; key: string }
  | { kind: "trio"; id: string };

export type Msg = { id: string; from: string; body: string; at: number };

export type Interest = {
  id: string;
  to: string;
  status: "pending" | "accepted" | "declined";
  revealed: boolean;
  revealedName: string;
  messages: Msg[];
  createdAt: number;
};

export type Trio = {
  id: string;
  pulseId: string;
  museId: string;
  revealed: boolean;
  revealedName: string;
  messages: Msg[];
  createdAt: number;
};

type PeerLike = { from: string; to: string };

type Screen = "home" | "feed" | "signals" | "salon" | "chat" | "wheel";

export type KeptProjection = {
  id: string;
  pulseId: string;
  museId: string;
  url: string | null;
  at: number;
};

export type PairLike = { pulseId: string; museId: string; at: number };

export type Spark = {
  line: string;
  chat: ChatRef;
  group: boolean;
};

type State = {
  lang: Lang;
  entered: boolean;
  perspective: Role;
  privateName: string;
  screen: Screen;
  chat: ChatRef | null;
  maison: boolean;
  dossierId: string | null;
  notice: string | null;
  interests: Interest[];
  passes: { actor: string; profileId: string }[];
  peerLikes: PeerLike[];
  peerMessages: Record<string, Msg[]>;
  trios: Trio[];
  projections: KeptProjection[];
  pairLikes: PairLike[];
  spark: Spark | null;
  filter: FeedFilter;
  roomNotes: Record<string, string>;
  filtersOpen: boolean;
  browse: "film" | "lists";
  setFilter: (filter: FeedFilter) => void;
  setFiltersOpen: (open: boolean) => void;
  setBrowse: (browse: "film" | "lists") => void;
  setNote: (key: string, body: string) => void;
  keepProjection: (pulseId: string, museId: string, url: string | null) => void;
  togglePair: (pulseId: string, museId: string) => void;
  dismissSpark: () => void;
  setLang: (lang: Lang) => void;
  enter: (role: Role) => void;
  setPerspective: (role: Role) => void;
  setPrivateName: (name: string) => void;
  setScreen: (screen: Screen) => void;
  openChat: (chat: ChatRef) => void;
  closeChat: () => void;
  setMaison: (open: boolean) => void;
  setDossier: (id: string | null) => void;
  clearNotice: () => void;
  pass: (profileId: string) => void;
  like: (profileId: string) => void;
  respond: (id: string, accept: boolean) => void;
  settle: (id: string) => void;
  send: (body: string) => void;
  reveal: () => void;
  openTrio: (pulseId: string, museId: string) => void;
  reset: () => void;
};

let seq = 0;
function uid(prefix: string) {
  seq += 1;
  return `${prefix}-${Date.now().toString(36)}-${seq}`;
}

export function pairKey(a: string, b: string) {
  return [a, b].sort().join("~");
}

function sys(lang: Lang, key: "opened" | "mutual" | "trio"): Msg {
  return { id: uid("m"), from: "system", body: copy[lang][key === "opened" ? "systemOpened" : key === "mutual" ? "systemMutual" : "systemTrio"], at: Date.now() };
}

function named(lang: Lang, name: string): Msg {
  return { id: uid("m"), from: "system", body: `${copy[lang].systemNamed} ${name}.`, at: Date.now() };
}

const seedInterests = (): Interest[] => [
  {
    id: "int-salle",
    to: "pulse-salle",
    status: "pending",
    revealed: false,
    revealedName: "",
    messages: [],
    createdAt: 1,
  },
  {
    id: "int-ines",
    to: "muse-ines",
    status: "pending",
    revealed: false,
    revealedName: "",
    messages: [],
    createdAt: 2,
  },
];

const seedPeer = (): PeerLike[] => [
  { from: "pulse-lyon", to: "muse-ines" },
  { from: "muse-lea", to: "pulse-salle" },
];

function blank(): Pick<
  State,
  | "entered"
  | "perspective"
  | "privateName"
  | "screen"
  | "chat"
  | "maison"
  | "dossierId"
  | "notice"
  | "interests"
  | "passes"
  | "peerLikes"
  | "peerMessages"
  | "trios"
  | "projections"
  | "pairLikes"
  | "spark"
  | "filter"
  | "roomNotes"
> {
  return {
    entered: false,
    perspective: "lumen",
    privateName: "",
    screen: "home",
    chat: null,
    maison: false,
    dossierId: null,
    notice: null,
    interests: seedInterests(),
    passes: [],
    peerLikes: seedPeer(),
    peerMessages: {},
    trios: [],
    projections: [],
    pairLikes: [],
    spark: null,
    filter: EMPTY_FILTER,
    roomNotes: {},
  };
}

function senderOf(state: State) {
  return actorId(state.perspective);
}

export const useLumen = create<State>()(
  persist(
    (set, get) => ({
      lang: "en",
      ...blank(),
      filtersOpen: false,
      browse: "film",
      setFilter: (filter) => set({ filter, filtersOpen: false }),
      setFiltersOpen: (filtersOpen) => set({ filtersOpen }),
      setBrowse: (browse) => set({ browse }),
      setNote: (key, body) => set({ roomNotes: { ...get().roomNotes, [key]: body.slice(0, 800) } }),
      setLang: (lang) => set({ lang }),
      enter: (role) => set({ entered: true, perspective: role, screen: "home", maison: false, chat: null }),
      setPerspective: (role) => {
        const current = get().perspective;
        if (current === "muse" || role === "muse") return;
        set({ perspective: role, screen: "home", chat: null, dossierId: null, maison: false });
      },
      setPrivateName: (name) => set({ privateName: name.slice(0, 48) }),
      setScreen: (screen) => {
        set({ screen, dossierId: null, maison: false });
      },
      openChat: (chat) => set({ chat, screen: "chat", dossierId: null, maison: false }),
      closeChat: () => set({ screen: "salon", chat: null, dossierId: null }),
      setMaison: (maison) => set({ maison }),
      setDossier: (dossierId) => set({ dossierId }),
      clearNotice: () => set({ notice: null }),
      pass: (profileId) => {
        const actor = actorId(get().perspective);
        if (get().passes.some((item) => item.actor === actor && item.profileId === profileId)) return;
        set({ passes: [...get().passes, { actor, profileId }] });
      },
      like: (profileId) => {
        const state = get();
        const me = actorId(state.perspective);
        const profile = profileById(profileId);
        if (!profile || profile.id === me) return;
        if (state.perspective === "lumen") {
          if (state.interests.some((item) => item.to === profileId)) return;
          const interest: Interest = {
            id: uid("int"),
            to: profileId,
            status: "pending",
            revealed: false,
            revealedName: "",
            messages: [],
            createdAt: Date.now(),
          };
          set({
            interests: [interest, ...state.interests],
            notice: copy[state.lang].noticeSent,
          });
          if (profile.returns && typeof window !== "undefined") {
            window.setTimeout(() => get().settle(interest.id), 1300);
          }
          return;
        }
        if (state.peerLikes.some((like) => like.from === me && like.to === profileId)) return;
        const peerLikes = [...state.peerLikes, { from: me, to: profileId }];
        const mutual = state.peerLikes.some((like) => like.from === profileId && like.to === me);
        const key = pairKey(me, profileId);
        const peerMessages = mutual
          ? {
              ...state.peerMessages,
              [key]: state.peerMessages[key]?.length ? state.peerMessages[key] : [sys(state.lang, "mutual")],
            }
          : state.peerMessages;
        set({
          peerLikes,
          peerMessages,
          notice: mutual ? null : copy[state.lang].noticeCard,
          spark: mutual
            ? {
                line:
                  state.lang === "fr"
                    ? "La salle et le concept se sont choisis."
                    : "The room and the concept chose each other.",
                chat: { kind: "peer", key },
                group: false,
              }
            : state.spark,
          maison: false,
        });
      },
      settle: (id) => {
        const state = get();
        const interest = state.interests.find((item) => item.id === id);
        const profile = interest ? profileById(interest.to) : null;
        if (!interest || interest.status !== "pending" || !profile) return;
        set({
          interests: state.interests.map((item) =>
            item.id === id
              ? {
                  ...item,
                  status: "accepted",
                  messages: [
                    sys(state.lang, "opened"),
                    { id: uid("m"), from: profile.id, body: copy[state.lang].reply, at: Date.now() },
                  ],
                }
              : item,
          ),
          notice: null,
          spark: {
            line:
              state.lang === "fr"
                ? `${profile.name} a répondu. Vous restez sans nom.`
                : `${profile.name} answered. You stay unnamed.`,
            chat: { kind: "interest", id },
            group: false,
          },
        });
      },
      respond: (id, accept) => {
        const state = get();
        const self = actorId(state.perspective);
        const interest = state.interests.find((item) => item.id === id);
        if (!interest || interest.to !== self || interest.status !== "pending") return;
        set({
          interests: state.interests.map((item) => {
            if (item.id !== id) return item;
            if (!accept) return { ...item, status: "declined" };
            return { ...item, status: "accepted", messages: [...item.messages, sys(state.lang, "opened")] };
          }),
          spark: accept
            ? {
                line:
                  state.lang === "fr"
                    ? "La salle est ouverte. Lumen reste sans nom."
                    : "The room is open. Lumen stays unnamed.",
                chat: { kind: "interest", id },
                group: false,
              }
            : state.spark,
          dossierId: null,
          maison: false,
        });
      },
      send: (body) => {
        const text = body.trim().slice(0, 600);
        const state = get();
        if (!text || !state.chat) return;
        const from = senderOf(state);
        const msg: Msg = { id: uid("m"), from, body: text, at: Date.now() };
        const chat = state.chat;
        if (chat.kind === "interest") {
          const interest = state.interests.find((item) => item.id === chat.id);
          if (!interest || interest.status !== "accepted") return;
          const self = state.perspective === "lumen" ? null : actorId(state.perspective);
          if (state.perspective !== "lumen" && interest.to !== self) return;
          set({
            interests: state.interests.map((item) =>
              item.id === chat.id ? { ...item, messages: [...item.messages, msg] } : item,
            ),
          });
          return;
        }
        if (chat.kind === "peer") {
          const [a, b] = chat.key.split("~");
          if (from !== a && from !== b) return;
          const prev = state.peerMessages[chat.key] ?? [];
          set({ peerMessages: { ...state.peerMessages, [chat.key]: [...prev, msg] } });
          return;
        }
        const trio = state.trios.find((item) => item.id === chat.id);
        if (!trio) return;
        const allowed =
          from === "viewer-lumen" || from === trio.pulseId || from === trio.museId;
        if (!allowed) return;
        set({
          trios: state.trios.map((item) =>
            item.id === trio.id ? { ...item, messages: [...item.messages, msg] } : item,
          ),
        });
      },
      reveal: () => {
        const state = get();
        const name = state.privateName.trim();
        const chat = state.chat;
        if (state.perspective !== "lumen" || !name || !chat) return;
        const line = named(state.lang, name);
        if (chat.kind === "interest") {
          const id = chat.id;
          set({
            interests: state.interests.map((item) =>
              item.id === id
                ? { ...item, revealed: true, revealedName: name, messages: [...item.messages, line] }
                : item,
            ),
          });
          return;
        }
        if (chat.kind === "trio") {
          const id = chat.id;
          set({
            trios: state.trios.map((item) =>
              item.id === id
                ? { ...item, revealed: true, revealedName: name, messages: [...item.messages, line] }
                : item,
            ),
          });
        }
      },
      openTrio: (pulseId, museId) => {
        const state = get();
        if (state.perspective !== "lumen") return;
        const ready =
          state.interests.some((item) => item.to === pulseId && item.status === "accepted") &&
          state.interests.some((item) => item.to === museId && item.status === "accepted");
        if (!ready) return;
        const existing = state.trios.find((item) => item.pulseId === pulseId && item.museId === museId);
        if (existing) {
          set({
            spark: { line: copy[state.lang].groupLine, chat: { kind: "trio", id: existing.id }, group: true },
            maison: false,
            dossierId: null,
          });
          return;
        }
        const trio: Trio = {
          id: uid("trio"),
          pulseId,
          museId,
          revealed: false,
          revealedName: "",
          messages: [sys(state.lang, "trio")],
          createdAt: Date.now(),
        };
        set({
          trios: [trio, ...state.trios],
          spark: { line: copy[state.lang].groupLine, chat: { kind: "trio", id: trio.id }, group: true },
          maison: false,
          dossierId: null,
        });
      },
      dismissSpark: () => {
        const spark = get().spark;
        if (!spark) return;
        set({ spark: null, screen: "chat", chat: spark.chat, maison: false, dossierId: null });
      },
      togglePair: (pulseId, museId) => {
        const state = get();
        if (state.perspective !== "lumen") return;
        const has = state.pairLikes.some((item) => item.pulseId === pulseId && item.museId === museId);
        if (has) {
          set({ pairLikes: state.pairLikes.filter((item) => item.pulseId !== pulseId || item.museId !== museId) });
          return;
        }
        set({ pairLikes: [{ pulseId, museId, at: Date.now() }, ...state.pairLikes].slice(0, 12) });
        get().like(pulseId);
        get().like(museId);
      },
      reset: () => set({ lang: get().lang, ...blank() }),
      keepProjection: (pulseId, museId, url) => {
        const existing = get().projections.find(
          (item) => item.pulseId === pulseId && item.museId === museId && item.url === url,
        );
        if (existing) return;
        const next: KeptProjection = { id: uid("prj"), pulseId, museId, url, at: Date.now() };
        set({ projections: [next, ...get().projections].slice(0, 12) });
      },
    }),
    {
      name: "lumen-house",
      storage: createJSONStorage(() =>
        typeof window === "undefined"
          ? { getItem: () => null, setItem: () => undefined, removeItem: () => undefined }
          : localStorage,
      ),
      skipHydration: true,
      merge: (persisted, current) => {
        const saved = (persisted ?? {}) as Partial<State>;
        const next = { ...current, ...saved };
        if (current.entered && saved.entered === false) {
          next.entered = true;
          next.perspective = current.perspective;
          next.screen = current.screen;
        }
        return next;
      },
      partialize: (state) => ({
        lang: state.lang,
        entered: state.entered,
        perspective: state.perspective,
        privateName: state.privateName,
        screen: state.screen,
        chat: state.chat,
        interests: state.interests,
        passes: state.passes,
        peerLikes: state.peerLikes,
        peerMessages: state.peerMessages,
        trios: state.trios,
        projections: state.projections,
        pairLikes: state.pairLikes,
        filter: state.filter,
        roomNotes: state.roomNotes,
      }),
    },
  ),
);

export function feedFor(state: Pick<State, "perspective" | "passes" | "interests" | "peerLikes">) {
  const me = actorId(state.perspective);
  return PROFILES.filter((profile) => {
    if (state.perspective === "pulse" && profile.role !== "muse") return false;
    if (state.perspective === "muse" && profile.role !== "pulse") return false;
    if (profile.id === me) return false;
    if (state.passes.some((item) => item.actor === me && item.profileId === profile.id)) return false;
    if (state.perspective === "lumen" && state.interests.some((item) => item.to === profile.id)) return false;
    if (state.perspective !== "lumen" && state.peerLikes.some((like) => like.from === me && like.to === profile.id)) {
      return false;
    }
    return true;
  });
}

export function heldYou(state: Pick<State, "perspective" | "peerLikes">, profileId: string) {
  const me = actorId(state.perspective);
  if (state.perspective === "lumen") return false;
  return state.peerLikes.some((like) => like.from === profileId && like.to === me);
}

export function signalCount(state: Pick<State, "perspective" | "interests" | "peerLikes">) {
  if (state.perspective === "lumen") return 0;
  const self = actorId(state.perspective);
  const incoming = state.interests.filter((item) => item.to === self && item.status === "pending").length;
  const peers = state.peerLikes.filter(
    (like) => like.to === self && !state.peerLikes.some((back) => back.from === self && back.to === like.from),
  ).length;
  return incoming + peers;
}

export function trioProposals(state: Pick<State, "interests" | "trios">) {
  const pulses = state.interests.filter((item) => item.status === "accepted" && profileById(item.to)?.role === "pulse");
  const muses = state.interests.filter((item) => item.status === "accepted" && profileById(item.to)?.role === "muse");
  const pairs: { pulseId: string; museId: string; opened: boolean }[] = [];
  for (const pulse of pulses) {
    for (const muse of muses) {
      pairs.push({
        pulseId: pulse.to,
        museId: muse.to,
        opened: state.trios.some((trio) => trio.pulseId === pulse.to && trio.museId === muse.to),
      });
    }
  }
  return pairs;
}

export function visibleTrios(state: Pick<State, "perspective" | "trios">) {
  if (state.perspective === "lumen") return state.trios;
  const self = actorId(state.perspective);
  return state.trios.filter((trio) => trio.pulseId === self || trio.museId === self);
}

export function myInterests(state: Pick<State, "perspective" | "interests">) {
  if (state.perspective === "lumen") return state.interests;
  const self = actorId(state.perspective);
  return state.interests.filter((item) => item.to === self);
}
