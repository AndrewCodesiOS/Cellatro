export type SuitId =
  | "VOICE"
  | "HSI"
  | "BTS"
  | "P360"
  | "PREM"
  | "SURVEY"
  | "VISA"
  | "ACC";

export type EditionKey =
  | "foil"
  | "super"
  | "rainbow"
  | "gold"
  | "holo"
  | "prism"
  | "cosmic";

export type EnhancementKey = "bonus" | "mult" | "wild" | "glass" | "gold";

export type HandType =
  | "high"
  | "pair"
  | "twopair"
  | "trips"
  | "straight"
  | "flush"
  | "flushthree"
  | "flushfour"
  | "splitflush"
  | "full"
  | "four"
  | "strflush"
  | "five"
  | "flushfive";

export type Rarity =
  | "common"
  | "uncommon"
  | "rare"
  | "epic"
  | "mythic"
  | "legendary";

export interface PlayingCard {
  rank: number;
  suit: SuitId;
  edition: EditionKey | null;
  enh: EnhancementKey | null;
  alt: number;
  id: string;
  sel?: boolean;
}

export interface JokerInstance {
  id: string;
  edition: EditionKey | null;
  price: number;
}

export interface ShopItem {
  kind: "joker";
  id: string;
  edition: EditionKey | null;
  price: number;
  sold: boolean;
}

export interface BossDebuff {
  suit: SuitId;
  label: string;
}

export interface BossDef {
  id: string;
  name: string;
  initials: string;
  color: string;
  crown: boolean;
  title: string;
  move: string;
  desc: string;
  handsDelta: number;
  discDelta: number;
  extra: string;
  variety?: boolean;
}

export interface ScoreContext {
  chips: number;
  mult: number;
  xmult: number;
  notes: string[];
  earn: number;
  scoring: PlayingCard[];
  handType: HandType;
  discardsLeft: number;
  handsLeft: number;
  money: number;
  handsPlayed: number;
  blindHand: number;
  selected: PlayingCard[];
  cardsLeft: number;
  discardsUsed: number;
  bossSuit: SuitId | null;
  angryBoss: boolean;
  apAudit: boolean;
}

export interface JokerDef {
  id: string;
  name: string;
  role: string;
  tier: string;
  rar: Rarity;
  price: number;
  color: string;
  method?: boolean;
  text: string;
  fx: (c: ScoreContext) => void;
}

export interface GameState {
  ante: number;
  blindIdx: number;
  money: number;
  deck: PlayingCard[];
  hand: PlayingCard[];
  discardPile: PlayingCard[];
  roundScore: number;
  handsLeft: number;
  discardsLeft: number;
  handsPlayed: number;
  blindHands: number;
  jokers: JokerInstance[];
  levels: Record<HandType, number>;
  best: number;
  sound: boolean;
  bonusHands: number;
  bonusDiscards: number;
  vouchers: Record<string, boolean>;
  shopItems: ShopItem[];
  packCut: boolean;
  packPaid: boolean;
  packRevealed: number;
  starterPack: boolean;
  phase: "play" | "shop";
  boss: BossDebuff | null;
  bossPerson: BossDef | null;
  seenVarietyBosses: string[];
  over: boolean;
  won: boolean;
  dealing: boolean;
}

export const ASSET_URLS = {
  scenesA: "./assets/scenes-a.webp",
  scenesB: "./assets/scenes-b.webp",
  scenesC: "./assets/scenes-c.webp",
  scenesD: "./assets/scenes-d.webp",
  teamA: "./assets/team-a.webp",
  teamB: "./assets/team-b.webp",
  teamC: "./assets/team-c.webp",
  teamD: "./assets/team-d.webp",
};

export const ALL_ART_SHEETS = Object.values(ASSET_URLS);

/* ================= icons (hand-drawn SVG, no emoji) ================= */
export const ICONS: Record<string, string> = {
  phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18.5h2"/>',
  homewifi: '<path d="M3.5 11L12 4l8.5 7"/><path d="M5.8 9.6V20h12.4V9.6"/><path d="M9.3 13.8a4 4 0 0 1 5.4 0"/><circle cx="12" cy="16.8" r="1.1" fill="currentColor"/>',
  watch: '<circle cx="12" cy="12" r="5.5"/><path d="M12 9.3V12l1.9 1.3M9.2 6.9L9.9 3h4.2l.7 3.9M9.2 17.1l.7 3.9h4.2l.7-3.9"/>',
  shield: '<path d="M12 3l7 2.5V11c0 4.6-3 7.7-7 9.5C8 18.7 5 15.6 5 11V5.5z"/><path d="M9 11.5l2.1 2.1L15.5 9"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.8-4.4 4.2 1.1 6-5.5-3-5.5 3 1.1-6L3.2 9.4l6.1-.8z"/>',
  clipboard: '<rect x="6" y="4.5" width="12" height="16.5" rx="2"/><path d="M9.5 4.5a2.5 2.5 0 0 1 5 0"/><path d="M9.3 13.2l1.9 1.9 3.6-3.9"/>',
  card: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10.2h18M6.8 15.2h4"/>',
  headphones: '<path d="M4 16v-2.5a8 8 0 0 1 16 0V16"/><rect x="3" y="14.5" width="4.2" height="6.5" rx="1.8"/><rect x="16.8" y="14.5" width="4.2" height="6.5" rx="1.8"/>',
  crown: '<path d="M3.5 8l4.2 3.4L12 5.5l4.3 5.9L20.5 8l-1.5 8.5H5z"/><path d="M5 20h14"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  xmark: '<path d="M6 6l12 12M18 6L6 18"/>',
  diamond: '<path d="M7 4h10l3.2 5.2L12 20 3.8 9.2z"/><path d="M3.8 9.2h16.4M12 20L9.2 9.2 12 4l2.8 5.2L12 20"/>',
  dollar: '<path d="M12 3.5v17M15.2 6.8c-.7-1-1.8-1.5-3.2-1.5-2 0-3.4 1.1-3.4 2.6 0 3.4 6.8 1.9 6.8 5 0 1.5-1.5 2.6-3.4 2.6-1.5 0-2.8-.6-3.5-1.7"/>',
  trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M7 6H4.5a2 2 0 0 0 0 4H7M17 6h2.5a2 2 0 0 1 0 4H17"/>',
};

export function ic(name: string, size = 20): string {
  return (
    '<svg width="' +
    size +
    '" height="' +
    size +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    (ICONS[name] || "") +
    "</svg>"
  );
}

export interface SuitDef {
  id: SuitId;
  name: string;
  label: string;
  icon: string;
  color: string;
  desc: string;
}

export const SUITS: SuitDef[] = [
  { id: "VOICE", name: "Voice", label: "Voice", icon: "phone", color: "#e20074", desc: "Voice" },
  { id: "HSI", name: "HSI", label: "HSI", icon: "homewifi", color: "#0284c7", desc: "HSI" },
  { id: "BTS", name: "BTS", label: "BTS", icon: "watch", color: "#b45309", desc: "BTS" },
  { id: "P360", name: "P360", label: "P360", icon: "shield", color: "#7c3aed", desc: "P360" },
  { id: "PREM", name: "Premium Rate Plan", label: "Premium", icon: "star", color: "#a16207", desc: "Premium" },
  { id: "SURVEY", name: "Survey", label: "Survey", icon: "clipboard", color: "#059669", desc: "Survey" },
  { id: "VISA", name: "Visa", label: "Visa", icon: "card", color: "#1d4ed8", desc: "Visa" },
  { id: "ACC", name: "Accessories", label: "Accessory", icon: "headphones", color: "#15803d", desc: "Accessories" },
];

export function suitOf(id: SuitId): SuitDef {
  return SUITS.find((s) => s.id === id) || SUITS[0];
}

export function suitIdx(id: SuitId): number {
  const i = SUITS.findIndex((s) => s.id === id);
  return i >= 0 ? i : 99;
}

/* ================= full-art scenes ================= */
export interface ArtSlice {
  img: string;
  pos: string;
}

export const ART: Record<SuitId, ArtSlice> = {
  VOICE: { img: ASSET_URLS.scenesA, pos: "3% 3%" },
  HSI: { img: ASSET_URLS.scenesA, pos: "97% 3%" },
  BTS: { img: ASSET_URLS.scenesA, pos: "3% 97%" },
  P360: { img: ASSET_URLS.scenesA, pos: "97% 97%" },
  PREM: { img: ASSET_URLS.scenesB, pos: "3% 3%" },
  SURVEY: { img: ASSET_URLS.scenesB, pos: "97% 3%" },
  VISA: { img: ASSET_URLS.scenesB, pos: "3% 97%" },
  ACC: { img: ASSET_URLS.scenesB, pos: "97% 97%" },
};

export const ART_ALT: Record<SuitId, ArtSlice> = {
  VOICE: { img: ASSET_URLS.scenesC, pos: "3% 3%" },
  HSI: { img: ASSET_URLS.scenesC, pos: "97% 3%" },
  BTS: { img: ASSET_URLS.scenesC, pos: "3% 97%" },
  P360: { img: ASSET_URLS.scenesC, pos: "97% 97%" },
  PREM: { img: ASSET_URLS.scenesD, pos: "3% 3%" },
  SURVEY: { img: ASSET_URLS.scenesD, pos: "97% 3%" },
  VISA: { img: ASSET_URLS.scenesD, pos: "3% 97%" },
  ACC: { img: ASSET_URLS.scenesD, pos: "97% 97%" },
};

