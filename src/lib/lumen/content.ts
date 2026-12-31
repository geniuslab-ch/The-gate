export type Lang = "en" | "fr";
export type Role = "lumen" | "pulse" | "muse";
export type Side = "pulse" | "muse";

export type L10n = { en: string; fr: string };

export type Profile = {
  id: string;
  role: Side;
  name: string;
  place: L10n;
  city: L10n;
  intent: L10n;
  statement: L10n;
  returns: boolean;
  image: string;
  video?: string;
  docTitle: L10n;
  docBody: { en: string[]; fr: string[] };
  docNotes: { en: string[]; fr: string[] };
};

export const SELF_ID: Record<Role, string | null> = {
  lumen: null,
  pulse: "pulse-salle",
  muse: "muse-ines",
};

export function tx(lang: Lang, value: L10n) {
  return value[lang];
}

type Dict = {
  tagline: string;
  pitch: string;
  enter: string;
  choose: string;
  enterLumen: string;
  enterPulse: string;
  enterMuse: string;
  thresholdNote: string;
  lumenHook: string;
  pulseHook: string;
  museHook: string;
  lumenBody: string;
  pulseBody: string;
  museBody: string;
  lumenWarn: string;
  cueLumen: string;
  cuePulse: string;
  cueMuse: string;
  discover: string;
  film: string;
  lists: string;
  places: string;
  creators: string;
  details: string;
  home: string;
  homeLine: string;
  still: string;
  roomsOpen: string;
  waiting: string;
  random: string;
  before: string;
  after: string;
  note: string;
  noteHint: string;
  connect: string;
  signals: string;
  salon: string;
  pass: string;
  hold: string;
  maison: string;
  language: string;
  enterAs: string;
  privateName: string;
  privateHint: string;
  rulesTitle: string;
  rules: string[];
  regardHint: string;
  reset: string;
  back: string;
  interestedTitle: string;
  interestedBody: string;
  decline: string;
  open: string;
  noSignals: string;
  outgoingHint: string;
  pending: string;
  accepted: string;
  declined: string;
  enterRoom: string;
  salonTitle: string;
  salonEmpty: string;
  trioOffer: string;
  trioOpen: string;
  peerHeld: string;
  holdBack: string;
  stillHidden: string;
  reveal: string;
  revealWarn: string;
  confirmReveal: string;
  keepHidden: string;
  namePlaceholder: string;
  send: string;
  write: string;
  dossier: string;
  close: string;
  emptyFeed: string;
  noticeSent: string;
  noticeCard: string;
  systemOpened: string;
  systemMutual: string;
  systemTrio: string;
  systemNamed: string;
  you: string;
  anonymousLine: string;
  threeRoom: string;
  read: string;
  hide: string;
  heldYou: string;
  unnamed: string;
  withWord: string;
  proposalHint: string;
  saved: string;
  direct: string;
  fromLumen: string;
  reply: string;
  wheel: string;
  project: string;
  projectPrivate: string;
  projecting: string;
  study: string;
  restaged: string;
  keep: string;
  kept: string;
  holdBoth: string;
  heldBoth: string;
  projectHint: string;
  fusion: string;
  likePair: string;
  likedPair: string;
  unlikePair: string;
  pairHint: string;
  becomeLumen: string;
  becomePulse: string;
  museFixed: string;
  switchHint: string;
  matchKicker: string;
  matchDone: string;
  createGroup: string;
  groupLine: string;
  groupReady: string;
};

