import { PROFILES, type Lang, type Profile } from "@/lib/lumen/content";

export type Venue = "cocktail" | "cafe" | "club" | "restaurant";
export type Ambiance = "quiet" | "listening" | "night" | "dawn" | "ember";
export type Budget = "modest" | "mid" | "high";
export type Standing = "open" | "transform" | "new";

export type FeedFilter = {
  side: "all" | "pulse" | "muse";
  venue: "all" | Venue;
  city: "all" | string;
  ambiance: "all" | Ambiance;
  budget: "all" | Budget;
  seats: 0 | 20 | 40 | 80;
  standing: "all" | Standing;
  sort: "relevance" | "city" | "seats";
};

type Facts = {
  venue: Venue;
  ambiance: Ambiance;
  budget: Budget;
  seats: number;
  standing: Standing;
  cityKey: string;
};

const FACTS: Record<string, Facts> = {
  "muse-lea": { venue: "cafe", ambiance: "quiet", budget: "mid", seats: 40, standing: "new", cityKey: "brussels" },
  "pulse-rio": { venue: "cocktail", ambiance: "listening", budget: "mid", seats: 40, standing: "open", cityKey: "lisbon" },
  "muse-ada": { venue: "cocktail", ambiance: "quiet", budget: "high", seats: 12, standing: "new", cityKey: "geneva" },
  "pulse-nora": { venue: "cocktail", ambiance: "night", budget: "mid", seats: 36, standing: "transform", cityKey: "milan" },
  "muse-marco": { venue: "cafe", ambiance: "dawn", budget: "modest", seats: 24, standing: "new", cityKey: "marseille" },
  "pulse-lyon": { venue: "cocktail", ambiance: "quiet", budget: "mid", seats: 60, standing: "open", cityKey: "lyon" },
  "pulse-salle": { venue: "cocktail", ambiance: "quiet", budget: "modest", seats: 28, standing: "transform", cityKey: "paris" },
  "muse-ines": { venue: "cocktail", ambiance: "ember", budget: "mid", seats: 32, standing: "new", cityKey: "paris" },
};

export function factsOf(id: string) {
  return FACTS[id] ?? null;
}

export const EMPTY_FILTER: FeedFilter = {
  side: "all",
  venue: "all",
  city: "all",
  ambiance: "all",
  budget: "all",
  seats: 0,
  standing: "all",
  sort: "relevance",
};

type Copy = {
  title: string;
  profile: string;
  all: string;
  places: string;
  themes: string;
  venue: string;
  cocktail: string;
  cafe: string;
  club: string;
  restaurant: string;
  location: string;
  everyPlace: string;
  style: string;
  quiet: string;
  listening: string;
  night: string;
  dawn: string;
  ember: string;
  budget: string;
  modest: string;
  mid: string;
  high: string;
  capacity: string;
  anySize: string;
  status: string;
  open: string;
  transform: string;
  fresh: string;
  sort: string;
  relevance: string;
  byCity: string;
  bySeats: string;
  apply: string;
  reset: string;
  close: string;
  active: string;
  activePlural: string;
  none: string;
};

export const FILTER_COPY: Record<Lang, Copy> = {
  en: {
    title: "Filter",
    profile: "Profile",
    all: "All",
    places: "Places (operators)",
    themes: "Themes (decorators)",
    venue: "Kind of room",
    cocktail: "Cocktail bar",
    cafe: "Café",
    club: "Nightclub",
    restaurant: "Restaurant",
    location: "Location",
    everyPlace: "All",
    style: "Style / atmosphere",
    quiet: "Quiet",
    listening: "Listening",
    night: "Night",
    dawn: "Dawn",
    ember: "Ember",
    budget: "Budget",
    modest: "Modest",
    mid: "Measured",
    high: "Ample",
    capacity: "Minimum capacity (places)",
    anySize: "Any",
    status: "Status",
    open: "Available",
    transform: "To transform",
    fresh: "New concept",
    sort: "Sort",
    relevance: "Relevance",
    byCity: "City",
    bySeats: "Capacity",
    apply: "Apply",
    reset: "Reset",
    close: "Close",
    active: "filter on",
    activePlural: "filters on",
    none: "Nothing under this filter.",
  },
  fr: {
    title: "Filtrer",
    profile: "Type de profil",
    all: "Tous",
    places: "Lieux (gérants)",
    themes: "Thèmes (décorateurs)",
    venue: "Genre de lieu",
    cocktail: "Bar à cocktails",
    cafe: "Café",
    club: "Discothèque",
    restaurant: "Restaurant",
    location: "Localisation",
    everyPlace: "Toutes",
    style: "Style / ambiance",
    quiet: "Calme",
    listening: "Écoute",
    night: "Nuit",
    dawn: "Aube",
    ember: "Braise",
    budget: "Budget",
    modest: "Retenu",
    mid: "Juste",
    high: "Large",
    capacity: "Capacité min. (lieux)",
    anySize: "Toutes",
    status: "Statut",
    open: "Disponible",
    transform: "À transformer",
    fresh: "Concept neuf",
    sort: "Tri",
    relevance: "Pertinence",
    byCity: "Ville",
    bySeats: "Capacité",
    apply: "Appliquer",
    reset: "Réinitialiser",
    close: "Fermer",
    active: "filtre actif",
    activePlural: "filtres actifs",
    none: "Rien sous ce filtre.",
  },
};

export function activeFilters(filter: FeedFilter) {
  let count = 0;
  if (filter.side !== "all") count += 1;
  if (filter.venue !== "all") count += 1;
  if (filter.city !== "all") count += 1;
  if (filter.ambiance !== "all") count += 1;
  if (filter.budget !== "all") count += 1;
  if (filter.seats) count += 1;
  if (filter.standing !== "all") count += 1;
  return count;
}

export function cityChoices() {
  const seen = new Map<string, Profile>();
  for (const profile of PROFILES) {
    const key = FACTS[profile.id]?.cityKey;
    if (key && !seen.has(key)) seen.set(key, profile);
  }
  return [...seen.entries()];
}

export function narrow(list: Profile[], filter: FeedFilter) {
  const next = list.filter((profile) => {
    const facts = FACTS[profile.id];
    if (!facts) return true;
    if (filter.side === "pulse" && profile.role !== "pulse") return false;
    if (filter.side === "muse" && profile.role !== "muse") return false;
    if (filter.venue !== "all" && facts.venue !== filter.venue) return false;
    if (filter.city !== "all" && facts.cityKey !== filter.city) return false;
    if (filter.ambiance !== "all" && facts.ambiance !== filter.ambiance) return false;
    if (filter.budget !== "all" && facts.budget !== filter.budget) return false;
    if (filter.seats && facts.seats < filter.seats) return false;
    if (filter.standing !== "all" && facts.standing !== filter.standing) return false;
    return true;
  });
  if (filter.sort === "city") return [...next].sort((a, b) => a.city.en.localeCompare(b.city.en));
  if (filter.sort === "seats") {
    return [...next].sort((a, b) => (FACTS[b.id]?.seats ?? 0) - (FACTS[a.id]?.seats ?? 0));
  }
  return next;
}