export const EPIC_ART: Record<string, ArtSlice> = {
  trophy: { img: ASSET_URLS.teamC, pos: "3% 3%" },
  crownphone: { img: ASSET_URLS.teamC, pos: "97% 3%" },
  diamond: { img: ASSET_URLS.teamC, pos: "3% 97%" },
  vault: { img: ASSET_URLS.teamC, pos: "97% 97%" },
  phoenix: { img: ASSET_URLS.teamD, pos: "3% 3%" },
  medal: { img: ASSET_URLS.teamD, pos: "97% 3%" },
  galaxy: { img: ASSET_URLS.teamD, pos: "3% 97%" },
  bolt: { img: ASSET_URLS.teamD, pos: "97% 97%" },
  mic: { img: ASSET_URLS.scenesC, pos: "3% 3%" },
  satellite: { img: ASSET_URLS.scenesC, pos: "97% 3%" },
  tabletset: { img: ASSET_URLS.scenesC, pos: "3% 97%" },
  armor: { img: ASSET_URLS.scenesC, pos: "97% 97%" },
  goldphone: { img: ASSET_URLS.scenesD, pos: "3% 3%" },
  trophyclip: { img: ASSET_URLS.scenesD, pos: "97% 3%" },
  chest: { img: ASSET_URLS.scenesD, pos: "3% 97%" },
  goldphones: { img: ASSET_URLS.scenesD, pos: "97% 97%" },
};

export const JOKER_ART: Record<string, ArtSlice> = {
  andrew: { img: ASSET_URLS.teamA, pos: "3% 3%" },
  evan: { img: ASSET_URLS.teamA, pos: "97% 3%" },
  derek: { img: ASSET_URLS.teamA, pos: "3% 97%" },
  kristian: { img: ASSET_URLS.teamA, pos: "97% 97%" },
  jon: { img: ASSET_URLS.teamB, pos: "3% 3%" },
  kevin: { img: ASSET_URLS.teamB, pos: "97% 3%" },
  emily: { img: ASSET_URLS.teamB, pos: "3% 97%" },
  elysia: { img: ASSET_URLS.teamB, pos: "97% 97%" },
};

export const JOKER_SUIT_ART: Record<string, SuitId> = {
  promo: "HSI", p360shield: "P360", prempitch: "PREM", fivestar: "SURVEY", visaoffer: "VISA", bogo: "VOICE",
  "visa-sauce": "VISA", "attach-method": "ACC", "bundle-method": "BTS", "premium-method": "PREM", "survey-method": "SURVEY", "full-attach-method": "P360",
  commission: "VISA", "referral-method": "SURVEY", "ace-hunter": "PREM", "headliner-method": "BTS", "all-rounder-method": "ACC", "run-rate-method": "HSI", "clutch-method": "VOICE", "underdog-method": "P360",
  "signal-boost": "VOICE", "case-bundle": "ACC", "watch-deal": "BTS", "perfect-survey": "SURVEY", "tip-jar": "VISA", "opener-method": "VOICE",
  "king-court": "PREM", "queen-close": "BTS", "wild-jack": "ACC", "ten-hunter": "HSI", "double-down-method": "SURVEY", "triple-threat-method": "VISA", "even-steven": "HSI", "odd-one": "VOICE", "interest-method": "PREM", "big-spender-method": "BTS",
  "shiny-method": "ACC", "workaround-method": "P360", "visa-vault": "VISA", "golden-close": "SURVEY", "high-roller-method": "PREM", "flush-push-method": "HSI",
  "closer-method": "VOICE", "jackpot-promo": "P360", "aces-high-method": "PREM", "category-master-method": "BTS",
  "chip-stack-method": "ACC", "deuce-method": "HSI", "trey-hunter": "VOICE", "four-play": "BTS", "five-alive": "SURVEY", "six-shooter": "VISA", "lucky-seven": "PREM", "eight-ball": "P360", "cloud-nine": "HSI",
  "plain-dealer": "VOICE", "small-sale-method": "SURVEY", "pair-program-method": "VISA", "duo-method": "P360", "all-in-method": "PREM", "solo-method": "VOICE", "rainbow-method": "SURVEY", "gold-rush-method": "PREM", "fresh-deck-method": "HSI",
  "mod-squad-method": "ACC", "wild-thing-method": "P360", "mono-method": "HSI", "straight-shooter-method": "VOICE", "bundle-party-method": "BTS", "hoarder-method": "ACC", "glass-house-method": "BTS", "jack-of-all": "VISA",
};

export const CARD_ART: Record<string, string> = {
  "flash-sale": "bolt", "mic-drop": "mic", "satellite-method": "satellite", "tablet-trio": "tabletset", "armor-up": "armor",
  "golden-phones": "goldphones", "treasure-method": "chest", "trophy-survey": "trophyclip", "speed-method": "bolt", "second-wind": "phoenix",
  "bargain-method": "medal", "forecast-method": "galaxy",
  "trophy-method": "trophy", "crown-method": "crownphone", "diamond-hands": "diamond", "vault-method": "vault",
  "phoenix-method": "phoenix", "golden-ticket": "medal", "galaxy-method": "galaxy", "grand-slam": "trophy",
  "signal-supreme": "phoenix", "crown-jewels": "crownphone", "diamond-standard": "diamond", "vault-royale": "vault",
  "galaxy-brain": "galaxy", "lightning-round": "bolt", "hall-of-fame": "medal",
  "golden-trophy": "trophy", "the-crown": "crownphone", "eternal-diamond": "diamond", "phoenix-eternal": "phoenix", "the-vault": "vault",
};

export function artStyle(a: ArtSlice | null): string {
  return a ? "background-image:url(" + a.img + ");background-position:" + a.pos : "";
}

export function jokerArt(j: JokerDef): ArtSlice | null {
  return (
    JOKER_ART[j.id] ||
    (CARD_ART[j.id] ? EPIC_ART[CARD_ART[j.id]] : null) ||
    (JOKER_SUIT_ART[j.id] ? ART[JOKER_SUIT_ART[j.id]] : null)
  );
}

/* ================= editions & enhancements ================= */
export interface EditionDef {
  name: string;
  pill: string;
  cardChips: number;
  cardMult: number;
  cardEarn: number;
  jChips: number;
  jMult: number;
  jEarn: number;
  priceAdd: number;
}

export const EDITIONS: Record<EditionKey, EditionDef> = {
  foil: { name: "Foil", pill: "FOIL", cardChips: 10, cardMult: 0, cardEarn: 0, jChips: 20, jMult: 0, jEarn: 0, priceAdd: 2 },
  super: { name: "Super Foil", pill: "SUPER FOIL", cardChips: 25, cardMult: 0, cardEarn: 0, jChips: 40, jMult: 0, jEarn: 0, priceAdd: 4 },
  rainbow: { name: "Rainbow Foil", pill: "RAINBOW", cardChips: 0, cardMult: 6, cardEarn: 0, jChips: 0, jMult: 5, jEarn: 0, priceAdd: 6 },
  gold: { name: "Gold Foil", pill: "GOLD FOIL", cardChips: 15, cardMult: 0, cardEarn: 2, jChips: 0, jMult: 0, jEarn: 3, priceAdd: 6 },
  holo: { name: "Holographic", pill: "HOLO", cardChips: 0, cardMult: 10, cardEarn: 0, jChips: 0, jMult: 8, jEarn: 0, priceAdd: 10 },
  prism: { name: "Prismatic", pill: "PRISMATIC", cardChips: 0, cardMult: 14, cardEarn: 0, jChips: 0, jMult: 11, jEarn: 0, priceAdd: 14 },
  cosmic: { name: "Cosmic Holo", pill: "COSMIC", cardChips: 20, cardMult: 8, cardEarn: 1, jChips: 25, jMult: 7, jEarn: 2, priceAdd: 16 },
};

export function rollEdition(): EditionKey | null {
  const r = Math.random();
  if (r < 0.006) return "cosmic";
  if (r < 0.014) return "prism";
  if (r < 0.032) return "holo";
  if (r < 0.055) return "gold";
  if (r < 0.078) return "rainbow";
  if (r < 0.118) return "super";
  if (r < 0.2) return "foil";
  return null;
}

export function editionOf(key: EditionKey | null | undefined): EditionDef | null {
  return key ? EDITIONS[key] || null : null;
}

export interface EnhancementDef {
  name: string;
  icon: string;
  color: string;
  chips: number;
  mult: number;
  xmult: number;
  earn: number;
}

export const ENHANCEMENTS: Record<EnhancementKey, EnhancementDef> = {
  bonus: { name: "Bonus", icon: "plus", color: "#2f7bff", chips: 25, mult: 0, xmult: 1, earn: 0 },
  mult: { name: "Mult", icon: "xmark", color: "#ef4444", chips: 0, mult: 5, xmult: 1, earn: 0 },
  wild: { name: "Wild", icon: "star", color: "#a855f7", chips: 0, mult: 0, xmult: 1, earn: 0 },
  glass: { name: "Glass", icon: "diamond", color: "#0891b2", chips: 0, mult: 0, xmult: 1.5, earn: 0 },
  gold: { name: "Gold", icon: "dollar", color: "#ca8a04", chips: 0, mult: 0, xmult: 1, earn: 2 },
};

export function rollEnhancement(): EnhancementKey | null {
  const r = Math.random();
  if (r < 0.04) return "bonus";
  if (r < 0.075) return "mult";
  if (r < 0.1) return "wild";
  if (r < 0.12) return "glass";
  if (r < 0.155) return "gold";
  return null;
}

export function enhancementOf(key: EnhancementKey | null | undefined): EnhancementDef | null {
  return key ? ENHANCEMENTS[key] || null : null;
}

/* ================= hand types ================= */
export interface HandDef {
  name: string;
  chips: number;
  mult: number;
  dChips: number;
  dMult: number;
  ex: string;
}