export const copy: Record<Lang, Dict> = {
  en: {
    tagline: "Capital, the room, and the concept. Quietly.",
    pitch: "Three people who never meet. Until a room is worth making.",
    enter: "Enter",
    choose: "Choose who you are",
    enterLumen: "Enter unseen",
    enterPulse: "Offer the room",
    enterMuse: "Offer the concept",
    thresholdNote: "No crowd. No score. A narrow house.",
    lumenHook: "Stay unseen. Still decide.",
    pulseHook: "Your room is already real.",
    museHook: "Say the concept once.",
    lumenBody:
      "Capital with no face. Hold a room, a concept, or both. They receive one sentence only: a Lumen is interested.",
    pulseBody:
      "Show the bar as it is. A concept can come to it, and so can the money, with no deck in between.",
    museBody:
      "On film, in your words. The right room can carry it. You will know who answered. Not who is only watching.",
    lumenWarn:
      "Pulse and Muse can never look you up. If you hold someone, they receive only this: “A Lumen is interested.” Nothing else.",
    cueLumen: "Hold what you would back. Nothing about you is sent.",
    cuePulse: "Hold the concept that belongs in your room.",
    cueMuse: "Hold the room that could carry this.",
    discover: "Discover",
    film: "Film",
    lists: "Lists",
    places: "Places",
    creators: "Creators",
    details: "Details",
    home: "Home",
    homeLine: "The house, before the night.",
    still: "Still unseen",
    roomsOpen: "Open rooms",
    waiting: "Waiting",
    random: "Random",
    before: "Before",
    after: "After",
    note: "Note",
    noteHint: "Dates, budget, what must not change.",
    connect: "Connect the three",
    signals: "Signals",
    salon: "Salon",
    pass: "Pass",
    hold: "Hold",
    maison: "House",
    language: "Language",
    enterAs: "Enter as",
    privateName: "Name held in reserve",
    privateHint: "Stored here only. It leaves this house solely if you reveal it.",
    rulesTitle: "How the house sees",
    rules: [
      "Lumen has no card. Pulse and Muse never see a name, a face, or a profile.",
      "Pulse and Muse are visible to each other, and to Lumen.",
      "Lumen and Pulse may hold Muse. Lumen and Muse may hold Pulse.",
      "A Lumen’s interest arrives unnamed. The room opens only if the other person returns it.",
      "Only Lumen can reveal. No one can ask, and no one can force it.",
      "When Lumen has an agreement with both a room and a concept, a three-way room can open. Lumen stays unnamed inside it unless they choose otherwise.",
      "The wheel belongs to Lumen alone. A projection is private. It is not sent, and it is not a match.",
      "Pulse may become Lumen, and Lumen may become the room. A Muse cannot change regard.",
    ],
    regardHint:
      "Each regard is a way into the same house. What you hold as Lumen reaches the other person unnamed.",
    reset: "Clear this sitting",
    back: "Back",
    interestedTitle: "A Lumen is interested.",
    interestedBody: "No name, no face, no profile is attached.",
    decline: "Decline",
    open: "Open the room",
    noSignals: "Nothing has arrived. When it does, a Lumen is still unnamed.",
    outgoingHint: "What you sent. They received no identity with it.",
    pending: "Waiting. Nothing about you was shown.",
    accepted: "The conversation is open.",
    declined: "They did not return it.",
    enterRoom: "Enter",
    salonTitle: "Open rooms",
    salonEmpty: "No room is open.",
    trioOffer: "A room for three",
    trioOpen: "Open the room",
    peerHeld: "Held your card",
    holdBack: "Hold in return",
    stillHidden: "Lumen remains unnamed.",
    reveal: "Reveal my identity",
    revealWarn:
      "This names you in this room only. The other party cannot ask for it, and cannot undo your choice.",
    confirmReveal: "Reveal",
    keepHidden: "Remain unnamed",
    namePlaceholder: "The name you would use",
    send: "Send",
    write: "Write",
    dossier: "Dossier",
    close: "Close",
    emptyFeed: "Nothing further for now. The selection stays narrow.",
    noticeSent: "Interest sent. Unnamed.",
    noticeCard: "Card held.",
    systemOpened: "The conversation is open. Lumen stays unnamed.",
    systemMutual: "A mutual regard. Both of you are named.",
    systemTrio:
      "This room joins a venue, a concept, and a Lumen. Lumen is not named.",
    systemNamed: "Lumen has chosen to be known as",
    you: "You",
    anonymousLine: "You are not named in this room.",
    threeRoom: "Three",
    read: "Read",
    hide: "Hide",
    heldYou: "Held your card",
    unnamed: "Unnamed",
    withWord: "with",
    proposalHint: "You remain unnamed unless you choose to reveal.",
    saved: "Name kept here.",
    direct: "Direct",
    fromLumen: "Lumen",
    reply: "I don’t know who you are. We can begin without that.",
    wheel: "Wheel",
    project: "Project",
    projectPrivate: "Private. Pulse and Muse are not told.",
    projecting: "Projecting onto the room. This stays with you.",
    study: "The room, under this light.",
    restaged: "The room, restaged.",
    keep: "Keep",
    kept: "Kept",
    holdBoth: "Hold both",
    heldBoth: "Both held. Nothing about you was shown.",
    projectHint: "Turn each side. Align a room with a concept.",
    fusion: "Fusion",
    likePair: "Like this pair",
    likedPair: "Liked",
    unlikePair: "Remove",
    pairHint: "Like an idea to a room. The fusion stays with you.",
    becomeLumen: "Become Lumen",
    becomePulse: "Become the room",
    museFixed: "A creative stays a creative.",
    switchHint: "The room and the capital may change regard. The concept cannot.",
    matchKicker: "Matching",
    matchDone: "Accomplished.",
    createGroup: "Create the group",
    groupLine: "The three share one room. Lumen is not named.",
    groupReady: "Both have answered. The group can open.",
  },
  fr: {
    tagline: "Le capital, la salle, et le concept. Sans bruit.",
    pitch: "Trois personnes qui ne se croisent pas. Jusqu’à ce qu’une salle vaille d’être faite.",
    enter: "Entrer",
    choose: "Choisissez qui vous êtes",
    enterLumen: "Entrer sans être vu",
    enterPulse: "Proposer la salle",
    enterMuse: "Proposer le concept",
    thresholdNote: "Pas de foule. Pas de score. Une maison étroite.",
    lumenHook: "Rester invisible. Décider quand même.",
    pulseHook: "Votre salle existe déjà.",
    museHook: "Dites le concept une fois.",
    lumenBody:
      "Du capital sans visage. Retenez une salle, un concept, ou les deux. Ils ne reçoivent qu’une phrase : un Lumen est intéressé.",
    pulseBody:
      "Montrez le bar tel qu’il est. Un concept peut venir. L’argent aussi, sans dossier entre les deux.",
    museBody:
      "En film, avec vos mots. La bonne salle peut le porter. Vous saurez qui a répondu. Pas qui se contente de regarder.",
    lumenWarn:
      "Pulse et Muse ne peuvent pas vous chercher. Si vous retenez quelqu’un, il ne reçoit que ceci : « Un Lumen est intéressé. » Rien d’autre.",
    cueLumen: "Retenez ce que vous soutiendriez. Rien de vous n’est envoyé.",
    cuePulse: "Retenez le concept qui appartient à votre salle.",
    cueMuse: "Retenez la salle qui pourrait porter ceci.",
    discover: "Découvrir",
    film: "Film",
    lists: "Listes",
    places: "Lieux",
    creators: "Créateurs",
    details: "Détails",
    home: "Accueil",
    homeLine: "La maison, avant la nuit.",
    still: "Encore à voir",
    roomsOpen: "Salles ouvertes",
    waiting: "En attente",
    random: "Aléatoire",
    before: "Avant",
    after: "Après",
    note: "Note",
    noteHint: "Dates, budget, ce qui ne doit pas changer.",
    connect: "Relier les trois",
    signals: "Signaux",
    salon: "Salon",
    pass: "Passer",
    hold: "Retenir",
    maison: "Maison",
    language: "Langue",
    enterAs: "Entrer comme",
    privateName: "Nom tenu en réserve",
    privateHint: "Gardé ici. Il ne sort que si vous le révélez.",
    rulesTitle: "Ce que la maison laisse voir",
    rules: [
      "Lumen n’a pas de carte. Pulse et Muse ne voient ni nom, ni visage, ni fiche.",
      "Pulse et Muse sont visibles l’un pour l’autre, et pour Lumen.",
      "Lumen et Pulse peuvent retenir Muse. Lumen et Muse peuvent retenir Pulse.",
      "L’intérêt d’un Lumen arrive sans nom. La salle ne s’ouvre que si l’autre y répond.",
      "Seul Lumen peut se révéler. Personne ne peut le demander, ni le forcer.",
      "Quand Lumen a un accord avec une salle et avec un concept, une conversation à trois peut s’ouvrir. Lumen y reste anonyme, sauf s’il en décide autrement.",
      "La roue n’appartient qu’à Lumen. Une projection reste privée. Elle n’est pas envoyée, et ce n’est pas un accord.",
      "Pulse peut devenir Lumen, et Lumen peut devenir la salle. Un Muse ne change pas de regard.",
    ],
    regardHint:
      "Chaque regard est une entrée dans la même maison. Ce que vous retenez comme Lumen parvient à l’autre sans nom.",
    reset: "Effacer cette séance",
    back: "Retour",
    interestedTitle: "Un Lumen est intéressé.",
    interestedBody: "Aucun nom, aucun visage, aucune fiche.",
    decline: "Décliner",
    open: "Ouvrir la salle",
    noSignals: "Rien n’est arrivé. Quand cela arrive, un Lumen reste sans nom.",
    outgoingHint: "Ce que vous avez transmis. Aucune identité n’est partie avec.",
    pending: "En attente. Rien de vous n’a été montré.",
    accepted: "La conversation est ouverte.",
    declined: "Pas de retour.",
    enterRoom: "Entrer",
    salonTitle: "Salles ouvertes",
    salonEmpty: "Aucune salle ouverte.",
    trioOffer: "Une salle à trois",
    trioOpen: "Ouvrir la salle",
    peerHeld: "A retenu votre carte",
    holdBack: "Retenir en retour",
    stillHidden: "Lumen reste anonyme.",
    reveal: "Révéler mon identité",
    revealWarn:
      "Cela vous nomme dans cette salle seulement. L’autre partie ne peut pas le demander, ni revenir sur votre choix.",
    confirmReveal: "Révéler",
    keepHidden: "Rester anonyme",
    namePlaceholder: "Le nom que vous utiliseriez",
    send: "Envoyer",
    write: "Écrire",
    dossier: "Dossier",
    close: "Fermer",
    emptyFeed: "Rien d’autre pour l’instant. La sélection reste étroite.",
    noticeSent: "Intérêt transmis. Sans nom.",
    noticeCard: "Carte retenue.",
    systemOpened: "La conversation est ouverte. Lumen reste anonyme.",
    systemMutual: "Un regard mutuel. Vous êtes nommés tous les deux.",
    systemTrio:
      "Cette salle réunit un lieu, un concept, et un Lumen. Lumen n’est pas nommé.",
    systemNamed: "Lumen a choisi de se nommer :",
    you: "Vous",
    anonymousLine: "Vous n’êtes pas nommé dans cette salle.",
    threeRoom: "Trois",
    read: "Lire",
    hide: "Masquer",
    heldYou: "A retenu votre carte",
    unnamed: "Anonyme",
    withWord: "avec",
    proposalHint: "Vous restez anonyme, sauf si vous choisissez de vous révéler.",
    saved: "Nom gardé ici.",
    direct: "Direct",
    fromLumen: "Lumen",
    reply: "Je ne sais pas qui vous êtes. Nous pouvons commencer sans cela.",
    wheel: "Roue",
    project: "Projeter",
    projectPrivate: "Privé. Pulse et Muse ne sont pas prévenus.",
    projecting: "Projection sur la salle. Cela reste avec vous.",
    study: "La salle, sous cette lumière.",
    restaged: "La salle, reprise.",
    keep: "Garder",
    kept: "Gardée",
    holdBoth: "Retenir les deux",
    heldBoth: "Les deux sont retenus. Rien de vous n’a été montré.",
    projectHint: "Tournez chaque côté. Alignez une salle et un concept.",
    fusion: "Fusion",
    likePair: "Aimer cette paire",
    likedPair: "Aimée",
    unlikePair: "Retirer",
    pairHint: "Aimez une idée à une salle. La fusion reste avec vous.",
    becomeLumen: "Devenir Lumen",
    becomePulse: "Devenir la salle",
    museFixed: "Un créatif reste créatif.",
    switchHint: "La salle et le capital peuvent changer de regard. Le concept, non.",
    matchKicker: "Matching",
    matchDone: "Accompli.",
    createGroup: "Créer le groupe",
    groupLine: "Les trois partagent une salle. Lumen n’est pas nommé.",
    groupReady: "Les deux ont répondu. Le groupe peut s’ouvrir.",
  },
};

