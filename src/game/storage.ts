import {
  bossById,
  EditionKey,
  EDITIONS,
  EnhancementKey,
  ENHANCEMENTS,
  GameState,
  HAND_ORDER,
  HandType,
  jokerById,
  JokerInstance,
  PlayingCard,
  ShopItem,
  SuitId,
  SUITS,
} from "./data";

const SAVE_KEY = "cellatro_saved_run_v1";
const PREFS_KEY = "cellatro_prefs_v1";

const VALID_SUITS = new Set<string>(SUITS.map((s) => s.id));
const VALID_EDITIONS = new Set<string>(Object.keys(EDITIONS));
const VALID_ENHANCEMENTS = new Set<string>(Object.keys(ENHANCEMENTS));

interface SerializedRun {
  version: 1;
  savedAt: number;
  state: Omit<GameState, "bossPerson" | "dealing"> & {
    bossPersonId: string | null;
  };
}

interface StoredPrefs {
  sound: boolean;
}

function sanitizeCard(raw: unknown): PlayingCard | null {
  if (!raw || typeof raw !== "object") return null;
  const c = raw as Partial<PlayingCard>;
  if (
    typeof c.rank !== "number" ||
    !Number.isInteger(c.rank) ||
    c.rank < 2 ||
    c.rank > 14 ||
    typeof c.suit !== "string" ||
    !VALID_SUITS.has(c.suit) ||
    typeof c.id !== "string" ||
    !c.id
  ) {
    return null;
  }
  const edition: EditionKey | null =
    typeof c.edition === "string" && VALID_EDITIONS.has(c.edition)
      ? (c.edition as EditionKey)
      : null;
  const enh: EnhancementKey | null =
    typeof c.enh === "string" && VALID_ENHANCEMENTS.has(c.enh)
      ? (c.enh as EnhancementKey)
      : null;
  return {
    rank: c.rank,
    suit: c.suit as SuitId,
    edition,
    enh,
    alt: c.alt ? 1 : 0,
    id: c.id,
    sel: !!c.sel,
  };
}

function sanitizeJoker(raw: unknown): JokerInstance | null {
  if (!raw || typeof raw !== "object") return null;
  const inst = raw as Partial<JokerInstance>;
  if (typeof inst.id !== "string" || !jokerById(inst.id)) return null;
  const def = jokerById(inst.id)!;
  const edition: EditionKey | null =
    typeof inst.edition === "string" && VALID_EDITIONS.has(inst.edition)
      ? (inst.edition as EditionKey)
      : null;
  const price =
    typeof inst.price === "number" && Number.isFinite(inst.price) && inst.price >= 0
      ? inst.price
      : def.price;
  return { id: inst.id, edition, price };
}

function sanitizeShopItem(raw: unknown): ShopItem | null {
  if (!raw || typeof raw !== "object") return null;
  const it = raw as Partial<ShopItem>;
  if (typeof it.id !== "string" || !jokerById(it.id)) return null;
  const def = jokerById(it.id)!;
  const edition: EditionKey | null =
    typeof it.edition === "string" && VALID_EDITIONS.has(it.edition)
      ? (it.edition as EditionKey)
      : null;
  const price =
    typeof it.price === "number" && Number.isFinite(it.price) && it.price >= 0
      ? it.price
      : def.price;
  return {
    kind: "joker",
    id: it.id,
    edition,
    price,
    sold: !!it.sold,
  };
}