export const HANDS: Record<HandType, HandDef> = {
  high: { name: "Single Sale", chips: 5, mult: 1, dChips: 10, dMult: 1, ex: "One high card" },
  pair: { name: "Pair Sale", chips: 10, mult: 2, dChips: 15, dMult: 1, ex: "2 of a rank" },
  twopair: { name: "Double Bundle", chips: 20, mult: 2, dChips: 20, dMult: 1, ex: "2 pairs" },
  trips: { name: "Triple Bundle", chips: 30, mult: 3, dChips: 20, dMult: 2, ex: "3 of a rank" },
  straight: { name: "Run of Sales", chips: 30, mult: 4, dChips: 30, dMult: 3, ex: "5 in sequence" },
  flush: { name: "Category Flush", chips: 35, mult: 4, dChips: 15, dMult: 2, ex: "5 of one category" },
  flushthree: { name: "Category Trio", chips: 15, mult: 2, dChips: 10, dMult: 1, ex: "3 of one category" },
  flushfour: { name: "Category Four", chips: 30, mult: 3, dChips: 20, dMult: 2, ex: "4 of one category" },
  splitflush: { name: "Split Flush", chips: 45, mult: 4, dChips: 20, dMult: 2, ex: "3 of one category + 2 of another" },
  full: { name: "Full Bundle", chips: 40, mult: 4, dChips: 25, dMult: 2, ex: "Pair + triple" },
  four: { name: "Four Lines", chips: 60, mult: 7, dChips: 30, dMult: 3, ex: "4 of a rank" },
  strflush: { name: "Straight Flush", chips: 100, mult: 8, dChips: 40, dMult: 4, ex: "Sequence, one category" },
  five: { name: "Five of a Kind", chips: 120, mult: 12, dChips: 50, dMult: 5, ex: "5 of a rank" },
  flushfive: { name: "Flush Five", chips: 160, mult: 16, dChips: 50, dMult: 6, ex: "5 of a rank, one category" },
};

export const HAND_ORDER: HandType[] = [
  "flushfive", "five", "strflush", "four", "splitflush", "full", "flush",
  "straight", "flushfour", "trips", "twopair", "flushthree", "pair", "high",
];