export const PROFILES: Profile[] = [
  {
    id: "muse-lea",
    role: "muse",
    name: "Léa",
    place: { en: "The Courtyard", fr: "La Cour" },
    city: { en: "Brussels", fr: "Bruxelles" },
    intent: { en: "A courtyard, open only after ten.", fr: "Une cour, ouverte seulement après vingt-deux heures." },
    statement: {
      en: "I don’t want a nightclub with a garden attached. I want the garden to be the room: forty seats, no stage, voices low enough that the city stays outside.",
      fr: "Je ne veux pas d’un club avec un jardin autour. Je veux que le jardin soit la salle : quarante places, pas de scène, des voix assez basses pour que la ville reste dehors.",
    },
    returns: true,
    image: "/lumen/muse-lea.jpg",
    docTitle: { en: "The Courtyard", fr: "La Cour" },
    docBody: {
      en: [
        "A private courtyard in Ixelles, entered through a day café that closes at nine. Service begins at ten and ends when the last table leaves, never with a announced closing act.",
        "The concept is hospitality without a performance: one wine list, a cold kitchen, candlelight, and a capacity that refuses a queue.",
      ],
      fr: [
        "Une cour privée à Ixelles, entrée par un café de jour qui ferme à vingt et une heures. Le service commence à vingt-deux heures et s’arrête avec la dernière table, jamais avec une fin annoncée.",
        "Le concept est une hospitalité sans spectacle : une carte de vins, une cuisine froide, des bougies, et une jauge qui refuse la file.",
      ],
    },
    docNotes: {
      en: ["40 seats", "Cold kitchen only", "No DJ, no stage", "Neighbour agreement required after midnight"],
      fr: ["40 places", "Cuisine froide seulement", "Pas de DJ, pas de scène", "Accord du voisinage après minuit"],
    },
  },
  {
    id: "pulse-rio",
    role: "pulse",
    name: "Atelier do Rio",
    place: { en: "Atelier do Rio", fr: "Atelier do Rio" },
    city: { en: "Lisbon", fr: "Lisbonne" },
    intent: {
      en: "Free for a new project, or to let this room change.",
      fr: "Libre pour un projet nouveau, ou pour laisser cette salle changer.",
    },
    statement: {
      en: "Forty seats in Bairro Alto. The sound system is the real asset. I will stay as operator, or hand the room to someone whose concept is stricter than mine.",
      fr: "Quarante places au Bairro Alto. Le système d’écoute est le vrai actif. Je reste exploitant, ou je cède la salle à un concept plus strict que le mien.",
    },
    returns: true,
    image: "/lumen/pulse-rio.jpg",
    docTitle: { en: "Atelier do Rio", fr: "Atelier do Rio" },
    docBody: {
      en: [
        "A listening bar with a lease through 2031. The room is already sound-treated. Evening trade is steady and local; the tourist hour is the problem, not the lack of guests.",
        "Open either to a new concept in this address, or to leaving with the team for a different city if the idea is strong enough.",
      ],
      fr: [
        "Un bar d’écoute, bail jusqu’en 2031. La salle est déjà traitée pour le son. La clientèle du soir est stable et locale ; l’heure touristique est le problème, pas le manque de monde.",
        "Ouvert à un nouveau concept à cette adresse, ou à partir avec l’équipe vers une autre ville si l’idée est assez nette.",
      ],
    },
    docNotes: {
      en: ["40 seats", "Lease to 2031", "Sound-treated room", "Operator will stay or relocate"],
      fr: ["40 places", "Bail jusqu’en 2031", "Salle traitée", "L’exploitant reste ou se déplace"],
    },
  },
  {
    id: "muse-ada",
    role: "muse",
    name: "Ada",
    place: { en: "Source", fr: "Source" },
    city: { en: "Geneva", fr: "Genève" },
    intent: {
      en: "A mineral room. Very few seats. No membership.",
      fr: "Une salle minérale. Très peu de sièges. Sans adhésion.",
    },
    statement: {
      en: "Scarcity should come from the room itself, not from a velvet rope. Twelve seats, water, stone, and a list short enough to remember.",
      fr: "La rareté doit venir de la salle, pas d’un cordon. Douze sièges, l’eau, la pierre, et une carte assez courte pour être retenue.",
    },
    returns: false,
    image: "/lumen/muse-ada.jpg",
    docTitle: { en: "Source", fr: "Source" },
    docBody: {
      en: [
        "A small mineral bar: still and sparkling waters, two fortified wines, a saline snack, nothing designed to be photographed.",
        "The room needs stone, a basin, and quiet. It does not need a membership, a door list, or a story about exclusivity.",
      ],
      fr: [
        "Un petit bar minéral : eaux plates et gazeuses, deux vins mutés, une collation salée, rien qui soit conçu pour être photographié.",
        "La salle demande de la pierre, un bassin, et du silence. Elle n’a pas besoin d’une adhésion, d’une liste à la porte, ni d’un récit sur l’exclusivité.",
      ],
    },
    docNotes: {
      en: ["12 seats", "No membership", "Liquor licence still to secure", "Best as a room within a larger house"],
      fr: ["12 places", "Sans adhésion", "Licence encore à obtenir", "Mieux comme salle dans une maison plus grande"],
    },
  },
  {
    id: "pulse-nora",
    role: "pulse",
    name: "Nora",
    place: { en: "Nora", fr: "Nora" },
    city: { en: "Milan", fr: "Milan" },
    intent: { en: "The room stays. The concept may change.", fr: "La salle reste. Le concept peut changer." },
    statement: {
      en: "We are an aperitivo that wants to become a late room. The marble can stay. The spritz hour does not have to.",
      fr: "Nous sommes un aperitivo qui veut devenir une salle tardive. Le marbre peut rester. L’heure du spritz, non.",
    },
    returns: false,
    image: "/lumen/pulse-nora.jpg",
    docTitle: { en: "Nora", fr: "Nora" },
    docBody: {
      en: [
        "Sixty-four square metres near Navigli, thirty-six seats, a full licence, and a team of four. Lunch is closed. The early evening trade pays the rent and exhausts the room.",
        "Looking for a concept that can keep the address and let the service start later, with a point of view sharper than the current menu.",
      ],
      fr: [
        "Soixante-quatre mètres près des Navigli, trente-six places, licence complète, équipe de quatre. Le déjeuner est fermé. Le début de soirée paie le loyer et épuise la salle.",
        "Nous cherchons un concept qui garde l’adresse et laisse le service commencer plus tard, avec un point de vue plus net que la carte actuelle.",
      ],
    },
    docNotes: {
      en: ["36 seats", "Full licence", "Team of four", "Address is not leaving"],
      fr: ["36 places", "Licence complète", "Équipe de quatre", "L’adresse ne part pas"],
    },
  },
  {
    id: "muse-marco",
    role: "muse",
    name: "Marco",
    place: { en: "Bread & Groove", fr: "Pain & Sillon" },
    city: { en: "Marseille", fr: "Marseille" },
    intent: {
      en: "A listening room above a bakery. Dawn, and after midnight.",
      fr: "Une salle d’écoute au-dessus d’une boulangerie. À l’aube, et après minuit.",
    },
    statement: {
      en: "The oven is already there. I want the floor above it to work twice: bread at six, records after midnight, and nothing in between that pretends to be a restaurant.",
      fr: "Le four est déjà là. Je veux que l’étage travaille deux fois : le pain à six heures, les disques après minuit, et rien entre les deux qui prétende être un restaurant.",
    },
    returns: false,
    image: "/lumen/muse-marco.jpg",
    docTitle: { en: "Bread & Groove", fr: "Pain & Sillon" },
    docBody: {
      en: [
        "An existing bakery in Le Panier with a vacant floor above. The idea is two services that never overlap, sharing a stair and a smell of flour.",
        "Needs an operator who can hold a morning trade and a late licence without turning either into a theme.",
      ],
      fr: [
        "Une boulangerie du Panier, avec un étage vacant. L’idée est deux services qui ne se croisent pas, partageant un escalier et une odeur de farine.",
        "Il faut un exploitant capable de tenir le matin et une licence tardive, sans transformer l’un ou l’autre en thème.",
      ],
    },
    docNotes: {
      en: ["Floor above is empty", "Morning bake stays", "Late licence not yet filed", "No full dinner service"],
      fr: ["L’étage est vide", "La fournée du matin reste", "Licence tardive non déposée", "Pas de dîner complet"],
    },
  },
  {
    id: "pulse-lyon",
    role: "pulse",
    name: "La Mezzanine",
    place: { en: "La Mezzanine", fr: "La Mezzanine" },
    city: { en: "Lyon", fr: "Lyon" },
    intent: { en: "Available for a new project.", fr: "Disponible pour un projet nouveau." },
    statement: {
      en: "I ran a sixty-cover wine bar in Croix-Rousse. The lease ended cleanly. I am free this season, and I will not decorate someone else’s theme.",
      fr: "J’ai tenu un bar à vins de soixante couverts à la Croix-Rousse. Le bail s’est terminé proprement. Je suis libre cette saison, et je ne décorerai pas le thème d’un autre.",
    },
    returns: false,
    image: "/lumen/pulse-lyon.jpg",
    docTitle: { en: "La Mezzanine", fr: "La Mezzanine" },
    docBody: {
      en: [
        "Operator without a current address. Last room: sixty covers, natural wine, five years, closed without debt.",
        "Available to build with a Muse and a Lumen, in Lyon or in a city that can support a serious late room.",
      ],
      fr: [
        "Exploitant sans adresse en ce moment. Dernière salle : soixante couverts, vin nature, cinq ans, fermeture sans dette.",
        "Disponible pour construire avec un Muse et un Lumen, à Lyon ou dans une ville capable de porter une salle tardive sérieuse.",
      ],
    },
    docNotes: {
      en: ["No current lease", "Team of two can travel", "Will not run a franchise concept", "Prefers a room under 70 seats"],
      fr: ["Pas de bail en cours", "Une équipe de deux peut se déplacer", "Pas de franchise", "Préfère une salle sous 70 places"],
    },
  },
  {
    id: "pulse-salle",
    role: "pulse",
    name: "Salle Basse",
    place: { en: "Salle Basse", fr: "Salle Basse" },
    city: { en: "Paris", fr: "Paris" },
    intent: { en: "Open to transforming the existing room.", fr: "Ouvert à transformer la salle actuelle." },
    statement: {
      en: "Twenty-eight seats, a zinc counter, seven years left on the lease. I am not looking for a theme. I am looking for a gesture the room can carry without dressing up.",
      fr: "Vingt-huit places, un comptoir de zinc, sept ans de bail. Je ne cherche pas un thème. Je cherche un geste que la salle peut porter sans se déguiser.",
    },
    returns: false,
    image: "/lumen/pulse-salle.jpg",
    docTitle: { en: "Salle Basse", fr: "Salle Basse" },
    docBody: {
      en: [
        "A side street off rue Montorgueil. The room is small, the licence is in place, and the kitchen is a hatch — no extraction for frying.",
        "The operator will stay. The concept can change if it respects the counter and the scale.",
      ],
      fr: [
        "Une rue derrière Montorgueil. La salle est petite, la licence est en place, et la cuisine est un passe-plat — pas d’extraction pour la friture.",
        "L’exploitant reste. Le concept peut changer s’il respecte le comptoir et l’échelle.",
      ],
    },
    docNotes: {
      en: ["28 seats", "7 years on the lease", "Licence IV in place", "Hatch kitchen, no fryer extraction"],
      fr: ["28 places", "7 ans de bail", "Licence IV en place", "Passe-plat, pas d’extraction friteuse"],
    },
  },
  {
    id: "muse-ines",
    role: "muse",
    name: "Inès",
    place: { en: "Salt & Smoke", fr: "Sel & fumée" },
    city: { en: "Paris", fr: "Paris" },
    intent: {
      en: "A bar of salt and smoke. No cocktail theatre.",
      fr: "Un bar de sel et de fumée. Pas de théâtre de cocktails.",
    },
    statement: {
      en: "Fire is the only performance. A short list, a real hearth, and a service quiet enough that people come for the room rather than for a recipe.",
      fr: "Le feu est le seul spectacle. Une carte courte, un vrai foyer, et un service assez calme pour que l’on vienne pour la salle, pas pour une recette.",
    },
    returns: false,
    image: "/lumen/muse-ines.jpg",
    docTitle: { en: "Salt & Smoke", fr: "Sel & fumée" },
    docBody: {
      en: [
        "A forty-five seat bar organised around a hearth. The list is eight drinks and a few things from the fire. Nothing is flamed at the table.",
        "Needs a room that can hold real fire, an operator who will not add a DJ, and a backer willing to stay unnamed until the room is true.",
      ],
      fr: [
        "Un bar de quarante-cinq places organisé autour d’un foyer. La carte tient en huit boissons et quelques choses du feu. Rien n’est flambé à la table.",
        "Il faut une salle qui puisse porter un vrai feu, un exploitant qui n’ajoutera pas de DJ, et un capital prêt à rester anonyme tant que la salle n’est pas juste.",
      ],
    },
    docNotes: {
      en: ["45 seats ideal", "Open fire: permit required", "No DJ", "No tableside theatre"],
      fr: ["45 places, idéal", "Feu ouvert : autorisation requise", "Pas de DJ", "Pas de théâtre à la table"],
    },
  },
];

export function profileById(id: string) {
  return PROFILES.find((profile) => profile.id === id) ?? null;
}

export function actorId(role: Role) {
  if (role === "lumen") return "viewer-lumen";
  return SELF_ID[role] ?? "viewer-lumen";
}