export function savePrefs(sound: boolean): void {
  try {
    const payload: StoredPrefs = { sound };
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function loadPrefs(): StoredPrefs {
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return { sound: true };
    const parsed = JSON.parse(raw) as Partial<StoredPrefs>;
    return { sound: typeof parsed.sound === "boolean" ? parsed.sound : true };
  } catch {
    return { sound: true };
  }
}

export function saveRun(state: GameState): void {
  if (!state || state.over) {
    clearSavedRun();
    return;
  }
  try {
    const { bossPerson, dealing: _dealing, ...rest } = state;
    const payload: SerializedRun = {
      version: 1,
      savedAt: Date.now(),
      state: {
        ...rest,
        bossPersonId: bossPerson ? bossPerson.id : null,
      },
    };
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function clearSavedRun(): void {
  try {
    window.localStorage.removeItem(SAVE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function loadRun(): GameState | null {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SerializedRun>;
    if (!parsed || parsed.version !== 1 || !parsed.state) return null;

    const st = parsed.state;
    if (
      typeof st.ante !== "number" ||
      !Number.isInteger(st.ante) ||
      st.ante < 1 ||
      st.ante > 8 ||
      typeof st.blindIdx !== "number" ||
      !Number.isInteger(st.blindIdx) ||
      st.blindIdx < 0 ||
      st.blindIdx > 2 ||
      typeof st.money !== "number" ||
      !Number.isFinite(st.money) ||
      !Array.isArray(st.deck) ||
      !Array.isArray(st.hand) ||
      !Array.isArray(st.jokers) ||
      !st.levels ||
      st.over
    ) {
      return null;
    }

    const deck = st.deck
      .map(sanitizeCard)
      .filter((c): c is PlayingCard => c !== null);
    const hand = st.hand
      .map(sanitizeCard)
      .filter((c): c is PlayingCard => c !== null);
    const discardPile = Array.isArray(st.discardPile)
      ? st.discardPile
          .map(sanitizeCard)
          .filter((c): c is PlayingCard => c !== null)
      : [];
    const jokers = st.jokers
      .map(sanitizeJoker)
      .filter((j): j is JokerInstance => j !== null);
    const shopItems = Array.isArray(st.shopItems)
      ? st.shopItems
          .map(sanitizeShopItem)
          .filter((it): it is ShopItem => it !== null)
      : [];

    const phase = st.phase === "shop" ? "shop" : "play";
    if (phase === "play" && hand.length === 0 && deck.length === 0) {
      return null;
    }

    const levels = {} as Record<HandType, number>;
    for (const h of HAND_ORDER) {
      const lv = st.levels[h];
      levels[h] =
        typeof lv === "number" && Number.isInteger(lv) && lv >= 1 ? lv : 1;
    }

    const prefs = loadPrefs();
    const bossPerson = bossById(st.bossPersonId);
    const boss =
      st.boss &&
      typeof st.boss === "object" &&
      typeof st.boss.suit === "string" &&
      VALID_SUITS.has(st.boss.suit) &&
      typeof st.boss.label === "string"
        ? { suit: st.boss.suit as SuitId, label: st.boss.label }
        : null;

    const restored: GameState = {
      ante: st.ante,
      blindIdx: st.blindIdx,
      money: Math.max(0, Math.floor(st.money)),
      deck,
      hand,
      discardPile,
      roundScore:
        typeof st.roundScore === "number" && Number.isFinite(st.roundScore)
          ? Math.max(0, st.roundScore)
          : 0,
      handsLeft:
        typeof st.handsLeft === "number" && Number.isFinite(st.handsLeft)
          ? Math.max(0, Math.floor(st.handsLeft))
          : 4,
      discardsLeft:
        typeof st.discardsLeft === "number" && Number.isFinite(st.discardsLeft)
          ? Math.max(0, Math.floor(st.discardsLeft))
          : 3,
      handsPlayed:
        typeof st.handsPlayed === "number" && Number.isFinite(st.handsPlayed)
          ? Math.max(0, Math.floor(st.handsPlayed))
          : 0,
      blindHands:
        typeof st.blindHands === "number" && Number.isFinite(st.blindHands)
          ? Math.max(0, Math.floor(st.blindHands))
          : 0,
      jokers,
      levels,
      best:
        typeof st.best === "number" && Number.isFinite(st.best)
          ? Math.max(0, st.best)
          : 0,
      sound: typeof st.sound === "boolean" ? st.sound : prefs.sound,
      bonusHands:
        typeof st.bonusHands === "number" && Number.isFinite(st.bonusHands)
          ? Math.max(0, Math.floor(st.bonusHands))
          : 0,
      bonusDiscards:
        typeof st.bonusDiscards === "number" &&
        Number.isFinite(st.bonusDiscards)
          ? Math.max(0, Math.floor(st.bonusDiscards))
          : 0,
      vouchers:
        st.vouchers && typeof st.vouchers === "object" ? st.vouchers : {},
      shopItems,
      packCut: !!st.packCut,
      packPaid: !!st.packPaid,
      packRevealed:
        typeof st.packRevealed === "number" && Number.isFinite(st.packRevealed)
          ? Math.max(0, Math.floor(st.packRevealed))
          : 0,
      starterPack: !!st.starterPack,
      phase,
      boss,
      bossPerson,
      seenVarietyBosses: Array.isArray(st.seenVarietyBosses)
        ? st.seenVarietyBosses.filter((x): x is string => typeof x === "string")
        : [],
      over: false,
      won: false,
      dealing: false,
    };

    return restored;
  } catch {
    return null;
  }
}