/* ================= leadership, staff, promo, & method cards (jokers) ================= */
export const JOKERS: JokerDef[] = [
  { id: "elysia", name: "Elysia", role: "Mobile Expert", tier: "Floor Staff", rar: "common", price: 3, color: "#7c5cd6",
    text: "+8 Chips for each card that scores in the hand.",
    fx: (c) => { const n = c.scoring.length; c.chips += 8 * n; c.notes.push("Elysia +" + 8 * n + " Chips"); } },
  { id: "derek", name: "Derek", role: "Mobile Expert", tier: "Floor Staff", rar: "common", price: 5, color: "#e20074",
    text: "+4 Mult for each Voice card that scores.",
    fx: (c) => { const n = c.scoring.filter((x) => x.suit === "VOICE").length; if (n) { c.mult += 4 * n; c.notes.push("Derek +" + 4 * n + " Mult"); } } },
  { id: "kristian", name: "Kristian", role: "Mobile Expert", tier: "Floor Staff", rar: "common", price: 5, color: "#0284c7",
    text: "+25 Chips for each HSI card that scores.",
    fx: (c) => { const n = c.scoring.filter((x) => x.suit === "HSI").length; if (n) { c.chips += 25 * n; c.notes.push("Kristian +" + 25 * n + " Chips"); } } },
  { id: "jon", name: "Jon", role: "Mobile Expert", tier: "Floor Staff", rar: "common", price: 4, color: "#15803d",
    text: "+3 Mult for each Accessories card that scores.",
    fx: (c) => { const n = c.scoring.filter((x) => x.suit === "ACC").length; if (n) { c.mult += 3 * n; c.notes.push("Jon +" + 3 * n + " Mult"); } } },
  { id: "promo", name: "Free Gateway", role: "Promo Card", tier: "Promo", rar: "common", price: 4, color: "#0ea5a4",
    text: "+15 Chips for each HSI card that scores.",
    fx: (c) => { const n = c.scoring.filter((x) => x.suit === "HSI").length; if (n) { c.chips += 15 * n; c.notes.push("Gateway +" + 15 * n + " Chips"); } } },
  { id: "kevin", name: "Kevin", role: "Mobile Expert", tier: "Floor Staff", rar: "uncommon", price: 6, color: "#b45309",
    text: "+30 Chips for each BTS card that scores.",
    fx: (c) => { const n = c.scoring.filter((x) => x.suit === "BTS").length; if (n) { c.chips += 30 * n; c.notes.push("Kevin +" + 30 * n + " Chips"); } } },
  { id: "p360shield", name: "P360 Shield", role: "Promo Card", tier: "Promo", rar: "uncommon", price: 6, color: "#7c3aed",
    text: "+4 Mult for each P360 card that scores.",
    fx: (c) => { const n = c.scoring.filter((x) => x.suit === "P360").length; if (n) { c.mult += 4 * n; c.notes.push("P360 +" + 4 * n + " Mult"); } } },
  { id: "prempitch", name: "Premium Pitch", role: "Promo Card", tier: "Promo", rar: "uncommon", price: 6, color: "#a16207",
    text: "+30 Chips for each Premium card that scores.",
    fx: (c) => { const n = c.scoring.filter((x) => x.suit === "PREM").length; if (n) { c.chips += 30 * n; c.notes.push("Premium +" + 30 * n + " Chips"); } } },
  { id: "fivestar", name: "5-Star Survey", role: "Promo Card", tier: "Promo", rar: "common", price: 4, color: "#059669",
    text: "+20 Chips for each Survey card that scores.",
    fx: (c) => { const n = c.scoring.filter((x) => x.suit === "SURVEY").length; if (n) { c.chips += 20 * n; c.notes.push("Survey +" + 20 * n + " Chips"); } } },
  { id: "visaoffer", name: "Visa Offer", role: "Promo Card", tier: "Promo", rar: "common", price: 5, color: "#1d4ed8",
    text: "+25 Chips for each Visa card that scores.",
    fx: (c) => { const n = c.scoring.filter((x) => x.suit === "VISA").length; if (n) { c.chips += 25 * n; c.notes.push("Visa +" + 25 * n + " Chips"); } } },
  { id: "emily", name: "Emily", role: "Mobile Expert", tier: "Floor Staff", rar: "uncommon", price: 6, color: "#db2777",
    text: "+7 Mult if the hand is a Pair or higher.",
    fx: (c) => { if (c.handType !== "high") { c.mult += 7; c.notes.push("Emily +7 Mult"); } } },
  { id: "bogo", name: "BOGO Promo", role: "Promo Card", tier: "Promo", rar: "uncommon", price: 6, color: "#ea580c",
    text: "+40 Chips if the hand contains a Pair or higher.",
    fx: (c) => { if (c.handType !== "high") { c.chips += 40; c.notes.push("BOGO +40 Chips"); } } },
  { id: "andrew", name: "Andrew", role: "Store Manager", tier: "Management", rar: "uncommon", price: 7, color: "#334155",
    text: "+10 Mult if the hand is a Pair or higher.",
    fx: (c) => { if (c.handType !== "high") { c.mult += 10; c.notes.push("Andrew +10 Mult"); } } },
  { id: "evan", name: "Evan", role: "Assistant Manager", tier: "Management", rar: "uncommon", price: 7, color: "#0f766e",
    text: "+2 Mult for each discard left when played.",
    fx: (c) => { const n = c.discardsLeft * 2; if (n) { c.mult += n; c.notes.push("Evan +" + n + " Mult"); } } },
  { id: "visa-sauce", name: "Visa Sauce Method", role: "Sales Method", tier: "Method", rar: "epic", price: 14, color: "#1d4ed8", method: true,
    text: "+8 Mult for each Visa card that scores.",
    fx: (c) => { const n = c.scoring.filter((x) => x.suit === "VISA").length; if (n) { c.mult += 8 * n; c.notes.push("Visa Sauce +" + 8 * n + " Mult"); } } },
  { id: "attach-method", name: "Attach Rate Method", role: "Sales Method", tier: "Method", rar: "rare", price: 11, color: "#15803d", method: true,
    text: "+5 Mult per Accessories or BTS card that scores.",
    fx: (c) => { const n = c.scoring.filter((x) => x.suit === "ACC" || x.suit === "BTS").length; if (n) { c.mult += 5 * n; c.notes.push("Attach Rate +" + 5 * n + " Mult"); } } },
  { id: "bundle-method", name: "Bundle Builder Method", role: "Sales Method", tier: "Method", rar: "rare", price: 11, color: "#b45309", method: true,
    text: "+12 Mult if the hand is a Full Bundle or higher.",
    fx: (c) => { if (["splitflush", "full", "four", "strflush", "five", "flushfive"].includes(c.handType)) { c.mult += 12; c.notes.push("Bundle Builder +12 Mult"); } } },
  { id: "premium-method", name: "Premium Close Method", role: "Sales Method", tier: "Method", rar: "rare", price: 12, color: "#a16207", method: true,
    text: "×1.5 Mult if a Premium card scores.",
    fx: (c) => { const n = c.scoring.filter((x) => x.suit === "PREM").length; if (n) { c.xmult *= 1.5; c.notes.push("Premium Close ×1.5 Mult"); } } },
  { id: "survey-method", name: "Five-Star Close Method", role: "Sales Method", tier: "Method", rar: "uncommon", price: 9, color: "#059669", method: true,
    text: "+6 Mult for each Survey card that scores.",
    fx: (c) => { const n = c.scoring.filter((x) => x.suit === "SURVEY").length; if (n) { c.mult += 6 * n; c.notes.push("Five-Star Close +" + 6 * n + " Mult"); } } },
  { id: "full-attach-method", name: "Full Attach Method", role: "Sales Method", tier: "Method", rar: "uncommon", price: 9, color: "#7c3aed", method: true,
    text: "+40 Chips per P360 that scores. +4 Mult if any P360 scores.",
    fx: (c) => { const n = c.scoring.filter((x) => x.suit === "P360").length; if (n) { c.chips += 40 * n; c.mult += 4; c.notes.push("Full Attach +" + 40 * n + " Chips, +4 Mult"); } } },
  { id: "commission", name: "Commission Card", role: "Promo Card", tier: "Promo", rar: "rare", price: 9, color: "#1d4ed8",
    text: "Earn $1 for each Visa card that scores.",
    fx: (c) => { const n = c.scoring.filter((x) => x.suit === "VISA").length; if (n) { c.earn += n; c.notes.push("Commission +$" + n); } } },
  { id: "referral-method", name: "Referral Bonus Method", role: "Sales Method", tier: "Method", rar: "epic", price: 13, color: "#059669", method: true,
    text: "Earn $3 on a Full Bundle or higher.",
    fx: (c) => { if (["splitflush", "full", "four", "strflush", "five", "flushfive"].includes(c.handType)) { c.earn += 3; c.notes.push("Referral Bonus +$3"); } } },
  { id: "ace-hunter", name: "Ace Hunter", role: "Promo Card", tier: "Promo", rar: "uncommon", price: 6, color: "#a16207",
    text: "+20 Chips for each Ace that scores.",
    fx: (c) => { const n = c.scoring.filter((x) => x.rank === 14).length; if (n) { c.chips += 20 * n; c.notes.push("Ace Hunter +" + 20 * n + " Chips"); } } },
  { id: "headliner-method", name: "Headliner Method", role: "Sales Method", tier: "Method", rar: "rare", price: 11, color: "#b45309", method: true,
    text: "+4 Mult for each face card that scores.",
    fx: (c) => { const n = c.scoring.filter((x) => x.rank >= 11 && x.rank <= 13).length; if (n) { c.mult += 4 * n; c.notes.push("Headliner +" + 4 * n + " Mult"); } } },
  { id: "all-rounder-method", name: "All-Rounder Method", role: "Sales Method", tier: "Method", rar: "uncommon", price: 8, color: "#15803d", method: true,
    text: "+3 Mult per different category that scores.",
    fx: (c) => { const seen = new Set(c.scoring.map((x) => x.suit)); if (seen.size > 1) { c.mult += 3 * seen.size; c.notes.push("All-Rounder +" + 3 * seen.size + " Mult"); } } },
  { id: "run-rate-method", name: "Run Rate Method", role: "Sales Method", tier: "Method", rar: "uncommon", price: 8, color: "#0284c7", method: true,
    text: "+10 Mult if the hand is a Run of Sales or a Straight Flush.",
    fx: (c) => { if (c.handType === "straight" || c.handType === "strflush") { c.mult += 10; c.notes.push("Run Rate +10 Mult"); } } },
  { id: "clutch-method", name: "Clutch Close Method", role: "Sales Method", tier: "Method", rar: "epic", price: 13, color: "#e20074", method: true,
    text: "×2 Mult on your last hand of the blind.",
    fx: (c) => { if (c.handsLeft === 1) { c.xmult *= 2; c.notes.push("Clutch Close ×2 Mult"); } } },
  { id: "underdog-method", name: "Underdog Method", role: "Sales Method", tier: "Method", rar: "common", price: 5, color: "#7c3aed", method: true,
    text: "+8 Mult if you have $10 or less.",
    fx: (c) => { if (c.money <= 10) { c.mult += 8; c.notes.push("Underdog +8 Mult"); } } },
  /* expansion pool */
  { id: "signal-boost", name: "Signal Boost", role: "Promo Card", tier: "Promo", rar: "common", price: 4, color: "#e20074",
    text: "+18 Chips for each Voice card that scores.",
    fx: (c) => { const n = c.scoring.filter((x) => x.suit === "VOICE").length; if (n) { c.chips += 18 * n; c.notes.push("Signal Boost +" + 18 * n + " Chips"); } } },
  { id: "case-bundle", name: "Case Bundle", role: "Promo Card", tier: "Promo", rar: "common", price: 4, color: "#15803d",
    text: "+18 Chips for each Accessory that scores.",
    fx: (c) => { const n = c.scoring.filter((x) => x.suit === "ACC").length; if (n) { c.chips += 18 * n; c.notes.push("Case Bundle +" + 18 * n + " Chips"); } } },
  { id: "watch-deal", name: "Watch Deal", role: "Promo Card", tier: "Promo", rar: "common", price: 4, color: "#b45309",
    text: "+20 Chips for each BTS card that scores.",
    fx: (c) => { const n = c.scoring.filter((x) => x.suit === "BTS").length; if (n) { c.chips += 20 * n; c.notes.push("Watch Deal +" + 20 * n + " Chips"); } } },
  { id: "perfect-survey", name: "Perfect Survey", role: "Promo Card", tier: "Promo", rar: "common", price: 5, color: "#059669",
    text: "+3 Mult for each Survey card that scores.",
    fx: (c) => { const n = c.scoring.filter((x) => x.suit === "SURVEY").length; if (n) { c.mult += 3 * n; c.notes.push("Perfect Survey +" + 3 * n + " Mult"); } } },
  { id: "tip-jar", name: "Tip Jar", role: "Promo Card", tier: "Promo", rar: "common", price: 4, color: "#1d4ed8",
    text: "Earn $1 if a Visa card scores.",
    fx: (c) => { const n = c.scoring.filter((x) => x.suit === "VISA").length; if (n) { c.earn += 1; c.notes.push("Tip Jar +$1"); } } },
  { id: "opener-method", name: "Opener Method", role: "Sales Method", tier: "Method", rar: "common", price: 5, color: "#e20074", method: true,
    text: "+6 Mult on your first hand of the blind.",
    fx: (c) => { if (c.blindHand === 1) { c.mult += 6; c.notes.push("Opener +6 Mult"); } } },
  { id: "king-court", name: "King's Court", role: "Promo Card", tier: "Promo", rar: "uncommon", price: 6, color: "#a16207",
    text: "+6 Mult for each King that scores.",
    fx: (c) => { const n = c.scoring.filter((x) => x.rank === 13).length; if (n) { c.mult += 6 * n; c.notes.push("King's Court +" + 6 * n + " Mult"); } } },
  { id: "queen-close", name: "Queen Close", role: "Promo Card", tier: "Promo", rar: "uncommon", price: 6, color: "#db2777",
    text: "+25 Chips for each Queen that scores.",
    fx: (c) => { const n = c.scoring.filter((x) => x.rank === 12).length; if (n) { c.chips += 25 * n; c.notes.push("Queen Close +" + 25 * n + " Chips"); } } },
  { id: "wild-jack", name: "Wild Jack", role: "Promo Card", tier: "Promo", rar: "uncommon", price: 6, color: "#15803d",
    text: "+4 Mult for each Jack that scores.",
    fx: (c) => { const n = c.scoring.filter((x) => x.rank === 11).length; if (n) { c.mult += 4 * n; c.notes.push("Wild Jack +" + 4 * n + " Mult"); } } },
  { id: "ten-hunter", name: "Ten Hunter", role: "Promo Card", tier: "Promo", rar: "uncommon", price: 6, color: "#0284c7",
    text: "+30 Chips for each 10 that scores.",
    fx: (c) => { const n = c.scoring.filter((x) => x.rank === 10).length; if (n) { c.chips += 30 * n; c.notes.push("Ten Hunter +" + 30 * n + " Chips"); } } },
  { id: "double-down-method", name: "Double Down Method", role: "Sales Method", tier: "Method", rar: "uncommon", price: 8, color: "#059669", method: true,
    text: "+14 Mult on a Double Bundle.",
    fx: (c) => { if (c.handType === "twopair") { c.mult += 14; c.notes.push("Double Down +14 Mult"); } } },
  { id: "triple-threat-method", name: "Triple Threat Method", role: "Sales Method", tier: "Method", rar: "uncommon", price: 8, color: "#1d4ed8", method: true,
    text: "+12 Mult on a Triple Bundle.",
    fx: (c) => { if (c.handType === "trips") { c.mult += 12; c.notes.push("Triple Threat +12 Mult"); } } },
  { id: "even-steven", name: "Even Steven", role: "Promo Card", tier: "Promo", rar: "uncommon", price: 6, color: "#0284c7",
    text: "+20 Chips for each even card (2,4,6,8,10).",
    fx: (c) => { const n = c.scoring.filter((x) => x.rank <= 10 && x.rank % 2 === 0).length; if (n) { c.chips += 20 * n; c.notes.push("Even Steven +" + 20 * n + " Chips"); } } },
  { id: "odd-one", name: "Odd One Out", role: "Promo Card", tier: "Promo", rar: "uncommon", price: 6, color: "#e20074",
    text: "+3 Mult for each odd card (3,5,7,9).",
    fx: (c) => { const n = c.scoring.filter((x) => x.rank <= 9 && x.rank % 2 === 1).length; if (n) { c.mult += 3 * n; c.notes.push("Odd One Out +" + 3 * n + " Mult"); } } },
  { id: "interest-method", name: "Interest Method", role: "Sales Method", tier: "Method", rar: "uncommon", price: 8, color: "#a16207", method: true,
    text: "Earn $1 for every $10 you have, up to $4.",
    fx: (c) => { const n = Math.min(4, Math.floor(c.money / 10)); if (n > 0) { c.earn += n; c.notes.push("Interest +$" + n); } } },
  { id: "big-spender-method", name: "Big Spender Method", role: "Sales Method", tier: "Method", rar: "uncommon", price: 7, color: "#b45309", method: true,
    text: "+10 Mult if you have $15 or more.",
    fx: (c) => { if (c.money >= 15) { c.mult += 10; c.notes.push("Big Spender +10 Mult"); } } },
  { id: "shiny-method", name: "Shiny Hunter Method", role: "Sales Method", tier: "Method", rar: "rare", price: 11, color: "#15803d", method: true,
    text: "+6 Mult for each shiny card that scores.",
    fx: (c) => { if (c.apAudit) return; const n = c.scoring.filter((x) => x.edition && x.suit !== c.bossSuit).length; if (n) { c.mult += 6 * n; c.notes.push("Shiny Hunter +" + 6 * n + " Mult"); } } },
  { id: "workaround-method", name: "Workaround Method", role: "Sales Method", tier: "Method", rar: "rare", price: 10, color: "#7c3aed", method: true,
    text: "+12 Mult if the debuffed category scores.",
    fx: (c) => { if (c.bossSuit) { const n = c.scoring.filter((x) => x.suit === c.bossSuit).length; if (n) { c.mult += 12; c.notes.push("Workaround +12 Mult"); } } } },
  { id: "visa-vault", name: "Visa Vault", role: "Promo Card", tier: "Promo", rar: "rare", price: 10, color: "#1d4ed8",
    text: "Earn $2 for each Visa card that scores.",
    fx: (c) => { const n = c.scoring.filter((x) => x.suit === "VISA").length; if (n) { c.earn += 2 * n; c.notes.push("Visa Vault +$" + 2 * n); } } },
  { id: "golden-close", name: "Golden Close Method", role: "Sales Method", tier: "Method", rar: "rare", price: 11, color: "#059669", method: true,
    text: "Earn $1 for each face card that scores.",
    fx: (c) => { const n = c.scoring.filter((x) => x.rank >= 11 && x.rank <= 13).length; if (n) { c.earn += n; c.notes.push("Golden Close +$" + n); } } },
  { id: "high-roller-method", name: "High Roller Method", role: "Sales Method", tier: "Method", rar: "rare", price: 11, color: "#a16207", method: true,
    text: "+4 Mult for each 10, face or Ace that scores.",
    fx: (c) => { const n = c.scoring.filter((x) => x.rank >= 10).length; if (n) { c.mult += 4 * n; c.notes.push("High Roller +" + 4 * n + " Mult"); } } },
  { id: "flush-push-method", name: "Flush Push Method", role: "Sales Method", tier: "Method", rar: "rare", price: 11, color: "#0284c7", method: true,
    text: "×1.5 Mult on a Category Flush or Split Flush.",
    fx: (c) => { if (c.handType === "flush" || c.handType === "splitflush") { c.xmult *= 1.5; c.notes.push("Flush Push ×1.5 Mult"); } } },
  { id: "closer-method", name: "The Closer Method", role: "Sales Method", tier: "Method", rar: "epic", price: 14, color: "#e20074", method: true,
    text: "×2 Mult if the hand is a Pair or higher.",
    fx: (c) => { if (c.handType !== "high") { c.xmult *= 2; c.notes.push("The Closer ×2 Mult"); } } },
  { id: "jackpot-promo", name: "Jackpot Promo", role: "Promo Card", tier: "Promo", rar: "epic", price: 13, color: "#7c3aed",
    text: "Earn $5 on Four Lines or higher.",
    fx: (c) => { if (["four", "five", "flushfive", "strflush"].includes(c.handType)) { c.earn += 5; c.notes.push("Jackpot +$5"); } } },
  { id: "aces-high-method", name: "Aces High Method", role: "Sales Method", tier: "Method", rar: "epic", price: 15, color: "#a16207", method: true,
    text: "×1.5 Mult for each Ace that scores.",
    fx: (c) => { const n = c.scoring.filter((x) => x.rank === 14).length; if (n) { const m = Math.pow(1.5, n); c.xmult *= m; c.notes.push("Aces High ×" + m + " Mult"); } } },
  { id: "category-master-method", name: "Category Master Method", role: "Sales Method", tier: "Method", rar: "epic", price: 13, color: "#b45309", method: true,
    text: "+15 Mult on Trio, Four, Flush or Split Flush.",
    fx: (c) => { if (["flushthree", "flushfour", "flush", "splitflush"].includes(c.handType)) { c.mult += 15; c.notes.push("Category Master +15 Mult"); } } },
  /* variety wave 2 */
  { id: "chip-stack-method", name: "Chip Stack Method", role: "Sales Method", tier: "Method", rar: "common", price: 5, color: "#0284c7", method: true,
    text: "+15 Chips for each card that scores.",
    fx: (c) => { const n = c.scoring.length; if (n) { c.chips += 15 * n; c.notes.push("Chip Stack +" + 15 * n + " Chips"); } } },
  { id: "deuce-method", name: "Deuce Method", role: "Sales Method", tier: "Method", rar: "common", price: 4, color: "#0284c7", method: true,
    text: "+30 Chips for each 2 that scores.",
    fx: (c) => { const n = c.scoring.filter((x) => x.rank === 2).length; if (n) { c.chips += 30 * n; c.notes.push("Deuce +" + 30 * n + " Chips"); } } },
  { id: "trey-hunter", name: "Trey Hunter", role: "Promo Card", tier: "Promo", rar: "common", price: 4, color: "#e20074",
    text: "+25 Chips for each 3 that scores.",
    fx: (c) => { const n = c.scoring.filter((x) => x.rank === 3).length; if (n) { c.chips += 25 * n; c.notes.push("Trey Hunter +" + 25 * n + " Chips"); } } },
  { id: "four-play", name: "Four Play", role: "Promo Card", tier: "Promo", rar: "common", price: 4, color: "#b45309",
    text: "+4 Mult for each 4 that scores.",
    fx: (c) => { const n = c.scoring.filter((x) => x.rank === 4).length; if (n) { c.mult += 4 * n; c.notes.push("Four Play +" + 4 * n + " Mult"); } } },
  { id: "five-alive", name: "Five Alive", role: "Promo Card", tier: "Promo", rar: "common", price: 5, color: "#059669",
    text: "+20 Chips for each 5 that scores.",
    fx: (c) => { const n = c.scoring.filter((x) => x.rank === 5).length; if (n) { c.chips += 20 * n; c.notes.push("Five Alive +" + 20 * n + " Chips"); } } },
  { id: "six-shooter", name: "Six Shooter", role: "Promo Card", tier: "Promo", rar: "uncommon", price: 6, color: "#1d4ed8",
    text: "+5 Mult for each 6 that scores.",
    fx: (c) => { const n = c.scoring.filter((x) => x.rank === 6).length; if (n) { c.mult += 5 * n; c.notes.push("Six Shooter +" + 5 * n + " Mult"); } } },
  { id: "lucky-seven", name: "Lucky Seven", role: "Promo Card", tier: "Promo", rar: "uncommon", price: 6, color: "#a16207",
    text: "+35 Chips for each 7 that scores.",
    fx: (c) => { const n = c.scoring.filter((x) => x.rank === 7).length; if (n) { c.chips += 35 * n; c.notes.push("Lucky Seven +" + 35 * n + " Chips"); } } },
  { id: "eight-ball", name: "Eight Ball", role: "Promo Card", tier: "Promo", rar: "uncommon", price: 6, color: "#7c3aed",
    text: "+4 Mult for each 8 that scores.",
    fx: (c) => { const n = c.scoring.filter((x) => x.rank === 8).length; if (n) { c.mult += 4 * n; c.notes.push("Eight Ball +" + 4 * n + " Mult"); } } },
  { id: "cloud-nine", name: "Cloud Nine", role: "Promo Card", tier: "Promo", rar: "uncommon", price: 6, color: "#0284c7",
    text: "+30 Chips for each 9 that scores.",
    fx: (c) => { const n = c.scoring.filter((x) => x.rank === 9).length; if (n) { c.chips += 30 * n; c.notes.push("Cloud Nine +" + 30 * n + " Chips"); } } },
  { id: "plain-dealer", name: "Plain Dealer", role: "Promo Card", tier: "Promo", rar: "common", price: 4, color: "#e20074",
    text: "+4 Mult if no enhanced card scores.",
    fx: (c) => { const n = c.apAudit ? 0 : c.scoring.filter((x) => x.enh).length; if (!n) { c.mult += 4; c.notes.push("Plain Dealer +4 Mult"); } } },
  { id: "small-sale-method", name: "Small Sale Method", role: "Sales Method", tier: "Method", rar: "common", price: 5, color: "#059669", method: true,
    text: "Earn $2 on a Single Sale.",
    fx: (c) => { if (c.handType === "high") { c.earn += 2; c.notes.push("Small Sale +$2"); } } },
  { id: "pair-program-method", name: "Pair Program Method", role: "Sales Method", tier: "Method", rar: "uncommon", price: 7, color: "#1d4ed8", method: true,
    text: "+10 Mult on a Pair Sale.",
    fx: (c) => { if (c.handType === "pair") { c.mult += 10; c.notes.push("Pair Program +10 Mult"); } } },
  { id: "duo-method", name: "Duo Method", role: "Sales Method", tier: "Method", rar: "uncommon", price: 8, color: "#7c3aed", method: true,
    text: "+12 Mult on a Split Flush.",
    fx: (c) => { if (c.handType === "splitflush") { c.mult += 12; c.notes.push("Duo +12 Mult"); } } },
  { id: "all-in-method", name: "All-In Method", role: "Sales Method", tier: "Method", rar: "uncommon", price: 7, color: "#a16207", method: true,
    text: "+12 Mult if you play all 5 cards.",
    fx: (c) => { if (c.selected.length === 5) { c.mult += 12; c.notes.push("All-In +12 Mult"); } } },
  { id: "solo-method", name: "Solo Method", role: "Sales Method", tier: "Method", rar: "uncommon", price: 7, color: "#e20074", method: true,
    text: "+15 Mult if you play exactly 1 card.",
    fx: (c) => { if (c.selected.length === 1) { c.mult += 15; c.notes.push("Solo +15 Mult"); } } },
  { id: "rainbow-method", name: "Rainbow Method", role: "Sales Method", tier: "Method", rar: "uncommon", price: 8, color: "#059669", method: true,
    text: "+4 Mult per category in the played hand.",
    fx: (c) => { const seen = new Set(c.selected.map((x) => x.suit)); if (seen.size > 1) { c.mult += 4 * seen.size; c.notes.push("Rainbow +" + 4 * seen.size + " Mult"); } } },
  { id: "gold-rush-method", name: "Gold Rush Method", role: "Sales Method", tier: "Method", rar: "uncommon", price: 8, color: "#a16207", method: true,
    text: "Earn $1 for each Gold card that scores.",
    fx: (c) => { if (c.apAudit) return; const n = c.scoring.filter((x) => x.enh === "gold").length; if (n) { c.earn += n; c.notes.push("Gold Rush +$" + n); } } },
  { id: "fresh-deck-method", name: "Fresh Deck Method", role: "Sales Method", tier: "Method", rar: "uncommon", price: 8, color: "#0284c7", method: true,
    text: "+2 Mult for each discard used this blind.",
    fx: (c) => { if (c.discardsUsed > 0) { c.mult += 2 * c.discardsUsed; c.notes.push("Fresh Deck +" + 2 * c.discardsUsed + " Mult"); } } },
  { id: "mod-squad-method", name: "Mod Squad Method", role: "Sales Method", tier: "Method", rar: "rare", price: 11, color: "#15803d", method: true,
    text: "+6 Mult for each enhanced card that scores.",
    fx: (c) => { if (c.apAudit) return; const n = c.scoring.filter((x) => x.enh).length; if (n) { c.mult += 6 * n; c.notes.push("Mod Squad +" + 6 * n + " Mult"); } } },
  { id: "wild-thing-method", name: "Wild Thing Method", role: "Sales Method", tier: "Method", rar: "rare", price: 10, color: "#7c3aed", method: true,
    text: "+12 Mult if a Wild card scores.",
    fx: (c) => { if (c.apAudit) return; const n = c.scoring.filter((x) => x.enh === "wild").length; if (n) { c.mult += 12; c.notes.push("Wild Thing +12 Mult"); } } },
  { id: "mono-method", name: "Mono Method", role: "Sales Method", tier: "Method", rar: "rare", price: 11, color: "#0284c7", method: true,
    text: "+18 Mult if all played cards share a category.",
    fx: (c) => { const seen = new Set(c.selected.filter((x) => c.apAudit || x.enh !== "wild").map((x) => x.suit)); if (seen.size <= 1 && c.selected.length > 1) { c.mult += 18; c.notes.push("Mono +18 Mult"); } } },
  { id: "straight-shooter-method", name: "Straight Shooter", role: "Sales Method", tier: "Method", rar: "rare", price: 11, color: "#e20074", method: true,
    text: "+6 Mult for each card in a Run of Sales.",
    fx: (c) => { if (c.handType === "straight" || c.handType === "strflush") { const n = c.scoring.length; c.mult += 6 * n; c.notes.push("Straight Shooter +" + 6 * n + " Mult"); } } },
  { id: "bundle-party-method", name: "Bundle Party Method", role: "Sales Method", tier: "Method", rar: "rare", price: 10, color: "#b45309", method: true,
    text: "+20 Chips for each card in a Full Bundle.",
    fx: (c) => { if (c.handType === "full") { const n = c.scoring.length; c.chips += 20 * n; c.notes.push("Bundle Party +" + 20 * n + " Chips"); } } },
  { id: "hoarder-method", name: "Hoarder Method", role: "Sales Method", tier: "Method", rar: "rare", price: 10, color: "#15803d", method: true,
    text: "+3 Mult for each card left in your hand.",
    fx: (c) => { if (c.cardsLeft > 0) { c.mult += 3 * c.cardsLeft; c.notes.push("Hoarder +" + 3 * c.cardsLeft + " Mult"); } } },
  { id: "glass-house-method", name: "Glass House Method", role: "Sales Method", tier: "Method", rar: "epic", price: 13, color: "#b45309", method: true,
    text: "×1.5 Mult if a Glass card scores.",
    fx: (c) => { if (c.apAudit) return; const n = c.scoring.filter((x) => x.enh === "glass").length; if (n) { c.xmult *= 1.5; c.notes.push("Glass House ×1.5 Mult"); } } },
  { id: "jack-of-all", name: "Jack of All", role: "Promo Card", tier: "Promo", rar: "epic", price: 13, color: "#1d4ed8",
    text: "+3 Mult for each different rank that scores.",
    fx: (c) => { const seen = new Set(c.scoring.map((x) => x.rank)); if (seen.size > 1) { c.mult += 3 * seen.size; c.notes.push("Jack of All +" + 3 * seen.size + " Mult"); } } },
  /* expansion wave 3 */
  { id: "flash-sale", name: "Flash Sale", role: "Promo Card", tier: "Promo", rar: "common", price: 5, color: "#e20074",
    text: "+35 Chips on your first hand of the blind.",
    fx: (c) => { if (c.blindHand === 1) { c.chips += 35; c.notes.push("Flash Sale +35 Chips"); } } },
  { id: "mic-drop", name: "Mic Drop", role: "Promo Card", tier: "Promo", rar: "common", price: 5, color: "#e20074",
    text: "+8 Mult if 2 or more Voice cards score.",
    fx: (c) => { const n = c.scoring.filter((x) => x.suit === "VOICE").length; if (n >= 2) { c.mult += 8; c.notes.push("Mic Drop +8 Mult"); } } },
  { id: "bargain-method", name: "Bargain Method", role: "Sales Method", tier: "Method", rar: "common", price: 5, color: "#a16207", method: true,
    text: "+25 Chips if you have $10 or less.",
    fx: (c) => { if (c.money <= 10) { c.chips += 25; c.notes.push("Bargain +25 Chips"); } } },
  { id: "satellite-method", name: "Satellite Method", role: "Sales Method", tier: "Method", rar: "uncommon", price: 8, color: "#0284c7", method: true,
    text: "+8 Mult if 2 or more HSI cards score.",
    fx: (c) => { const n = c.scoring.filter((x) => x.suit === "HSI").length; if (n >= 2) { c.mult += 8; c.notes.push("Satellite +8 Mult"); } } },
  { id: "tablet-trio", name: "Tablet Trio", role: "Promo Card", tier: "Promo", rar: "uncommon", price: 7, color: "#b45309",
    text: "+15 Chips per BTS or Accessory that scores.",
    fx: (c) => { const n = c.scoring.filter((x) => x.suit === "BTS" || x.suit === "ACC").length; if (n) { c.chips += 15 * n; c.notes.push("Tablet Trio +" + 15 * n + " Chips"); } } },
  { id: "armor-up", name: "Armor Up", role: "Promo Card", tier: "Promo", rar: "uncommon", price: 7, color: "#7c3aed",
    text: "+6 Mult if a P360 card scores.",
    fx: (c) => { const n = c.scoring.filter((x) => x.suit === "P360").length; if (n) { c.mult += 6; c.notes.push("Armor Up +6 Mult"); } } },
  { id: "second-wind", name: "Second Wind", role: "Promo Card", tier: "Promo", rar: "uncommon", price: 7, color: "#dc2626",
    text: "+10 Mult on your last hand of the blind.",
    fx: (c) => { if (c.handsLeft === 1) { c.mult += 10; c.notes.push("Second Wind +10 Mult"); } } },
  { id: "forecast-method", name: "Forecast Method", role: "Sales Method", tier: "Method", rar: "uncommon", price: 8, color: "#0284c7", method: true,
    text: "+12 Mult if you play 2 or fewer cards.",
    fx: (c) => { if (c.selected.length <= 2) { c.mult += 12; c.notes.push("Forecast +12 Mult"); } } },
  { id: "golden-phones", name: "Golden Phones", role: "Promo Card", tier: "Promo", rar: "rare", price: 10, color: "#15803d",
    text: "+5 Mult for each Accessory that scores.",
    fx: (c) => { const n = c.scoring.filter((x) => x.suit === "ACC").length; if (n) { c.mult += 5 * n; c.notes.push("Golden Phones +" + 5 * n + " Mult"); } } },
  { id: "treasure-method", name: "Treasure Method", role: "Sales Method", tier: "Method", rar: "rare", price: 11, color: "#1d4ed8", method: true,
    text: "Earn $1 per Visa or Premium that scores.",
    fx: (c) => { const n = c.scoring.filter((x) => x.suit === "VISA" || x.suit === "PREM").length; if (n) { c.earn += n; c.notes.push("Treasure +$" + n); } } },
  { id: "trophy-survey", name: "Trophy Survey", role: "Promo Card", tier: "Promo", rar: "rare", price: 10, color: "#059669",
    text: "+50 Chips if a Survey card scores.",
    fx: (c) => { const n = c.scoring.filter((x) => x.suit === "SURVEY").length; if (n) { c.chips += 50; c.notes.push("Trophy Survey +50 Chips"); } } },
  { id: "speed-method", name: "Speed Close Method", role: "Sales Method", tier: "Method", rar: "rare", price: 11, color: "#e20074", method: true,
    text: "+2 Mult for each card that scores.",
    fx: (c) => { const n = c.scoring.length; if (n) { c.mult += 2 * n; c.notes.push("Speed Close +" + 2 * n + " Mult"); } } },
  /* Epic tier */
  { id: "trophy-method", name: "Trophy Close Method", role: "Sales Method", tier: "Method", rar: "epic", price: 14, color: "#e20074", method: true,
    text: "×1.5 Mult on a Full Bundle or higher.",
    fx: (c) => { if (["full", "splitflush", "four", "strflush", "five", "flushfive"].includes(c.handType)) { c.xmult *= 1.5; c.notes.push("Trophy Close ×1.5 Mult"); } } },
  { id: "crown-method", name: "Crown Close Method", role: "Sales Method", tier: "Method", rar: "epic", price: 15, color: "#a16207", method: true,
    text: "+8 Mult per King or Ace that scores.",
    fx: (c) => { const n = c.scoring.filter((x) => x.rank === 13 || x.rank === 14).length; if (n) { c.mult += 8 * n; c.notes.push("Crown Close +" + 8 * n + " Mult"); } } },
  { id: "diamond-hands", name: "Diamond Hands", role: "Promo Card", tier: "Promo", rar: "epic", price: 14, color: "#0891b2",
    text: "+10 Mult per Glass or Wild that scores.",
    fx: (c) => { if (c.apAudit) return; const n = c.scoring.filter((x) => x.enh === "glass" || x.enh === "wild").length; if (n) { c.mult += 10 * n; c.notes.push("Diamond Hands +" + 10 * n + " Mult"); } } },
  { id: "vault-method", name: "Vault Method", role: "Sales Method", tier: "Method", rar: "epic", price: 14, color: "#059669", method: true,
    text: "Earn $2 per $10 you have, up to $6.",
    fx: (c) => { const n = Math.min(6, Math.floor(c.money / 10) * 2); if (n > 0) { c.earn += n; c.notes.push("Vault +$" + n); } } },
  { id: "phoenix-method", name: "Phoenix Method", role: "Sales Method", tier: "Method", rar: "epic", price: 13, color: "#dc2626", method: true,
    text: "+15 Mult from your second hand on.",
    fx: (c) => { if (c.blindHand >= 2) { c.mult += 15; c.notes.push("Phoenix +15 Mult"); } } },
  { id: "golden-ticket", name: "Golden Ticket", role: "Promo Card", tier: "Promo", rar: "epic", price: 14, color: "#7c3aed",
    text: "Earn $4 on a Straight Flush or higher.",
    fx: (c) => { if (["strflush", "five", "flushfive"].includes(c.handType)) { c.earn += 4; c.notes.push("Golden Ticket +$4"); } } },
  { id: "galaxy-method", name: "Galaxy Method", role: "Sales Method", tier: "Method", rar: "epic", price: 15, color: "#1d4ed8", method: true,
    text: "×2 Mult on a Category Flush or higher.",
    fx: (c) => { if (["flush", "strflush", "flushfive"].includes(c.handType)) { c.xmult *= 2; c.notes.push("Galaxy ×2 Mult"); } } },
  { id: "grand-slam", name: "Grand Slam", role: "Promo Card", tier: "Promo", rar: "epic", price: 13, color: "#e20074",
    text: "+100 Chips on Four Lines or higher.",
    fx: (c) => { if (["four", "strflush", "five", "flushfive"].includes(c.handType)) { c.chips += 100; c.notes.push("Grand Slam +100 Chips"); } } },
  /* Mythic tier */
  { id: "signal-supreme", name: "Signal Supreme", role: "Promo Card", tier: "Promo", rar: "mythic", price: 18, color: "#dc2626",
    text: "+12 Mult per Voice or HSI that scores.",
    fx: (c) => { const n = c.scoring.filter((x) => x.suit === "VOICE" || x.suit === "HSI").length; if (n) { c.mult += 12 * n; c.notes.push("Signal Supreme +" + 12 * n + " Mult"); } } },
  { id: "crown-jewels", name: "Crown Jewels", role: "Promo Card", tier: "Promo", rar: "mythic", price: 19, color: "#a16207",
    text: "+60 Chips per face card or Ace.",
    fx: (c) => { const n = c.scoring.filter((x) => x.rank >= 11).length; if (n) { c.chips += 60 * n; c.notes.push("Crown Jewels +" + 60 * n + " Chips"); } } },
  { id: "diamond-standard", name: "Diamond Standard", role: "Promo Card", tier: "Promo", rar: "mythic", price: 20, color: "#0891b2",
    text: "×1.5 Mult per enhanced card, up to ×3.",
    fx: (c) => { if (c.apAudit) return; const n = c.scoring.filter((x) => x.enh).length; if (n) { const m = Math.min(3, Math.pow(1.5, n)); c.xmult *= m; c.notes.push("Diamond Standard ×" + m + " Mult"); } } },
  { id: "vault-royale", name: "Vault Royale", role: "Promo Card", tier: "Promo", rar: "mythic", price: 19, color: "#059669",
    text: "Earn $3 per Gold card that scores.",
    fx: (c) => { if (c.apAudit) return; const n = c.scoring.filter((x) => x.edition === "gold" || x.enh === "gold").length; if (n) { c.earn += 3 * n; c.notes.push("Vault Royale +$" + 3 * n); } } },
  { id: "galaxy-brain", name: "Galaxy Brain Method", role: "Sales Method", tier: "Method", rar: "mythic", price: 20, color: "#1d4ed8", method: true,
    text: "+25 Mult, +5 per category played.",
    fx: (c) => { const seen = new Set(c.selected.map((x) => x.suit)); c.mult += 25 + 5 * seen.size; c.notes.push("Galaxy Brain +" + (25 + 5 * seen.size) + " Mult"); } },
  { id: "lightning-round", name: "Lightning Round", role: "Promo Card", tier: "Promo", rar: "mythic", price: 18, color: "#0ea5a4",
    text: "×2 Mult if you play all 5 cards.",
    fx: (c) => { if (c.selected.length === 5) { c.xmult *= 2; c.notes.push("Lightning Round ×2 Mult"); } } },
  { id: "hall-of-fame", name: "Hall of Fame", role: "Promo Card", tier: "Promo", rar: "mythic", price: 19, color: "#7c3aed",
    text: "+150 Chips on a Full Bundle or higher.",
    fx: (c) => { if (["full", "splitflush", "four", "strflush", "five", "flushfive"].includes(c.handType)) { c.chips += 150; c.notes.push("Hall of Fame +150 Chips"); } } },
  /* Legendary tier */
  { id: "golden-trophy", name: "The Golden Trophy", role: "Promo Card", tier: "Promo", rar: "legendary", price: 26, color: "#a16207",
    text: "×3 Mult on a Pair or higher.",
    fx: (c) => { if (c.handType !== "high") { c.xmult *= 3; c.notes.push("Golden Trophy ×3 Mult"); } } },
  { id: "the-crown", name: "The Crown", role: "Promo Card", tier: "Promo", rar: "legendary", price: 28, color: "#a16207",
    text: "+20 Mult for each Ace that scores.",
    fx: (c) => { const n = c.scoring.filter((x) => x.rank === 14).length; if (n) { c.mult += 20 * n; c.notes.push("The Crown +" + 20 * n + " Mult"); } } },
  { id: "eternal-diamond", name: "Eternal Diamond", role: "Promo Card", tier: "Promo", rar: "legendary", price: 30, color: "#0891b2",
    text: "×2 Mult and earn $5 every hand.",
    fx: (c) => { c.xmult *= 2; c.earn += 5; c.notes.push("Eternal Diamond ×2 Mult, +$5"); } },
  { id: "phoenix-eternal", name: "Phoenix Eternal", role: "Promo Card", tier: "Promo", rar: "legendary", price: 27, color: "#dc2626",
    text: "+200 Chips, ×2 Mult on your last hand.",
    fx: (c) => { if (c.handsLeft === 1) { c.chips += 200; c.xmult *= 2; c.notes.push("Phoenix Eternal +200 Chips, ×2 Mult"); } } },
  { id: "the-vault", name: "The Vault", role: "Promo Card", tier: "Promo", rar: "legendary", price: 25, color: "#059669",
    text: "×1.5 Mult. Earn $8 on Four Lines+.",
    fx: (c) => { c.xmult *= 1.5; if (["four", "strflush", "five", "flushfive"].includes(c.handType)) { c.earn += 8; c.notes.push("The Vault ×1.5 Mult, +$8"); } else { c.notes.push("The Vault ×1.5 Mult"); } } },
];

export function jokerById(id: string): JokerDef | undefined {
  return JOKERS.find((j) => j.id === id);
}

/* ================= leadership & variety bosses ================= */
export const BOSSES: BossDef[] = [
  {
    id: "district",
    name: "District Manager",
    initials: "DM",
    color: "#1d4ed8",
    crown: false,
    title: "District Manager",
    move: "District Audit",
    desc: "One category is debuffed for this blind. Cards in that category score 0 Chips.",
    handsDelta: 0,
    discDelta: 0,
    extra: "",
  },
  {
    id: "director",
    name: "Director",
    initials: "DI",
    color: "#6d28d9",
    crown: false,
    title: "Director of Sales",
    move: "Director Review",
    desc: "One category is debuffed for this blind. Cards in that category score 0 Chips. Discards are reduced by 1 for this blind.",
    handsDelta: 0,
    discDelta: -1,
    extra: "-1 discard this blind",
  },
  {
    id: "vp",
    name: "VP",
    initials: "VP",
    color: "#be185d",
    crown: false,
    title: "VP of Retail",
    move: "VP Visit",
    desc: "One category is debuffed for this blind. Cards in that category score 0 Chips. Hands are reduced by 1 for this blind.",
    handsDelta: -1,
    discDelta: 0,
    extra: "-1 hand this blind",
  },
  {
    id: "ceo",
    name: "CEO",
    initials: "CEO",
    color: "#8a6a12",
    crown: true,
    title: "Chief Executive Officer",
    move: "CEO Inspection",
    desc: "One category is debuffed for this blind. Cards in that category score 0 Chips. Hands are reduced by 1 and discards are reduced by 1 for this blind.",
    handsDelta: -1,
    discDelta: -1,
    extra: "-1 hand and -1 discard this blind",
  },
];

export const ANGRY_CUSTOMER: BossDef = {
  id: "angry",
  name: "Angry Customer",
  initials: "AC",
  color: "#dc2626",
  crown: false,
  title: "Variety Boss",
  move: "Heated Complaint",
  desc: "Survey is debuffed for this blind and cards earn no cash this blind.",
  handsDelta: 0,
  discDelta: 0,
  extra: "No cash from cards this blind",
  variety: true,
};

export const RECK_STAGGS: BossDef = {
  id: "reck_staggs",
  name: "Reck Staggs",
  initials: "RS",
  color: "#b91c1c",
  crown: false,
  title: "Asset Protection",
  move: "Asset Protection Audit",
  desc: "Accessories are debuffed (0 Chips), shiny finishes and card marks are audited (inactive), and discards are reduced by 1 this blind.",
  handsDelta: 0,
  discDelta: -1,
  extra: "Shiny finishes & card marks audited (inactive), -1 discard",
  variety: true,
};

export const VARIETY_BOSSES: BossDef[] = [ANGRY_CUSTOMER, RECK_STAGGS];

export const ALL_BOSSES: BossDef[] = [...BOSSES, ...VARIETY_BOSSES];

export function bossById(id: string | null | undefined): BossDef | null {
  if (!id) return null;
  return ALL_BOSSES.find((b) => b.id === id) || null;
}

/**
 * Selects the Boss Blind for a given ante.
 * - Ante 1: equal chance of District Manager, Angry Customer, or Reck Staggs (Asset Protection).
 * - Antes 2–7: 35% chance to drop in an unseen variety boss (Reck Staggs or Angry Customer)
 *   so runs feel varied without repeating the same variety boss twice; otherwise leadership rotation.
 * - Ante 8: always the CEO finale.
 */
export function bossForAnte(ante: number, seenVarietyBosses: string[] = []): BossDef {
  if (ante === 8) {
    return BOSSES[3]; // CEO finale
  }
  const unseenVariety = VARIETY_BOSSES.filter((b) => !seenVarietyBosses.includes(b.id));
  if (ante === 1) {
    const pool: BossDef[] = [BOSSES[0], ...unseenVariety];
    return pool[Math.floor(Math.random() * pool.length)];
  }
  if (unseenVariety.length > 0 && Math.random() < 0.35) {
    return unseenVariety[Math.floor(Math.random() * unseenVariety.length)];
  }
  return BOSSES[(ante - 1) % BOSSES.length];
}

export const RAR_W: Record<Rarity, number> = {
  common: 46,
  uncommon: 28,
  rare: 13,
  epic: 8,
  mythic: 3.5,
  legendary: 1.5,
};

export const MAX_JOKERS = 6;
export const HAND_SIZE = 8;
export const PACK_PRICE = 1;

export interface BlindDef {
  name: string;
  mult: number;
  reward: number;
}

export const BLINDS: BlindDef[] = [
  { name: "Small Blind", mult: 1, reward: 3 },
  { name: "Big Blind", mult: 1.5, reward: 4 },
  { name: "Boss Blind", mult: 2, reward: 5 },
];

export const BOSS_DEBUFFS: BossDebuff[] = [
  { suit: "VOICE", label: "Voice cards are debuffed and score no chips this blind." },
  { suit: "HSI", label: "HSI cards are debuffed and score no chips this blind." },
  { suit: "BTS", label: "BTS cards are debuffed and score no chips this blind." },
  { suit: "P360", label: "P360 cards are debuffed and score no chips this blind." },
  { suit: "PREM", label: "Premium rate plan cards are debuffed and score no chips this blind." },
  { suit: "SURVEY", label: "Survey cards are debuffed and score no chips this blind." },
  { suit: "VISA", label: "Visa cards are debuffed and score no chips this blind." },
  { suit: "ACC", label: "Accessories cards are debuffed and score no chips this blind." },
];

export interface VoucherDef {
  id: string;
  name: string;
  price: number;
  desc: string;
}

export const VOUCHERS: VoucherDef[] = [
  {
    id: "extra-hand",
    name: "Extra Hand Voucher",
    price: 18,
    desc: "+1 hand in every blind for the rest of the run. Does not use a card slot.",
  },
  {
    id: "extra-discard",
    name: "Extra Discard Voucher",
    price: 12,
    desc: "+1 discard in every blind for the rest of the run. Does not use a card slot.",
  },
  {
    id: "reroll-pass",
    name: "Free Packs Voucher",
    price: 10,
    desc: "Opening packs is free for the rest of the run, including extra packs bought in the shop. Does not use a card slot.",
  },
];

export interface TutStep {
  title: string;
  body: string;
  ex: string;
}

export const TUT_STEPS: TutStep[] = [
  {
    title: "Goal of the game",
    body: "<p>A run has 8 antes, each with 3 blinds: Small, Big, Boss. Beat the target to advance — and beat the Ante 8 Boss Blind to win immediately.</p><p>You get 4 hands and 3 discards per blind. Your current run saves automatically as you play.</p>",
    ex: "<b>Example:</b> Ante 1 Small Blind target is 300 — score 300+ to advance.",
  },
  {
    title: "Cards and categories",
    body: "<p>You hold 8 cards, each with a rank (2–Ace) and one of 8 categories: Voice, HSI, BTS, P360, Premium, Survey, Visa, Accessories.</p><p>Face cards = 10 Chips, Aces = 11. Shiny editions (Foil, Super Foil, Rainbow, Gold, Holographic, Prismatic, Cosmic Holo) add a bonus when the card scores.</p><p>Some cards also carry an enhancement, shown as a colored name tag on the card and a matching tinted frame: Bonus +25 Chips, Mult +5 Mult, Wild counts as every category, Glass ×1.5 Mult, Gold earns $2 — all when the card scores. The key under your hand lists every mark. A card can have both an edition and an enhancement.</p>",
    ex: "<b>Example:</b> A King of Voice is worth 10 Chips if it scores. A Super Foil adds +25 more Chips, and a Wild King can finish a Category Flush in any category.",
  },
  {
    title: "How a hand scores",
    body: "<p>Select 1 to 5 cards, then Play Hand. Score = Chips × Mult.</p><p>Chips = hand base + Chip values of cards that form the hand. Mult = hand base + any team/promo effects. Non-forming cards add nothing.</p><p>With 8 categories, a 5-card Flush is rare — 3 of one category (Trio), 4 of one (Four), and 3+2 (Split Flush) score too.</p>",
    ex: "<b>Example:</b> Pair Sale is 10 Chips × 2 Mult. Two 9s add 9+9 Chips: 28 × 2 = 56, before team effects.",
  },
  {
    title: "Discards and sorting",
    body: "<p>Select cards to replace and choose Discard to draw fresh ones. You have 3 discards per blind.</p><p>Sort Rank and Sort Category only reorder your hand — they don't change scoring.</p>",
    ex: "<b>Plain rule:</b> One Discard uses one discard, whether you drop 1 card or 5.",
  },
  {
    title: "Auto Select",
    body: "<p>Auto Select checks your 8 cards and selects the highest Chips × Mult hand, including team effects and Boss debuffs.</p><p>It only selects — it doesn't play. Change the pick, discard, or Play Hand when ready.</p>",
    ex: "<b>To use it:</b> Tap Auto Select (or press A), then check the hand name and Chips × Mult before playing.",
  },
  {
    title: "Team, promo, and method cards, and packs",
    body: "<p>You start with no team, promo, or method cards, but every run starts with a free pack of 5 — opening is free, cards cost their listed price. After beating a blind, open a $1 pack of 5: slide to cut, slide through the cards, buy any you want, then hit <b>Start Next Blind</b> right from the pack or the shop.</p><p>Buy Another Pack ($1) swaps in a fresh pack. The Free Packs voucher makes packs free. Some cards earn cash when a hand is played (Commission pays $1 per scoring Visa). You have 6 slots; sell a card for half price.</p>",
    ex: "<b>Example:</b> Andrew gives +10 Mult on a Pair or higher, and 0 on a Single Sale.",
  },
  {
    title: "Boss Blinds and variety bosses",
    body: "<p>Every 3rd blind is a Boss Blind. Standard leadership bosses rotate District Manager, Director (−1 discard), VP (−1 hand), and CEO (−1 hand, −1 discard), each debuffing one category to 0 Chips.</p><p>Two variety bosses can also show up during Antes 1–7:</p><p><b>Angry Customer:</b> Survey is debuffed (0 Chips) and cards earn no cash that blind.</p><p><b>Reck Staggs — Asset Protection:</b> Accessories are debuffed (0 Chips), shiny finishes and card marks on dealt cards are audited (inactive), and discards are reduced by 1.</p>",
    ex: "<b>Example:</b> During Reck Staggs's Asset Protection Audit, Wild/Glass/Foil bonuses on playing cards are frozen — rely on strong hand shapes and your Team/Promo cards. Auto Select accounts for this.",
  },
];

export function baseTarget(ante: number): number {
  return Math.round(300 * Math.pow(1.85, ante - 1));
}

export function targetFor(ante: number, blindIdx: number): number {
  return Math.round((baseTarget(ante) * BLINDS[blindIdx].mult) / 10) * 10;
}

export function rankLabel(r: number): string {
  return r === 14 ? "A" : r === 13 ? "K" : r === 12 ? "Q" : r === 11 ? "J" : String(r);
}

export function cardChips(c: PlayingCard): number {
  return c.rank === 14 ? 11 : Math.min(c.rank, 10);
}
