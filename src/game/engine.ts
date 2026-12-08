import {
  ALL_ART_SHEETS,
  ART,
  ART_ALT,
  artStyle,
  BLINDS,
  BOSS_DEBUFFS,
  bossForAnte,
  cardChips,
  editionOf,
  EditionKey,
  EDITIONS,
  ENHANCEMENTS,
  enhancementOf,
  GameState,
  HAND_ORDER,
  HAND_SIZE,
  HANDS,
  HandType,
  ic,
  jokerArt,
  jokerById,
  JokerDef,
  JOKERS,
  MAX_JOKERS,
  PACK_PRICE,
  PlayingCard,
  rankLabel,
  RAR_W,
  Rarity,
  rollEdition,
  rollEnhancement,
  ScoreContext,
  suitIdx,
  suitOf,
  SUITS,
  targetFor,
  TUT_STEPS,
  VOUCHERS,
} from "./data";
import {
  clearSavedRun,
  loadPrefs,
  loadRun,
  savePrefs,
  saveRun,
} from "./storage";

interface EvalResult {
  type: HandType;
  name: string;
  level: number;
  chips: number;
  mult: number;
  scoring: PlayingCard[];
}

interface PreviewResult extends ScoreContext {
  total: number;
  fired: string[];
  ev: EvalResult;
}

interface NextBlindInfo {
  ante: number;
  blindIdx: number;
  name: string;
  shortLabel: string;
  target: number;
}

export function initCellatro(): () => void {
  let S: GameState;
  let AC: AudioContext | null = null;
  let dealToken = 0;
  let introTimer: number | null = null;
  let introStartedAt = 0;
  let introSkipHandler: (() => void) | null = null;
  let revealBusy = false;
  let artPreloaded = false;
  let tutIdx = 0;
  let victoryTimer: number | null = null;
  let destroyed = false;

  const cleanups: Array<() => void> = [];

  function $(id: string): HTMLElement | null {
    return document.getElementById(id);
  }

  function on<K extends keyof HTMLElementEventMap>(
    el: HTMLElement | null,
    type: K,
    handler: (ev: HTMLElementEventMap[K]) => void
  ): void {
    if (!el) return;
    el.addEventListener(type, handler as EventListener);
    cleanups.push(() => el.removeEventListener(type, handler as EventListener));
  }

  function money(n: number): string {
    return "$" + n;
  }

  function shuffle<T>(a: T[]): void {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
  }

  function target(): number {
    return targetFor(S.ante, S.blindIdx);
  }

  function isAssetAuditActive(): boolean {
    return !!(S && S.bossPerson && S.bossPerson.id === "reck_staggs");
  }

  function nextBlindMeta(): NextBlindInfo | null {
    if (S.ante === 8 && S.blindIdx === 2) return null;
    const nextAnte = S.blindIdx === 2 ? S.ante + 1 : S.ante;
    const nextIdx = S.blindIdx === 2 ? 0 : S.blindIdx + 1;
    const baseName = BLINDS[nextIdx].name;
    const shortLabel =
      nextAnte !== S.ante
        ? "Ante " + nextAnte + " " + baseName.replace(" Blind", "")
        : baseName;
    return {
      ante: nextAnte,
      blindIdx: nextIdx,
      name: "Ante " + nextAnte + " · " + baseName,
      shortLabel,
      target: targetFor(nextAnte, nextIdx),
    };
  }

  function persist(): void {
    if (!S) return;
    saveRun(S);
  }

  /* ================= sound ================= */
  function beep(
    f: number,
    d?: number,
    type?: OscillatorType,
    v?: number,
    when?: number
  ): void {
    if (!S || !S.sound) return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AC) AC = new AudioCtx();
      if (AC.state === "suspended") AC.resume();
      const t = AC.currentTime + (when || 0);
      const o = AC.createOscillator();
      const g = AC.createGain();
      o.type = type || "triangle";
      o.frequency.value = f;
      g.gain.setValueAtTime(v || 0.06, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + (d || 0.1));
      o.connect(g);
      g.connect(AC.destination);
      o.start(t);
      o.stop(t + (d || 0.1) + 0.02);
    } catch {
      // Ignore audio errors
    }
  }
  function sndPlay(): void {
    [392, 523, 659].forEach((f, i) => beep(f, 0.1, "triangle", 0.05, i * 0.06));
  }
  function sndWin(): void {
    [523, 659, 784, 1046, 1318].forEach((f, i) =>
      beep(f, 0.16, "triangle", 0.06, i * 0.09)
    );
  }
  function sndLose(): void {
    [330, 262, 196].forEach((f, i) => beep(f, 0.18, "sine", 0.06, i * 0.12));
  }
  function sndClick(): void {
    beep(560, 0.05, "square", 0.025, 0);
  }

  /* ================= deck & run lifecycle ================= */
  function buildDeck(): void {
    S.deck = [];
    SUITS.forEach((s) => {
      for (let r = 2; r <= 14; r++) {
        S.deck.push({
          rank: r,
          suit: s.id,
          edition: rollEdition(),
          enh: rollEnhancement(),
          alt: Math.random() < 0.45 ? 1 : 0,
          id: Math.random().toString(36).slice(2) + r + s.id,
        });
      }
    });
    shuffle(S.deck);
  }

  function draw(n: number): void {
    for (let i = 0; i < n && S.deck.length; i++) {
      const card = S.deck.pop();
      if (card) S.hand.push(card);
    }
  }

  function syncSoundButton(): void {
    const sb = $("soundBtn");
    if (!sb) return;
    sb.textContent = S.sound ? "Sound On" : "Sound Off";
    sb.setAttribute("aria-pressed", S.sound ? "true" : "false");
  }

  function newRun(): void {
    if (victoryTimer !== null) {
      window.clearTimeout(victoryTimer);
      victoryTimer = null;
    }
    closeInspector();
    clearSavedRun();
    const prefs = loadPrefs();
    const levels = {} as Record<HandType, number>;
    HAND_ORDER.forEach((h) => {
      levels[h] = 1;
    });
    S = {
      ante: 1,
      blindIdx: 0,
      money: 10,
      deck: [],
      hand: [],
      discardPile: [],
      roundScore: 0,
      handsLeft: 4,
      discardsLeft: 3,
      handsPlayed: 0,
      blindHands: 0,
      jokers: [],
      levels,
      best: 0,
      sound: prefs.sound,
      bonusHands: 0,
      bonusDiscards: 0,
      vouchers: {},
      shopItems: [],
      packCut: false,
      packPaid: false,
      packRevealed: 0,
      starterPack: false,
      phase: "play",
      boss: null,
      bossPerson: null,
      seenVarietyBosses: [],
      over: false,
      won: false,
      dealing: false,
    };
    syncSoundButton();
    buildDeck();
    startBlind(false);
    genShop(true, true);
    preloadPackArt();
    persist();
    log(
      "New run — your first pack is <b>free</b>. Cut it open and buy any cards you want with your $10, or open it later."
    );
    openPackCutscene();
  }

  function startBlind(showHand = false): void {
    S.roundScore = 0;
    S.handsLeft = 4 + (S.bonusHands || 0);
    S.discardsLeft = 3 + (S.bonusDiscards || 0);
    S.phase = "play";
    S.bossPerson =
      S.blindIdx === 2 ? bossForAnte(S.ante, S.seenVarietyBosses) : null;
    if (
      S.bossPerson &&
      S.bossPerson.variety &&
      !S.seenVarietyBosses.includes(S.bossPerson.id)
    ) {
      S.seenVarietyBosses.push(S.bossPerson.id);
    }
    S.blindHands = 0;
    S.boss = !S.bossPerson
      ? null
      : S.bossPerson.id === "angry"
        ? {
            suit: "SURVEY",
            label:
              "Survey cards are debuffed and score no chips this blind — he refuses the survey.",
          }
        : S.bossPerson.id === "reck_staggs"
          ? {
              suit: "ACC",
              label:
                "Accessories are locked down for inventory audit and score 0 Chips this blind.",
            }
          : BOSS_DEBUFFS[(S.ante - 1) % BOSS_DEBUFFS.length];
    if (S.bossPerson) {
      S.handsLeft = Math.max(1, S.handsLeft + (S.bossPerson.handsDelta || 0));
      S.discardsLeft = Math.max(
        0,
        S.discardsLeft + (S.bossPerson.discDelta || 0)
      );
    }
    buildDeck();
    S.hand = [];
    draw(HAND_SIZE);
    closeShop();
    renderAll();
    persist();
    if (S.bossPerson && S.boss) {
      const roleTag =
        S.bossPerson.id === "reck_staggs" ? " (Asset Protection)" : "";
      log(
        "Boss Blind · <b>" +
          S.bossPerson.name +
          roleTag +
          "</b> · " +
          S.bossPerson.move +
          ". " +
          S.boss.label +
          (S.bossPerson.extra ? " <b>" + S.bossPerson.extra + ".</b>" : "") +
          " Target: <b>" +
          target().toLocaleString() +
          "</b>."
      );
    } else {
      log(
        "Ante " +
          S.ante +
          " · " +
          BLINDS[S.blindIdx].name +
          " · Target: <b>" +
          target().toLocaleString() +
          "</b>."
      );
    }
    if (showHand) scrollToTopOfTable();
    playDealAnimation();
  }

  function scrollToTopOfTable(): void {
    const html = document.documentElement;
    const prev = html.style.scrollBehavior;
    html.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);
    html.style.scrollBehavior = prev;
  }

  function playDealAnimation(): void {
    const cards = Array.from(
      document.querySelectorAll<HTMLElement>(".scard")
    );
    if (!cards.length) return;
    let reduced = false;
    try {
      reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch {
      reduced = false;
    }
    if (reduced) {
      S.dealing = false;
      renderPreview();
      return;
    }
    const myToken = ++dealToken;
    S.dealing = true;
    renderPreview();
    cards.forEach((el, i) => {
      el.classList.add("deal-in");
      el.style.animationDelay = i * 75 + "ms";
      window.setTimeout(() => {
        if (!destroyed && dealToken === myToken) {
          beep(520 + i * 45, 0.05, "triangle", 0.028, 0);
        }
      }, i * 75);
    });
    window.setTimeout(() => {
      if (destroyed || dealToken !== myToken) return;
      cards.forEach((el) => {
        el.classList.remove("deal-in");
        el.style.animationDelay = "";
      });
      S.dealing = false;
      renderPreview();
    }, cards.length * 75 + 520);
  }

  /* ================= hand evaluation ================= */
  function evaluate(cards: PlayingCard[]): EvalResult | null {
    if (!cards.length) return null;
    const byRank: Record<number, PlayingCard[]> = {};
    cards.forEach((c) => {
      (byRank[c.rank] = byRank[c.rank] || []).push(c);
    });
    const groups = Object.keys(byRank)
      .map((k) => byRank[Number(k)])
      .sort((a, b) => b.length - a.length || b[0].rank - a[0].rank);

    const bySuit: Record<string, PlayingCard[]> = {};
    cards.forEach((c) => {
      (bySuit[c.suit] = bySuit[c.suit] || []).push(c);
    });
    const suitGroups = Object.keys(bySuit)
      .map((k) => bySuit[k])
      .sort((a, b) => b.length - a.length || b[0].rank - a[0].rank);

    const audited = isAssetAuditActive();
    const wilds = audited ? [] : cards.filter((c) => c.enh === "wild");
    const nwGroups = suitGroups
      .map((g) => g.filter((c) => audited || c.enh !== "wild"))
      .filter((g) => g.length > 0)
      .sort((a, b) => b.length - a.length || b[0].rank - a[0].rank);
    const bestNW = nwGroups.length ? nwGroups[0] : [];
    const effGroup = bestNW.concat(wilds);
    const maxSuit = Math.min(cards.length, effGroup.length);
    const isFlush = cards.length === 5 && maxSuit === 5;
    let isSplitFlush = false;
    if (cards.length === 5 && !isFlush) {
      if (!wilds.length) {
        isSplitFlush =
          suitGroups.length === 2 &&
          suitGroups[0].length === 3 &&
          suitGroups[1].length === 2;
      } else if (nwGroups.length === 2) {
        const ga = nwGroups[0].length;
        const gb = nwGroups[1].length;
        isSplitFlush = ga + wilds.length >= 3 && gb + wilds.length >= 2;
      }
    }

    const uniq = Object.keys(byRank)
      .map(Number)
      .sort((a, b) => a - b);
    let isStraight = false;
    if (cards.length === 5 && uniq.length === 5) {
      if (uniq[4] - uniq[0] === 4) isStraight = true;
      if (uniq.join() === "2,3,4,5,14") isStraight = true;
    }

    let type: HandType = "high";
    let scoring: PlayingCard[] = [];
    if (groups[0].length === 5 && isFlush) {
      type = "flushfive";
      scoring = cards.slice();
    } else if (groups[0].length === 5) {
      type = "five";
      scoring = groups[0].slice();
    } else if (isStraight && isFlush) {
      type = "strflush";
      scoring = cards.slice();
    } else if (groups[0].length === 4) {
      type = "four";
      scoring = groups[0].slice();
    } else if (isSplitFlush) {
      type = "splitflush";
      scoring = cards.slice();
    } else if (groups[0].length === 3 && groups[1] && groups[1].length === 2) {
      type = "full";
      scoring = cards.slice();
    } else if (isFlush) {
      type = "flush";
      scoring = cards.slice();
    } else if (isStraight) {
      type = "straight";
      scoring = cards.slice();
    } else if (maxSuit === 4) {
      type = "flushfour";
      scoring = effGroup.slice(0, 4);
    } else if (groups[0].length === 3) {
      type = "trips";
      scoring = groups[0].slice();
    } else if (groups[0].length === 2 && groups[1] && groups[1].length === 2) {
      type = "twopair";
      scoring = groups[0].concat(groups[1]);
    } else if (maxSuit === 3) {
      type = "flushthree";
      scoring = effGroup.slice(0, 3);
    } else if (groups[0].length === 2) {
      type = "pair";
      scoring = groups[0].slice();
    } else {
      type = "high";
      scoring = [groups.slice().sort((a, b) => b[0].rank - a[0].rank)[0][0]];
    }

    const lv = S.levels[type];
    const base = HANDS[type];
    return {
      type,
      name: base.name,
      level: lv,
      chips: base.chips + base.dChips * (lv - 1),
      mult: base.mult + base.dMult * (lv - 1),
      scoring,
    };
  }

  function selected(): PlayingCard[] {
    return S.hand.filter((c) => c.sel);
  }

  function preview(): PreviewResult | null {
    const sel = selected();
    if (!sel.length) return null;
    const ev = evaluate(sel);
    if (!ev) return null;

    const apAudit = isAssetAuditActive();
    const ctx: ScoreContext = {
      chips: ev.chips,
      mult: ev.mult,
      xmult: 1,
      notes: [],
      earn: 0,
      scoring: ev.scoring,
      handType: ev.type,
      discardsLeft: S.discardsLeft,
      handsLeft: S.handsLeft,
      money: S.money,
      handsPlayed: S.handsPlayed + 1,
      blindHand: (S.blindHands || 0) + 1,
      selected: sel,
      cardsLeft: S.hand.length - sel.length,
      discardsUsed: Math.max(0, 3 + (S.bonusDiscards || 0) - S.discardsLeft),
      bossSuit: S.boss ? S.boss.suit : null,
      angryBoss: !!(S.bossPerson && S.bossPerson.id === "angry"),
      apAudit,
    };

    let edChips = 0;
    let edMult = 0;
    let edEarn = 0;
    let enChips = 0;
    let enMult = 0;
    let enEarn = 0;
    let enX = 1;
    const enNames: string[] = [];
    let auditedCardCount = 0;

    ev.scoring.forEach((c) => {
      if (S.boss && c.suit === S.boss.suit) return;
      ctx.chips += cardChips(c);
      if (apAudit) {
        if (c.edition || c.enh) auditedCardCount++;
        return;
      }
      const ed = editionOf(c.edition);
      if (ed) {
        ctx.chips += ed.cardChips;
        ctx.mult += ed.cardMult;
        ctx.earn += ed.cardEarn;
        edChips += ed.cardChips;
        edMult += ed.cardMult;
        edEarn += ed.cardEarn;
      }
      const en = enhancementOf(c.enh);
      if (en) {
        ctx.chips += en.chips;
        ctx.mult += en.mult;
        ctx.earn += en.earn;
        enChips += en.chips;
        enMult += en.mult;
        enEarn += en.earn;
        if (en.xmult !== 1) enX *= en.xmult;
        if (!enNames.includes(en.name)) enNames.push(en.name);
      }
    });

    if (apAudit && auditedCardCount > 0) {
      ctx.notes.push(
        "Reck Staggs AP audited " +
          auditedCardCount +
          " shiny/marked card" +
          (auditedCardCount > 1 ? "s" : "")
      );
    }
    if (enX !== 1) ctx.xmult *= enX;
    if (edChips || edMult || edEarn) {
      const ep: string[] = [];
      if (edChips) ep.push("+" + edChips + " Chips");
      if (edMult) ep.push("+" + edMult + " Mult");
      if (edEarn) ep.push("+$" + edEarn);
      ctx.notes.push("Editions " + ep.join(", "));
    }
    if (enChips || enMult || enEarn || enX !== 1 || enNames.includes("Wild")) {
      const np: string[] = [];
      if (enChips) np.push("+" + enChips + " Chips");
      if (enMult) np.push("+" + enMult + " Mult");
      if (enX !== 1) np.push("×" + enX + " Mult");
      if (enEarn) np.push("+$" + enEarn);
      ctx.notes.push(
        (enNames.join(" + ") || "Enhanced") +
          (np.length ? " " + np.join(", ") : "")
      );
    }

    const fired: string[] = [];
    S.jokers.forEach((inst) => {
      const j = jokerById(inst.id);
      if (!j) return;
      const before =
        ctx.chips + "|" + ctx.mult + "|" + ctx.xmult + "|" + ctx.earn;
      j.fx(ctx);
      const ed2 = editionOf(inst.edition);
      if (ed2 && (ed2.jChips || ed2.jMult || ed2.jEarn)) {
        ctx.chips += ed2.jChips;
        ctx.mult += ed2.jMult;
        ctx.earn += ed2.jEarn;
        const jp: string[] = [];
        if (ed2.jChips) jp.push("+" + ed2.jChips + " Chips");
        if (ed2.jMult) jp.push("+" + ed2.jMult + " Mult");
        if (ed2.jEarn) jp.push("+$" + ed2.jEarn);
        ctx.notes.push(j.name + " " + jp.join(", "));
      }
      if (
        before !==
        ctx.chips + "|" + ctx.mult + "|" + ctx.xmult + "|" + ctx.earn
      ) {
        fired.push(inst.id);
      }
    });

    if (ctx.angryBoss && ctx.earn > 0) {
      ctx.notes.push("Angry Customer blocked +$" + ctx.earn);
      ctx.earn = 0;
    }

    const finalMult = Math.max(1, Math.round(ctx.mult * ctx.xmult));
    return {
      ...ctx,
      mult: finalMult,
      total: ctx.chips * finalMult,
      fired,
      ev,
    };
  }

  /* ================= reference modal rendering ================= */
  function renderReferenceContent(): void {
    const fx: Record<string, string> = {
      bonus: "+25 Chips",
      mult: "+5 Mult",
      wild: "any category",
      glass: "×1.5 Mult",
      gold: "earns $2",
    };
    const enhEl = $("enhKey");
    if (enhEl) {
      enhEl.innerHTML = (
        Object.keys(ENHANCEMENTS) as Array<keyof typeof ENHANCEMENTS>
      )
        .map((k) => {
          const e = ENHANCEMENTS[k];
          return (
            '<span class="ek-chip" style="background:' +
            e.color +
            '">' +
            ic(e.icon, 12) +
            "<b>" +
            e.name.toUpperCase() +
            "</b> " +
            fx[k] +
            "</span>"
          );
        })
        .join("");
    }

    const finEl = $("finishGrid");
    if (finEl) {
      finEl.innerHTML = (Object.keys(EDITIONS) as EditionKey[])
        .map((k) => {
          const ed = EDITIONS[k];
          const cardParts: string[] = [];
          if (ed.cardChips) cardParts.push("+" + ed.cardChips + " Chips");
          if (ed.cardMult) cardParts.push("+" + ed.cardMult + " Mult");
          if (ed.cardEarn) cardParts.push("+$" + ed.cardEarn);
          const jParts: string[] = [];
          if (ed.jChips) jParts.push("+" + ed.jChips + " Chips");
          if (ed.jMult) jParts.push("+" + ed.jMult + " Mult");
          if (ed.jEarn) jParts.push("+$" + ed.jEarn);
          return (
            '<div class="finish-tile"><b>' +
            ed.name +
            "</b><span>Deck: " +
            cardParts.join(", ") +
            " · Team: " +
            jParts.join(", ") +
            "</span></div>"
          );
        })
        .join("");
    }

    renderHandsTable();
  }

  function openRefModal(tab: "hands" | "marks" | "rules" = "hands"): void {
    selectRefTab(tab);
    $("refOverlay")?.classList.add("show");
  }

  function closeRefModal(): void {
    $("refOverlay")?.classList.remove("show");
  }

  function selectRefTab(tab: string): void {
    document
      .querySelectorAll<HTMLButtonElement>("[data-ref-tab]")
      .forEach((btn) => {
        const active = btn.getAttribute("data-ref-tab") === tab;
        btn.classList.toggle("on", active);
        btn.setAttribute("aria-selected", active ? "true" : "false");
      });
    document.querySelectorAll<HTMLElement>("[data-ref-pane]").forEach((p) => {
      p.classList.toggle("on", p.getAttribute("data-ref-pane") === tab);
    });
  }

  /* ================= active card inspector ================= */
  function openInspector(idx: number): void {
    const inst = S.jokers[idx];
    if (!inst) return;
    const j = jokerById(inst.id);
    if (!j) return;
    const sellFor = Math.ceil((inst.price || j.price) / 2);
    const ed = editionOf(inst.edition);
    let edNote = "";
    if (ed) {
      const jp: string[] = [];
      if (ed.jChips) jp.push("+" + ed.jChips + " Chips");
      if (ed.jMult) jp.push("+" + ed.jMult + " Mult");
      if (ed.jEarn) jp.push("+$" + ed.jEarn);
      edNote =
        '<div class="ins-ed">' +
        ed.name +
        " Finish · " +
        jp.join(", ") +
        " every hand</div>";
    }
    const host = $("inspectCard");
    if (!host) return;
    host.innerHTML =
      fullArtCard(j, { edition: inst.edition }) +
      edNote +
      '<div class="ins-actions">' +
      '<button class="bbtn play sm" type="button" id="insSellBtn">Sell · ' +
      money(sellFor) +
      "</button>" +
      '<button class="bbtn disc sm" type="button" id="insCloseBtn">Close</button>' +
      "</div>";
    $("inspectOverlay")?.classList.add("show");
    $("insSellBtn")?.addEventListener("click", () => {
      closeInspector();
      sellJoker(idx);
    });
    $("insCloseBtn")?.addEventListener("click", closeInspector);
  }

  function closeInspector(): void {
    $("inspectOverlay")?.classList.remove("show");
  }

  /* ================= main table rendering ================= */
  function jokerLabel(j: JokerDef): string {
    return j.role;
  }

  function fullArtCard(
    j: JokerDef,
    extra?: {
      edition?: EditionKey | null;
      cls?: string;
      attr?: string;
      bar?: string;
      compact?: boolean;
    }
  ): string {
    const ed = extra ? editionOf(extra.edition) : null;
    return (
      '<div class="jcard ' +
      j.rar +
      (j.method ? " method" : "") +
      (ed && extra?.edition ? " ed-" + extra.edition : "") +
      (extra && extra.cls ? " " + extra.cls : "") +
      '" ' +
      (extra && extra.attr ? extra.attr : "") +
      ">" +
      '<div class="j-art" style="' +
      artStyle(jokerArt(j)) +
      '"></div>' +
      (ed ? '<span class="j-fx"></span>' : "") +
      '<div class="j-banner"><h3>' +
      j.name +
      "</h3></div>" +
      '<div class="j-info"><div class="j-meta"><span class="tier-l">' +
      jokerLabel(j) +
      '</span><span class="rar">' +
      j.rar +
      "</span>" +
      (extra && extra.compact
        ? '<span class="j-tap-hint">Tap</span>'
        : "") +
      "</div><p>" +
      j.text +
      "</p>" +
      (extra && extra.bar ? extra.bar : "") +
      "</div></div>"
    );
  }

  function renderAll(): void {
    const felt = $("felt");
    if (felt) {
      felt.classList.toggle("in-shop-mode", S.phase === "shop" && !S.over);
    }

    const rbAnte = $("rbAnte");
    if (rbAnte) rbAnte.textContent = S.ante + "/8";
    const rbMoney = $("rbMoney");
    if (rbMoney) rbMoney.textContent = money(S.money);
    const rbBest = $("rbBest");
    if (rbBest) rbBest.textContent = S.best.toLocaleString();
    const rbDeck = $("rbDeck");
    if (rbDeck) rbDeck.textContent = String(S.deck.length + S.hand.length);

    const blindAnte = $("blindAnte");
    if (blindAnte) {
      blindAnte.textContent =
        "Ante " +
        S.ante +
        (S.bossPerson
          ? S.bossPerson.variety
            ? " · Variety Boss"
            : " · Boss Blind"
          : " · " + (S.blindIdx + 1) + " of 3");
    }
    const blindName = $("blindName");
    if (blindName) {
      blindName.textContent = S.bossPerson
        ? S.bossPerson.name
        : BLINDS[S.blindIdx].name;
    }
    const blindRole = $("blindRole");
    if (blindRole) {
      if (S.bossPerson && S.bossPerson.title !== S.bossPerson.name) {
        blindRole.textContent = S.bossPerson.title;
        blindRole.classList.add("show");
      } else {
        blindRole.textContent = "";
        blindRole.classList.remove("show");
      }
    }
    const blindTarget = $("blindTarget");
    if (blindTarget) blindTarget.textContent = target().toLocaleString();
    const blindReward = $("blindReward");
    if (blindReward)
      blindReward.textContent = "+" + money(BLINDS[S.blindIdx].reward);

    const bb = $("bossBox");
    if (bb) {
      if (S.bossPerson && S.boss) {
        bb.innerHTML =
          "<b>" +
          S.bossPerson.move +
          ":</b> " +
          S.boss.label +
          (S.bossPerson.extra ? " <b>" + S.bossPerson.extra + ".</b>" : "");
        bb.classList.add("show");
      } else {
        bb.classList.remove("show");
        bb.textContent = "";
      }
    }

    const rs = $("roundScore");
    if (rs) rs.textContent = S.roundScore.toLocaleString();
    const pf = $("progFill");
    if (pf) {
      pf.style.width = Math.min(100, (S.roundScore / target()) * 100) + "%";
    }
    const hl = $("handsLeft");
    if (hl) hl.textContent = String(S.handsLeft);
    const dl = $("discLeft");
    if (dl) dl.textContent = String(S.discardsLeft);
    const dkl = $("deckLeft");
    if (dkl) dkl.textContent = String(S.deck.length);
    const jc = $("jokerCount");
    if (jc) jc.textContent = S.jokers.length + "/" + MAX_JOKERS;
    const jci = $("jokerCountInline");
    if (jci) jci.textContent = "(" + S.jokers.length + "/" + MAX_JOKERS + ")";

    let at = "";
    for (let a = 1; a <= 8; a++) {
      const done = a < S.ante || (S.won && a === 8);
      const now = !done && a === S.ante;
      at +=
        '<span class="ante-dot' +
        (done ? " done" : now ? " now" : "") +
        '">' +
        a +
        "</span>";
    }
    const anteTrack = $("anteTrack");
    if (anteTrack) anteTrack.innerHTML = at;

    renderJokers();
    renderHand();
    renderPreview();
    updateStarterBtn();
  }

  function renderJokers(): void {
    let html = "";
    S.jokers.forEach((inst, idx) => {
      const j = jokerById(inst.id);
      if (!j) return;
      html += fullArtCard(j, {
        edition: inst.edition,
        compact: true,
        attr:
          'data-joker="' +
          j.id +
          '" data-inspect="' +
          idx +
          '" role="button" tabindex="0" aria-label="' +
          j.name +
          ", " +
          j.text +
          ' Tap to inspect or sell"',
      });
    });
    for (let i = S.jokers.length; i < MAX_JOKERS; i++) {
      html += '<div class="jcard empty">Empty<br>slot</div>';
    }
    const jokersEl = $("jokers");
    if (!jokersEl) return;
    jokersEl.innerHTML = html;
    jokersEl.querySelectorAll<HTMLElement>("[data-inspect]").forEach((card) => {
      const open = () => {
        sndClick();
        openInspector(Number(card.getAttribute("data-inspect")));
      };
      card.addEventListener("click", open);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
    });
  }

  function refreshShopAndPack(): void {
    if (S.shopItems && S.shopItems.length) renderShop();
    const ov = $("packOverlay");
    if (ov && ov.classList.contains("show")) {
      const stage = $("packStage")?.getAttribute("data-stage") || null;
      if (stage === "done") {
        renderPackStage("done");
        return;
      }
      const w = document.querySelector(".cs-wallet b");
      if (w) w.textContent = money(S.money);
      const sl = document.querySelector(".cs-wallet .cs-slots");
      if (sl) sl.textContent = "Card slots " + S.jokers.length + "/" + MAX_JOKERS;
    }
  }

  function sellJoker(idx: number): void {
    const inst = S.jokers[idx];
    if (!inst) return;
    const j = jokerById(inst.id);
    if (!j) return;
    const sellFor = Math.ceil((inst.price || j.price) / 2);
    S.money += sellFor;
    S.jokers.splice(idx, 1);
    log("Sold <b>" + j.name + "</b> for " + money(sellFor) + ".");
    sndClick();
    renderAll();
    refreshShopAndPack();
    persist();
  }

  function renderHand(): void {
    const sorted = S.hand;
    const handEl = $("hand");
    if (!handEl) return;
    const apAudit = isAssetAuditActive();

    handEl.innerHTML = sorted
      .map((c, idx) => {
        const s = suitOf(c.suit);
        const debuffed = !!(S.boss && c.suit === S.boss.suit);
        const audited = apAudit && !debuffed && !!(c.edition || c.enh);
        const rl = rankLabel(c.rank);
        const isAce = c.rank === 14;
        const isFace = c.rank >= 11 && c.rank <= 13;
        const rot = ((idx - (sorted.length - 1) / 2) * 1.1).toFixed(1);
        const corner =
          '<span class="c-corner"><span class="c-rank">' +
          rl +
          '</span><span class="c-mini">' +
          ic(s.icon, 12) +
          "</span></span>";
        const cornerBr =
          '<span class="c-corner br" aria-hidden="true"><span class="c-rank">' +
          rl +
          '</span><span class="c-mini">' +
          ic(s.icon, 9) +
          "</span></span>";
        const ed = editionOf(c.edition);
        let edDesc = "";
        if (ed) {
          const parts: string[] = [];
          if (ed.cardChips) parts.push("plus " + ed.cardChips + " chips");
          if (ed.cardMult) parts.push("plus " + ed.cardMult + " mult");
          if (ed.cardEarn) parts.push("earns $" + ed.cardEarn);
          edDesc = ", shiny finish, " + parts.join(", ") + " when it scores";
        }
        const en = enhancementOf(c.enh);
        let enDesc = "";
        let enBadge = "";
        if (en) {
          const ep2: string[] = [];
          if (en.chips) ep2.push("plus " + en.chips + " chips");
          if (en.mult) ep2.push("plus " + en.mult + " mult");
          if (en.xmult !== 1) ep2.push("times " + en.xmult + " mult");
          if (en.earn) ep2.push("earns $" + en.earn);
          if (c.enh === "wild") ep2.push("counts as every category");
          enDesc =
            ", " + en.name + " card, " + ep2.join(", ") + " when it scores";
          enBadge =
            '<span class="c-enh" style="background:' +
            en.color +
            '" aria-hidden="true">' +
            ic(en.icon, 10) +
            "<span>" +
            en.name.toUpperCase() +
            "</span></span>";
        }

        return (
          '<button type="button" class="scard' +
          (c.sel ? " sel" : "") +
          (ed && c.edition ? " ed-" + c.edition : "") +
          (en && c.enh ? " enh-" + c.enh : "") +
          (debuffed ? " debuffed" : "") +
          (audited ? " audited" : "") +
          (isAce ? " ace" : "") +
          (isFace ? " face" : "") +
          '" style="--rot:' +
          rot +
          'deg" data-suit="' +
          c.suit +
          '" data-cid="' +
          c.id +
          '" aria-pressed="' +
          (c.sel ? "true" : "false") +
          '" aria-label="' +
          rl +
          " of " +
          s.name +
          ", " +
          cardChips(c) +
          " chips" +
          edDesc +
          enDesc +
          (debuffed ? ", debuffed in this blind, scores 0 Chips" : "") +
          (audited ? ", audited by Asset Protection, bonus inactive" : "") +
          '">' +
          '<span class="c-art" style="' +
          artStyle(c.alt ? ART_ALT[c.suit] : ART[c.suit]) +
          '"></span>' +
          (ed ? '<span class="c-fx"></span>' : "") +
          enBadge +
          corner +
          cornerBr +
          '<span class="c-picked">Picked</span>' +
          '<span class="c-stamp">Debuffed</span>' +
          '<span class="c-audit">AP Audited</span>' +
          '<span class="c-info"><span class="c-cat"><i>' +
          ic(s.icon, 11) +
          "</i>" +
          (s.label || s.name) +
          "</span>" +
          '<span class="c-foot"><span class="chips"><b>' +
          cardChips(c) +
          "</b> CHIPS</span></span></span></button>"
        );
      })
      .join("");

    handEl.querySelectorAll<HTMLButtonElement>(".scard").forEach((el) => {
      el.addEventListener("click", () => {
        if (S.phase !== "play" || S.dealing || S.over) return;
        const cid = el.getAttribute("data-cid");
        const c = S.hand.find((x) => x.id === cid);
        if (!c) return;
        if (!c.sel && selected().length >= 5) {
          log("You can play at most <b>5 cards</b>. Deselect one first.");
          return;
        }
        c.sel = !c.sel;
        sndClick();
        renderHand();
        renderPreview();
        persist();
      });
    });
  }

  function renderPreview(): void {
    const playBtn = $("playBtn") as HTMLButtonElement | null;
    const discBtn = $("discBtn") as HTMLButtonElement | null;
    const autoBtn = $("autoBtn") as HTMLButtonElement | null;
    const pillChips = $("pillChips");
    const pillMult = $("pillMult");
    const pillTotal = $("pillTotal");
    const handName = $("handName");
    const handSub = $("handSub");

    if (S.phase === "shop") {
      if (playBtn) playBtn.disabled = true;
      if (discBtn) discBtn.disabled = true;
      if (autoBtn) autoBtn.disabled = true;
      return;
    }

    const p = preview();
    if (!p) {
      if (pillChips) pillChips.textContent = "0";
      if (pillMult) pillMult.textContent = "0";
      if (pillTotal) pillTotal.textContent = "0";
      if (handName) {
        handName.textContent = S.won
          ? "All 8 Antes Cleared!"
          : "Select up to 5 cards";
      }
      if (handSub) {
        handSub.textContent = S.won
          ? "You beat the final Boss Blind!"
          : "Pick cards or tap Auto Select to see Chips × Mult.";
      }
      if (playBtn) playBtn.disabled = true;
      if (discBtn) {
        discBtn.disabled = !(
          selected().length &&
          S.discardsLeft > 0 &&
          S.phase === "play" &&
          !S.dealing &&
          !S.over
        );
      }
      if (autoBtn) autoBtn.disabled = S.phase !== "play" || !!S.dealing || S.over;
      return;
    }

    if (pillChips) pillChips.textContent = String(p.chips);
    if (pillMult) pillMult.textContent = String(p.mult);
    if (pillTotal) pillTotal.textContent = p.total.toLocaleString();
    if (handName) handName.textContent = p.ev.name;
    const bits = ["Base " + p.ev.chips + " × " + p.ev.mult];
    if (p.notes.length) bits.push(p.notes.join(" · "));
    if (S.boss) {
      bits.push("Boss: " + S.boss.suit + " = 0 Chips");
    }
    if (handSub) handSub.innerHTML = bits.join(" — ");

    const ids: Record<string, number> = {};
    p.ev.scoring.forEach((c) => {
      ids[c.id] = 1;
    });
    document.querySelectorAll<HTMLElement>(".scard").forEach((el) => {
      const cid = el.getAttribute("data-cid");
      if (cid && ids[cid] && el.classList.contains("sel")) {
        el.classList.add("scoring");
      }
    });

    if (playBtn) playBtn.disabled = S.phase !== "play" || !!S.dealing || S.over;
    if (discBtn) {
      discBtn.disabled = !(
        S.discardsLeft > 0 &&
        S.phase === "play" &&
        !S.dealing &&
        !S.over
      );
    }
    if (autoBtn) autoBtn.disabled = S.phase !== "play" || !!S.dealing || S.over;
  }

  function renderHandsTable(): void {
    const el = $("handsTable");
    if (!el) return;
    el.innerHTML = HAND_ORDER.map((k) => {
      const h = HANDS[k];
      return (
        '<div class="htile"><div><b>' +
        h.name +
        "</b><small>" +
        h.ex +
        "</small></div>" +
        '<div class="sc"><span class="c">' +
        h.chips +
        ' Chips</span><br><span class="m">× ' +
        h.mult +
        " Mult</span></div></div>"
      );
    }).join("");
  }

  function log(html: string): void {
    const el = $("log");
    if (el) el.innerHTML = html;
  }

  /* ================= actions ================= */
  function playHand(): void {
    const p = preview();
    if (!p || S.phase !== "play" || S.dealing || S.over) return;
    sndPlay();
    p.fired.forEach((id) => {
      const el = document.querySelector('[data-joker="' + id + '"]');
      if (el) el.classList.add("triggered");
    });
    const felt = $("felt");
    if (felt) {
      const fl = document.createElement("div");
      fl.className = "float-score";
      fl.textContent = "+" + p.total.toLocaleString();
      fl.style.left = 38 + Math.random() * 22 + "%";
      fl.style.top = "42%";
      felt.appendChild(fl);
      window.setTimeout(() => {
        if (fl.parentNode) fl.parentNode.removeChild(fl);
      }, 1450);
    }

    S.roundScore += p.total;
    S.best = Math.max(S.best, p.total);
    S.handsLeft--;
    S.handsPlayed++;
    S.blindHands = (S.blindHands || 0) + 1;
    const earned = p.earn || 0;
    if (earned > 0) S.money += earned;

    const playedIds: Record<string, number> = {};
    selected().forEach((c) => {
      playedIds[c.id] = 1;
    });
    S.hand = S.hand.filter((c) => !playedIds[c.id]);
    S.hand.forEach((c) => {
      c.sel = false;
    });
    draw(Math.min(HAND_SIZE - S.hand.length, 8));

    log(
      '<span class="good">' +
        p.ev.name +
        " scored " +
        p.total.toLocaleString() +
        "</span>" +
        (earned > 0
          ? ' — <span class="good">earned ' +
            money(earned) +
            "</span> from your cards."
          : "") +
        (p.notes.length ? " — " + p.notes.join(" · ") + "." : ".")
    );

    if (S.roundScore >= target()) {
      winBlind();
      return;
    }
    if (S.handsLeft <= 0) {
      gameOver(false);
      return;
    }
    renderAll();
    persist();
  }

  function discardSel(): void {
    const sel = selected();
    if (
      !sel.length ||
      S.discardsLeft <= 0 ||
      S.phase !== "play" ||
      S.dealing ||
      S.over
    ) {
      return;
    }
    const ids: Record<string, number> = {};
    sel.forEach((c) => {
      ids[c.id] = 1;
    });
    S.hand = S.hand.filter((c) => !ids[c.id]);
    S.discardsLeft--;
    draw(sel.length);
    S.hand.forEach((c) => {
      c.sel = false;
    });
    sndClick();
    log("Discarded " + sel.length + " — drew fresh cards.");
    renderAll();
    persist();
  }

  function winBlind(): void {
    const interest = Math.min(5, Math.floor(S.money / 5));
    const payout = BLINDS[S.blindIdx].reward + S.handsLeft + interest;
    S.money += payout;
    sndWin();

    if (S.ante === 8 && S.blindIdx === 2) {
      S.over = true;
      S.won = true;
      clearSavedRun();
      closeShop();
      renderAll();
      log(
        '<span class="good">Final Boss defeated!</span> +' +
          money(payout) +
          " payout. <b>You cleared all 8 antes and won Cellatro!</b>"
      );
      victoryTimer = window.setTimeout(() => {
        victoryTimer = null;
        if (!destroyed && S.over && S.won) {
          showEndOverlay(true);
        }
      }, 450);
      return;
    }

    S.phase = "shop";
    genShop();
    $("shop")?.classList.add("show");
    renderAll();
    persist();
    openPackCutscene();
  }

  function nextBlind(): void {
    closeShop();
    if (S.blindIdx === 2) {
      if (S.ante === 8) {
        gameOver(true);
        return;
      }
      S.ante++;
      S.blindIdx = 0;
    } else {
      S.blindIdx++;
    }
    startBlind(true);
  }

  function closeShop(): void {
    $("shop")?.classList.remove("show");
    $("felt")?.classList.remove("in-shop-mode");
    closePackCutscene();
  }

  function showEndOverlay(won: boolean): void {
    const ovCard = document.querySelector("#overlay .ov-card");
    if (ovCard) ovCard.classList.toggle("victory", won);
    const ovBadge = $("ovBadge");
    if (ovBadge) ovBadge.innerHTML = ic("trophy", 32);
    const ovTitle = $("ovTitle");
    if (ovTitle) {
      ovTitle.innerHTML = won ? "You <span>Won!</span>" : "Run <span>Over</span>";
    }
    const ovText = $("ovText");
    if (ovText) {
      const finalBossName = S.bossPerson ? S.bossPerson.name : "the Final Boss";
      ovText.textContent = won
        ? "Victory! You defeated " +
          finalBossName +
          " on Ante 8 and cleared every blind in Cellatro."
        : "The run ended in Ante " +
          S.ante +
          " · " +
          (S.bossPerson ? S.bossPerson.name : BLINDS[S.blindIdx].name) +
          ". Final score for that blind: " +
          S.roundScore.toLocaleString() +
          " of " +
          target().toLocaleString() +
          ". Start a new run to play again with a new deck.";
    }
    const ovStats = $("ovStats");
    if (ovStats) {
      ovStats.innerHTML =
        "<span>" +
        (won ? "8/8 Antes Cleared" : "Reached Ante " + S.ante) +
        "</span><span>Best hand " +
        S.best.toLocaleString() +
        "</span><span>Hands played " +
        S.handsPlayed +
        "</span><span>" +
        (won ? "Final cash " : "Money left ") +
        money(S.money) +
        "</span>";
    }
    $("overlay")?.classList.add("show");
  }

  function gameOver(won: boolean): void {
    S.over = true;
    S.won = won;
    clearSavedRun();
    if (won) sndWin();
    else sndLose();
    renderAll();
    showEndOverlay(won);
  }

  /* ================= shop ================= */
  function rollRarity(): Rarity {
    const r = Math.random() * 100;
    let acc = 0;
    for (const k of Object.keys(RAR_W) as Rarity[]) {
      acc += RAR_W[k];
      if (r < acc) return k;
    }
    return "common";
  }

  function packIsFree(): boolean {
    return !!(S.vouchers && S.vouchers["reroll-pass"]);
  }

  function packCost(): number {
    return packIsFree() ? 0 : PACK_PRICE;
  }

  function artKeyFor(j: JokerDef): string {
    const a = jokerArt(j);
    return a ? a.img + "|" + a.pos : "id:" + j.id;
  }

  function genShop(prepaid = false, isStarter = false): void {
    S.shopItems = [];
    S.packCut = false;
    S.packRevealed = 0;
    S.packPaid = !!prepaid;
    S.starterPack = !!isStarter;
    const ownedIds: Record<string, number> = {};
    S.jokers.forEach((inst) => {
      ownedIds[inst.id] = 1;
    });
    const usedArt: Record<string, number> = {};
    const inPack = (j: JokerDef) => S.shopItems.some((s) => s.id === j.id);
    const artFree = (j: JokerDef) => !usedArt[artKeyFor(j)];

    let guard = 0;
    while (S.shopItems.length < 5 && guard++ < 200) {
      const rar = rollRarity();
      let pool = JOKERS.filter(
        (j) => j.rar === rar && !ownedIds[j.id] && !inPack(j) && artFree(j)
      );
      if (!pool.length) {
        pool = JOKERS.filter(
          (j) => !ownedIds[j.id] && !inPack(j) && artFree(j)
        );
      }
      if (!pool.length) {
        pool = JOKERS.filter((j) => !ownedIds[j.id] && !inPack(j));
      }
      if (!pool.length) break;
      const j = pool[Math.floor(Math.random() * pool.length)];
      usedArt[artKeyFor(j)] = 1;
      let edKey = rollEdition();
      if (
        !edKey &&
        (j.rar === "mythic" || j.rar === "legendary") &&
        Math.random() < 0.65
      ) {
        const shinyPool: EditionKey[] = [
          "holo",
          "prism",
          "cosmic",
          "rainbow",
          "gold",
          "super",
        ];
        edKey = shinyPool[Math.floor(Math.random() * shinyPool.length)];
      }
      const ed = editionOf(edKey);
      S.shopItems.push({
        kind: "joker",
        id: j.id,
        edition: edKey,
        price: j.price + (ed ? ed.priceAdd : 0),
        sold: false,
      });
    }
    renderShop();
  }

  function shopCardHtml(i: number): string {
    const it = S.shopItems[i];
    if (!it) return "";
    const j = jokerById(it.id);
    if (!j) return "";
    const full = S.jokers.length >= MAX_JOKERS;
    const afford = S.money >= it.price;
    const bar =
      '<div class="buybar"><button class="buy" type="button" data-buy="' +
      i +
      '" ' +
      (it.sold || full || !afford ? "disabled" : "") +
      ">" +
      (it.sold ? "Owned" : full ? "Slots full" : "Buy · " + money(it.price)) +
      "</button></div>";
    return fullArtCard(j, {
      edition: it.edition,
      cls: it.sold ? "soldout" : "",
      bar,
    });
  }

  function buyShopItem(i: number): void {
    const it = S.shopItems[i];
    if (!it || it.sold || S.money < it.price) return;
    if (it.kind === "joker" && S.jokers.length >= MAX_JOKERS) return;
    S.money -= it.price;
    it.sold = true;
    const j = jokerById(it.id);
    if (it.kind === "joker") {
      S.jokers.push({
        id: it.id,
        edition: it.edition || null,
        price: it.price,
      });
      if (j) log("Added <b>" + j.name + "</b> to your cards.");
    }
    sndClick();
    renderShop();
    renderAll();
    persist();
    if ($("packOverlay")?.classList.contains("show")) {
      renderPackStage("done");
    }
  }

  function canAffordAnyUnownedPackCard(): boolean {
    if (S.jokers.length >= MAX_JOKERS) return false;
    return S.shopItems.some((it) => !it.sold && S.money >= it.price);
  }

  function renderShop(): void {
    const cost = packCost();
    const paid = S.packPaid || cost === 0;
    const nxt = nextBlindMeta();
    const nextLabel = nxt ? "Start " + nxt.shortLabel + " →" : "Next Blind →";
    const packDone = S.packCut && S.packRevealed >= S.shopItems.length;

    const chipEl = $("shopNextChip");
    if (chipEl) {
      chipEl.innerHTML = nxt
        ? "Up next: <b>" +
          nxt.name +
          "</b> · Target <b>" +
          nxt.target.toLocaleString() +
          "</b>"
        : "";
    }
    const nextTopBtn = $("nextBlindTopBtn");
    if (nextTopBtn) {
      nextTopBtn.textContent = nextLabel;
      nextTopBtn.classList.toggle("ready-pulse", packDone);
    }
    const nextFootBtn = $("nextBlindBtn");
    if (nextFootBtn) {
      nextFootBtn.textContent = nextLabel;
      nextFootBtn.classList.toggle("ready-pulse", packDone);
    }

    let html =
      '<div class="pack"><h3>Cellatro Pack · <span>5 cards inside</span></h3>' +
      '<p class="pack-sub">Team, promo, or method cards. ' +
      (paid
        ? "This pack is paid for — slide to cut it open."
        : "Opening this pack costs " + money(PACK_PRICE) + ".") +
      "</p>";
    if (!S.packCut) {
      html +=
        '<button class="bbtn play sm pack-open-btn" type="button" id="openPackBtn" ' +
        (paid || S.money >= PACK_PRICE ? "" : "disabled") +
        ">" +
        (paid
          ? "Open the Pack"
          : S.money >= PACK_PRICE
            ? "Open the Pack · " + money(PACK_PRICE)
            : "Need " + money(PACK_PRICE) + " to open") +
        "</button>";
    } else if (S.packRevealed < S.shopItems.length) {
      html +=
        '<button class="bbtn play sm pack-open-btn" type="button" id="openPackBtn">Keep Sliding Through Cards · ' +
        (S.packRevealed + 1) +
        " of " +
        S.shopItems.length +
        "</button>" +
        '<div class="pack-cards">' +
        S.shopItems
          .slice(0, S.packRevealed)
          .map((_, i) => shopCardHtml(i))
          .join("") +
        "</div>";
    } else {
      html +=
        '<div class="pack-cards">' +
        S.shopItems.map((_, i) => shopCardHtml(i)).join("") +
        "</div>";
      html +=
        '<p class="pack-inline-note">' +
        (canAffordAnyUnownedPackCard()
          ? "Buy any cards you want above, or hit <b>" +
            nextLabel +
            "</b> when ready."
          : "All set! Grab a voucher, buy another pack, or hit <b>" +
            nextLabel +
            "</b> to continue.") +
        "</p>";
    }
    html += "</div>";

    const shopRow = $("shopRow");
    if (shopRow) shopRow.innerHTML = html;
    const ob = $("openPackBtn");
    if (ob) ob.addEventListener("click", openPackCutscene);

    const ap = $("anotherPackBtn") as HTMLButtonElement | null;
    if (ap) {
      ap.textContent = packIsFree()
        ? "Buy Another Pack · Free"
        : "Buy Another Pack · " + money(PACK_PRICE);
      ap.disabled = !packIsFree() && S.money < PACK_PRICE;
    }
    const an = $("anotherPackNote");
    if (an) {
      an.textContent = packIsFree()
        ? "Free Packs voucher active — another pack of 5 different cards is free."
        : "Replaces this pack with a new sealed pack of 5 different cards ($1 includes cutting it open).";
    }

    const voucherRow = $("voucherRow");
    if (voucherRow) {
      voucherRow.innerHTML = VOUCHERS.map((v) => {
        const owned = !!(S.vouchers && S.vouchers[v.id]);
        const afford = S.money >= v.price;
        return (
          '<div class="shopitem' +
          (owned ? " soldout" : "") +
          '"><span class="kind">Voucher</span><b>' +
          v.name +
          "</b><small>" +
          v.desc +
          "</small>" +
          '<button class="buy" type="button" data-voucher="' +
          v.id +
          '" data-price="' +
          v.price +
          '" ' +
          (owned || !afford ? "disabled" : "") +
          ">" +
          (owned ? "Owned" : "Buy · " + money(v.price)) +
          "</button></div>"
        );
      }).join("");

      voucherRow
        .querySelectorAll<HTMLButtonElement>("[data-voucher]")
        .forEach((b) => {
          b.addEventListener("click", () => {
            const id = b.getAttribute("data-voucher");
            const price = Number(b.getAttribute("data-price"));
            if (!id || S.vouchers[id] || S.money < price) return;
            S.money -= price;
            S.vouchers[id] = true;
            if (id === "extra-hand") S.bonusHands += 1;
            if (id === "extra-discard") S.bonusDiscards += 1;
            const vDef = VOUCHERS.find((v) => v.id === id);
            log(
              "Bought voucher: <b>" +
                (vDef ? vDef.name : id) +
                "</b>. Extra hands and discards apply from the next blind; free packs apply right away."
            );
            sndClick();
            renderShop();
            renderAll();
            persist();
          });
        });
    }

    document
      .querySelectorAll<HTMLButtonElement>(
        "#shopRow [data-buy], #voucherRow [data-buy]"
      )
      .forEach((b) => {
        b.addEventListener("click", () => {
          buyShopItem(Number(b.getAttribute("data-buy")));
        });
      });
  }

  /* ================= pack opening cutscene ================= */
  function preloadPackArt(): void {
    if (artPreloaded) return;
    artPreloaded = true;
    ALL_ART_SHEETS.forEach((src) => {
      const im = new Image();
      im.src = src;
      if (im.decode) im.decode().catch(() => {});
    });
  }

  function updateStarterBtn(): void {
    const b = $("starterPackBtn");
    if (!b) return;
    const overlayOpen = !!$("packOverlay")?.classList.contains("show");
    const show = !!(S && S.starterPack && S.phase === "play" && !overlayOpen);
    b.classList.toggle("hidden", !show);
  }

  function openPackCutscene(): void {
    if (!S || (S.phase !== "shop" && !S.starterPack) || !S.shopItems.length) {
      return;
    }
    preloadPackArt();
    document.body.classList.add("pack-open");
    $("packOverlay")?.classList.add("show");
    updateStarterBtn();
    if (S.packCut) {
      renderPackStage(
        S.packRevealed >= S.shopItems.length ? "done" : "reveal"
      );
      return;
    }
    let reduced = false;
    try {
      reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch {
      reduced = false;
    }
    if (reduced) {
      renderPackStage("cut");
      return;
    }
    renderPackStage("intro");
    introStartedAt = Date.now();
    if (introTimer !== null) window.clearTimeout(introTimer);
    introTimer = window.setTimeout(() => {
      introTimer = null;
      if (
        !destroyed &&
        $("packOverlay")?.classList.contains("show") &&
        S &&
        !S.packCut
      ) {
        transitionCutInPlace();
      }
    }, 1470);
  }

  function closePackCutscene(): void {
    if (introTimer !== null) {
      window.clearTimeout(introTimer);
      introTimer = null;
    }
    document.body.classList.remove("pack-open");
    $("packOverlay")?.classList.remove("show");
    updateStarterBtn();
  }

  function transitionCutInPlace(): void {
    const el = $("packStage");
    const pack = $("bigPackIntro");
    if (!el || !pack) {
      renderPackStage("cut");
      return;
    }
    if (introSkipHandler) {
      pack.removeEventListener("click", introSkipHandler);
      introSkipHandler = null;
    }
    el.setAttribute("data-stage", "cut");
    const kick = el.querySelector(".cs-kicker");
    if (kick) {
      kick.textContent = S.starterPack ? "Free starter pack" : "Pack opening";
    }
    const h = el.querySelector("h2");
    if (h) h.innerHTML = "Cut the <span>Pack</span> Open";
    const rays = el.querySelector(".intro-rays");
    if (rays) rays.classList.add("out");

    pack.classList.remove("intro");
    pack.classList.add("cuttable");
    pack.id = "bigPack";
    pack.setAttribute("role", "slider");
    pack.setAttribute("aria-label", "Slide across the pack to cut it open");
    pack.setAttribute("aria-valuemin", "0");
    pack.setAttribute("aria-valuemax", "100");
    pack.setAttribute("aria-valuenow", "0");
    pack.setAttribute("tabindex", "0");

    const line = document.createElement("div");
    line.className = "bp-cutline";
    line.id = "cutLine";
    const scis = document.createElement("div");
    scis.className = "bp-scissors";
    scis.id = "cutScissors";
    scis.innerHTML =
      '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="6" cy="6" r="2.6"/><circle cx="6" cy="18" r="2.6"/><path d="M8.2 7.8L20 19M8.2 16.2L20 5"/></svg>';
    pack.appendChild(line);
    pack.appendChild(scis);

    const cost = packCost();
    const paid = S.packPaid || cost === 0;
    const act = el.querySelector(".cs-actions");
    if (act) {
      act.innerHTML =
        '<p class="cut-hint" style="flex:0 0 100%;margin:0"><b>Slide across the pack</b> to cut it open.' +
        (paid
          ? ""
          : " " + money(PACK_PRICE) + " is charged when the cut finishes.") +
        "</p>" +
        '<button class="cs-link" type="button" id="cutTapBtn">Tap to cut instead</button>' +
        '<button class="cs-link" type="button" id="packLaterBtn">Open it later</button>';
    }
    wirePackCut();
    $("packLaterBtn")?.addEventListener("click", closePackCutscene);
    $("cutTapBtn")?.addEventListener("click", () => finishCut());
  }

  function packStageHead(kicker: string, title: string, sub: string): string {
    return (
      '<div class="cs-kicker">' +
      kicker +
      "</div><h2>" +
      title +
      "</h2>" +
      (sub ? '<p class="cs-sub">' + sub + "</p>" : "") +
      '<div class="cs-wallet">Your money <b>' +
      money(S.money) +
      '</b><span class="cs-slots">Card slots ' +
      S.jokers.length +
      "/" +
      MAX_JOKERS +
      "</span></div>"
    );
  }

  function renderPackStage(stage: "intro" | "cut" | "reveal" | "done"): void {
    const el = $("packStage");
    if (!el) return;
    el.setAttribute("data-stage", stage);
    const cost = packCost();
    const paid = S.packPaid || cost === 0;

    if (stage === "intro") {
      el.innerHTML =
        packStageHead(
          S.starterPack ? "Free starter pack" : "Pack opening",
          "A New <span>Cellatro Pack</span>",
          ""
        ) +
        '<div class="pack-scene"><div class="intro-rays"></div><div class="big-pack intro" id="bigPackIntro"><div class="bp-top"></div><span class="bp-star">' +
        ic("star", 36) +
        '</span><b>Cellatro</b><small>5 cards inside</small><span class="bp-price">' +
        (S.starterPack
          ? "Free"
          : paid
            ? "Paid for"
            : money(PACK_PRICE) + " to open") +
        "</span></div></div>" +
        '<div class="cs-actions"><button class="cs-link intro-skip" type="button" id="introSkipBtn">Skip intro</button></div>';

      const skip = () => {
        if (introTimer !== null) {
          window.clearTimeout(introTimer);
          introTimer = null;
        }
        if (S.packCut) return;
        if (Date.now() - introStartedAt >= 1250) transitionCutInPlace();
        else renderPackStage("cut");
      };
      introSkipHandler = skip;
      $("introSkipBtn")?.addEventListener("click", skip);
      $("bigPackIntro")?.addEventListener("click", skip);
      return;
    }

    if (stage === "cut") {
      el.innerHTML =
        packStageHead(
          S.starterPack ? "Free starter pack" : "Pack opening",
          "Cut the <span>Pack</span> Open",
          ""
        ) +
        '<div class="pack-scene"><div class="intro-rays out" aria-hidden="true"></div><div class="big-pack cuttable" id="bigPack" role="slider" aria-label="Slide across the pack to cut it open" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" tabindex="0"><div class="bp-top"></div><div class="bp-cutline" id="cutLine"></div><div class="bp-scissors" id="cutScissors"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="6" cy="6" r="2.6"/><circle cx="6" cy="18" r="2.6"/><path d="M8.2 7.8L20 19M8.2 16.2L20 5"/></svg></div><span class="bp-star">' +
        ic("star", 36) +
        '</span><b>Cellatro</b><small>5 cards inside</small><span class="bp-price">' +
        (S.starterPack
          ? "Free"
          : paid
            ? "Paid for"
            : money(PACK_PRICE) + " to open") +
        "</span></div></div>" +
        '<p class="cut-hint"><b>Slide across the pack</b> to cut it open.' +
        (paid
          ? ""
          : " " + money(PACK_PRICE) + " is charged when the cut finishes.") +
        "</p>" +
        '<div class="cs-actions"><button class="cs-link" type="button" id="cutTapBtn">Tap to cut instead</button><button class="cs-link" type="button" id="packLaterBtn">Open it later</button></div>';
      wirePackCut();
      $("packLaterBtn")?.addEventListener("click", closePackCutscene);
      $("cutTapBtn")?.addEventListener("click", () => finishCut());
      return;
    }

    if (stage === "reveal") {
      const idx = S.packRevealed;
      const total = S.shopItems.length;
      const topIt = S.shopItems[idx];
      const topJ = topIt ? jokerById(topIt.id) : undefined;
      if (!topIt || !topJ) {
        renderPackStage("done");
        return;
      }
      let behindHtml = "";
      if (idx + 1 < total) {
        const bIt = S.shopItems[idx + 1];
        const bj = jokerById(bIt.id);
        if (bj) {
          behindHtml =
            '<div class="reveal-card behind" aria-hidden="true">' +
            fullArtCard(bj, { edition: bIt.edition }) +
            "</div>";
        }
      }
      let dots = "";
      for (let d = 0; d < total; d++) {
        dots += '<i class="' + (d < idx ? "seen" : d === idx ? "on" : "") + '"></i>';
      }
      el.innerHTML =
        packStageHead(
          "Pack opening · Card " + (idx + 1) + " of " + total,
          "Slide the <span>Card</span> Aside",
          ""
        ) +
        '<div class="reveal-zone" id="revealZone">' +
        behindHtml +
        '<div class="reveal-card" id="revealTop">' +
        fullArtCard(topJ, { edition: topIt.edition }) +
        "</div></div>" +
        '<p class="reveal-hint"><b>' +
        topJ.name +
        "</b> · " +
        topJ.rar +
        " · " +
        money(topIt.price) +
        "</p>" +
        '<div class="reveal-dots">' +
        dots +
        "</div>" +
        '<div class="cs-actions"><button class="bbtn gold sm" type="button" id="revealNextBtn">Slide Aside ›</button><button class="cs-link" type="button" id="packLaterBtn2">Skip to all 5 cards</button></div>';

      wireRevealDrag();
      $("revealNextBtn")?.addEventListener("click", () => flyRevealCard(1));
      $("packLaterBtn2")?.addEventListener("click", () => {
        S.packRevealed = S.shopItems.length;
        persist();
        renderShop();
        renderPackStage("done");
      });
      return;
    }

    let dots2 = "";
    for (let d2 = 0; d2 < S.shopItems.length; d2++) {
      dots2 += '<i class="seen"></i>';
    }
    let sellStrip = "";
    if (S.jokers.length) {
      sellStrip =
        '<div class="cs-sell"><p class="cs-sell-h">Need cash or a slot? Sell one of your cards</p><div class="cs-sell-row">' +
        S.jokers
          .map((inst, idx) => {
            const jj = jokerById(inst.id);
            if (!jj) return "";
            return (
              '<button class="cs-sell-btn" type="button" data-cs-sell="' +
              idx +
              '">' +
              jj.name +
              " · Sell " +
              money(Math.ceil((inst.price || jj.price) / 2)) +
              "</button>"
            );
          })
          .join("") +
        "</div></div>";
    }

    const nxt = nextBlindMeta();
    const readyToAdvance = !canAffordAnyUnownedPackCard();
    const actionBar = S.starterPack
      ? '<div class="cs-actions"><button class="bbtn play" type="button" id="packDoneBtn">Done — Start Playing</button></div>'
      : '<div class="cs-actions">' +
        '<button class="bbtn gold' +
        (readyToAdvance ? " ready-pulse" : "") +
        '" type="button" id="packNextBlindBtn">Start ' +
        (nxt ? nxt.shortLabel : "Next Blind") +
        " →</button>" +
        '<button class="bbtn disc sm" type="button" id="packDoneBtn">More Packs &amp; Vouchers</button>' +
        "</div>" +
        (nxt
          ? '<p class="cs-next-hint">Up next: <b>' +
            nxt.name +
            "</b> (Target <b>" +
            nxt.target.toLocaleString() +
            "</b>) — or check the shop for vouchers &amp; extra $1 packs.</p>"
          : "");

    el.innerHTML =
      packStageHead(
        "Pack opening · All 5 cards",
        "Pick Your <span>Cards</span>",
        ""
      ) +
      '<div class="reveal-grid">' +
      S.shopItems.map((_, i) => shopCardHtml(i)).join("") +
      "</div>" +
      '<div class="reveal-dots">' +
      dots2 +
      "</div>" +
      sellStrip +
      actionBar;

    el.querySelectorAll<HTMLButtonElement>("[data-buy]").forEach((b) => {
      b.addEventListener("click", () => {
        buyShopItem(Number(b.getAttribute("data-buy")));
      });
    });
    el.querySelectorAll<HTMLButtonElement>("[data-cs-sell]").forEach((b) => {
      b.addEventListener("click", () => {
        sellJoker(Number(b.getAttribute("data-cs-sell")));
      });
    });
    $("packNextBlindBtn")?.addEventListener("click", () => {
      nextBlind();
    });
    $("packDoneBtn")?.addEventListener("click", () => {
      if (S.starterPack) {
        S.starterPack = false;
        closePackCutscene();
        log("Starter pack done — play your first hand when ready.");
        scrollToTopOfTable();
        renderAll();
        persist();
        return;
      }
      closePackCutscene();
      renderShop();
      renderAll();
      scrollToTopOfTable();
    });
  }

  function wirePackCut(): void {
    const pack = $("bigPack");
    const line = $("cutLine");
    const scis = $("cutScissors");
    if (!pack || !line || !scis) return;
    let dragging = false;
    let done = false;
    let progress = 0;

    function fracFromEvent(e: PointerEvent): number {
      const r = pack!.getBoundingClientRect();
      let x = (e.clientX - r.left) / r.width;
      if (x < 0) x = 0;
      if (x > 1) x = 1;
      return x;
    }

    function setProgress(x: number): number {
      if (x > progress) progress = x;
      const p = Math.round(progress * 100);
      line!.style.width = p + "%";
      scis!.style.left = progress * pack!.clientWidth + "px";
      pack!.setAttribute("aria-valuenow", String(p));
      pack!.style.transform = "rotate(" + (progress * 1.6 - 0.8) + "deg)";
      return p;
    }

    function resetProgress(): void {
      progress = 0;
      line!.style.width = "0%";
      scis!.style.left = "0px";
      pack!.setAttribute("aria-valuenow", "0");
      pack!.style.transform = "";
    }

    pack.addEventListener("pointerdown", (e) => {
      dragging = true;
      try {
        pack.setPointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
      setProgress(fracFromEvent(e));
    });
    pack.addEventListener("pointermove", (e) => {
      if (!dragging || done) return;
      const p = setProgress(fracFromEvent(e));
      if (p >= 88) {
        done = true;
        finishCut();
      }
    });
    function endDrag(): void {
      dragging = false;
      if (!done) resetProgress();
    }
    pack.addEventListener("pointerup", endDrag);
    pack.addEventListener("pointercancel", endDrag);
    pack.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowUp") {
        e.preventDefault();
        const p = setProgress(
          Math.min(100, Math.round(progress * 100) + 10) / 100
        );
        if (p >= 88 && !done) {
          done = true;
          finishCut();
        }
      }
      if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
        e.preventDefault();
        progress = Math.max(0, progress - 0.1);
        const q = progress;
        progress = 0;
        setProgress(q);
      }
      if ((e.key === "Enter" || e.key === " ") && !done) {
        e.preventDefault();
        done = true;
        finishCut();
      }
    });
  }

  function finishCut(): void {
    if (S.packCut) return;
    const cost = packCost();
    const wasPaid = S.packPaid;
    let charged = 0;
    if (!S.packPaid && cost > 0) {
      if (S.money < cost) {
        log(
          "Opening a pack costs <b>" +
            money(cost) +
            "</b> — you have " +
            money(S.money) +
            "."
        );
        closePackCutscene();
        renderShop();
        return;
      }
      S.money -= cost;
      charged = cost;
    }
    S.packPaid = true;
    S.packCut = true;
    persist();
    sndPlay();

    const bp = $("bigPack");
    if (bp && bp.parentNode) {
      bp.classList.add("torn");
      for (let i = 0; i < 10; i++) {
        const s = document.createElement("span");
        s.className = "burst-star";
        s.textContent = "★";
        s.style.left = "50%";
        s.style.top = "34%";
        s.style.setProperty("--bx", Math.random() * 340 - 170 + "px");
        s.style.setProperty("--by", Math.random() * 240 - 150 + "px");
        bp.parentNode.appendChild(s);
        window.setTimeout(() => {
          if (s.parentNode) s.parentNode.removeChild(s);
        }, 850);
      }
    }

    log(
      S.starterPack
        ? "Free starter pack cut open — slide through the 5 cards."
        : charged > 0
          ? "Pack cut open for " + money(charged) + " — slide through the 5 cards."
          : wasPaid
            ? "Pack cut open — the pack price was already covered. Slide through the 5 cards."
            : "Pack cut open for free with your Free Packs voucher — slide through the 5 cards."
    );

    window.setTimeout(() => {
      if (destroyed) return;
      renderPackStage("reveal");
      window.setTimeout(() => {
        if (destroyed) return;
        renderShop();
        renderAll();
      }, 120);
    }, 650);
  }

  function wireRevealDrag(): void {
    const top = $("revealTop");
    if (!top) return;
    let startX: number | null = null;
    let dx = 0;
    top.addEventListener("pointerdown", (e) => {
      startX = e.clientX;
      dx = 0;
      top.classList.remove("fly");
      try {
        top.setPointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
    });
    top.addEventListener("pointermove", (e) => {
      if (startX === null) return;
      dx = e.clientX - startX;
      top.style.transform =
        "translateX(" + dx + "px) rotate(" + dx / 14 + "deg)";
      top.style.opacity = String(Math.max(0.25, 1 - Math.abs(dx) / 320));
    });
    function endDrag(): void {
      if (startX === null) return;
      if (Math.abs(dx) > 85) {
        flyRevealCard(dx >= 0 ? 1 : -1);
      } else {
        top!.classList.add("fly");
        top!.style.transform = "";
        top!.style.opacity = "";
      }
      startX = null;
      dx = 0;
    }
    top.addEventListener("pointerup", endDrag);
    top.addEventListener("pointercancel", endDrag);
  }

  function flyRevealCard(dir: number): void {
    if (revealBusy) return;
    const top = $("revealTop");
    if (!top) {
      advanceReveal();
      return;
    }
    revealBusy = true;
    top.classList.add("fly");
    top.style.transform =
      "translateX(" + dir * 430 + "px) rotate(" + dir * 16 + "deg)";
    top.style.opacity = "0";
    sndClick();
    window.setTimeout(() => {
      revealBusy = false;
      if (!destroyed) advanceReveal();
    }, 340);
  }

  function advanceReveal(): void {
    S.packRevealed++;
    persist();
    if (S.packRevealed >= S.shopItems.length) {
      renderPackStage("done");
      log("That is all 5 cards — buy any of them, or continue to the next blind.");
    } else {
      renderPackStage("reveal");
    }
    if (window.requestAnimationFrame) {
      window.requestAnimationFrame(() => {
        if (!destroyed) renderShop();
      });
    } else {
      renderShop();
    }
  }

  /* ================= tutorial ================= */
  function renderTut(): void {
    const st = TUT_STEPS[tutIdx];
    const lbl = $("tutStepLabel");
    if (lbl) {
      lbl.textContent =
        "Tutorial · Step " + (tutIdx + 1) + " of " + TUT_STEPS.length;
    }
    const title = $("tutTitle");
    if (title) title.textContent = st.title;
    const body = $("tutBody");
    if (body) body.innerHTML = st.body;
    const ex = $("tutExample");
    if (ex) ex.innerHTML = st.ex;
    const dots = $("tutDots");
    if (dots) {
      dots.innerHTML = TUT_STEPS.map(
        (_, i) => '<i class="' + (i === tutIdx ? "on" : "") + '"></i>'
      ).join("");
    }
    const back = $("tutBack") as HTMLButtonElement | null;
    if (back) back.disabled = tutIdx === 0;
    const next = $("tutNext");
    if (next) next.textContent = tutIdx === TUT_STEPS.length - 1 ? "Finish" : "Next";
  }

  function openTut(): void {
    closeRefModal();
    tutIdx = 0;
    renderTut();
    $("tutOverlay")?.classList.add("show");
  }

  function closeTut(): void {
    $("tutOverlay")?.classList.remove("show");
  }

  /* ================= auto select ================= */
  function autoSelectBest(): void {
    if (!S || S.phase !== "play" || S.over || S.dealing) return;
    let best: number[] | null = null;
    let bestTotal = -1;

    function tryCombo(idxs: number[]): void {
      S.hand.forEach((c) => {
        c.sel = false;
      });
      idxs.forEach((i) => {
        S.hand[i].sel = true;
      });
      const p = preview();
      if (p && p.total > bestTotal) {
        bestTotal = p.total;
        best = idxs.slice();
      }
    }

    function combos(n: number, k: number, start: number, prefix: number[]): void {
      if (prefix.length === k) {
        tryCombo(prefix.slice());
        return;
      }
      for (let i = start; i < n; i++) {
        prefix.push(i);
        combos(n, k, i + 1, prefix);
        prefix.pop();
      }
    }

    const n = S.hand.length;
    [5, 4, 3, 2, 1].forEach((k) => {
      if (n >= k) combos(n, k, 0, []);
    });
    S.hand.forEach((c) => {
      c.sel = false;
    });

    if (best) {
      (best as number[]).forEach((i) => {
        S.hand[i].sel = true;
      });
      renderHand();
      renderPreview();
      sndClick();
      persist();
      const p2 = preview();
      if (p2) {
        log(
          "Auto Select: <b>" +
            p2.ev.name +
            "</b> — " +
            p2.chips +
            " × " +
            p2.mult +
            " = <b>" +
            p2.total.toLocaleString() +
            "</b>. Tap Play Hand when ready."
        );
      }
    } else {
      log("Auto Select: no scoring selection found.");
    }
  }

  /* ================= wire static controls ================= */
  on($("refBtn"), "click", () => openRefModal("hands"));
  on($("refBtn2"), "click", () => openRefModal("hands"));
  on($("refClose"), "click", closeRefModal);
  on($("refOverlay"), "click", (e) => {
    if (e.target === $("refOverlay")) closeRefModal();
  });
  document
    .querySelectorAll<HTMLButtonElement>("[data-ref-tab]")
    .forEach((btn) => {
      on(btn, "click", () => {
        const tab = btn.getAttribute("data-ref-tab");
        if (tab) selectRefTab(tab);
      });
    });

  on($("inspectOverlay"), "click", (e) => {
    if (e.target === $("inspectOverlay")) closeInspector();
  });

  on($("tutBtn"), "click", openTut);
  on($("tutBtn2"), "click", openTut);
  on($("tutClose"), "click", closeTut);
  on($("tutSkip"), "click", closeTut);
  on($("tutBack"), "click", () => {
    if (tutIdx > 0) {
      tutIdx--;
      renderTut();
    }
  });
  on($("tutNext"), "click", () => {
    if (tutIdx >= TUT_STEPS.length - 1) closeTut();
    else {
      tutIdx++;
      renderTut();
    }
  });
  on($("tutOverlay"), "click", (e) => {
    if (e.target === $("tutOverlay")) closeTut();
  });

  on($("playBtn"), "click", playHand);
  on($("discBtn"), "click", discardSel);
  on($("autoBtn"), "click", autoSelectBest);
  on($("sortRankBtn"), "click", () => {
    S.hand.sort((a, b) => b.rank - a.rank || suitIdx(a.suit) - suitIdx(b.suit));
    renderHand();
    renderPreview();
    persist();
  });
  on($("sortSuitBtn"), "click", () => {
    S.hand.sort((a, b) => suitIdx(a.suit) - suitIdx(b.suit) || b.rank - a.rank);
    renderHand();
    renderPreview();
    persist();
  });
  on($("nextBlindBtn"), "click", nextBlind);
  on($("nextBlindTopBtn"), "click", nextBlind);
  on($("starterPackBtn"), "click", openPackCutscene);
  on($("anotherPackBtn"), "click", () => {
    const free = packIsFree();
    if (!free && S.money < PACK_PRICE) {
      log(
        "Another pack costs <b>" +
          money(PACK_PRICE) +
          "</b> — you have " +
          money(S.money) +
          "."
      );
      return;
    }
    if (!free) S.money -= PACK_PRICE;
    genShop(true);
    renderAll();
    persist();
    openPackCutscene();
  });
  on($("newRunBtn"), "click", () => {
    $("overlay")?.classList.remove("show");
    newRun();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  on($("ovBtn"), "click", () => {
    $("overlay")?.classList.remove("show");
    newRun();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  on($("soundBtn"), "click", () => {
    S.sound = !S.sound;
    savePrefs(S.sound);
    syncSoundButton();
    persist();
    if (S.sound) sndClick();
  });

  const handleKeyDown = (e: KeyboardEvent) => {
    if ($("inspectOverlay")?.classList.contains("show")) {
      if (e.key === "Escape") closeInspector();
      return;
    }
    if ($("refOverlay")?.classList.contains("show")) {
      if (e.key === "Escape") closeRefModal();
      return;
    }
    if ($("tutOverlay")?.classList.contains("show")) {
      if (e.key === "Escape") closeTut();
      return;
    }
    if ($("packOverlay")?.classList.contains("show")) {
      if (e.key === "Escape") closePackCutscene();
      return;
    }
    if (!S || S.over) return;
    if (e.key === " ") {
      if (S.phase === "play") {
        e.preventDefault();
        playHand();
      }
    } else if (e.key === "d" || e.key === "D") {
      discardSel();
    } else if (e.key === "a" || e.key === "A") {
      autoSelectBest();
    }
  };
  document.addEventListener("keydown", handleKeyDown);
  cleanups.push(() => document.removeEventListener("keydown", handleKeyDown));

  /* ================= boot: restore saved run or start fresh ================= */
  renderReferenceContent();
  let restoredOk = false;
  const saved = loadRun();
  if (saved) {
    try {
      S = saved;
      syncSoundButton();
      preloadPackArt();
      if (S.phase === "shop") {
        $("shop")?.classList.add("show");
        renderShop();
        renderAll();
      } else {
        closeShop();
        renderAll();
        if (S.starterPack) {
          log(
            "Resumed saved run — <b>Ante 1 · Small Blind</b>. Your free starter pack is waiting whenever you want to open it."
          );
        } else {
          const blindTitle = S.bossPerson
            ? S.bossPerson.id === "reck_staggs"
              ? "Reck Staggs (Asset Protection)"
              : S.bossPerson.name
            : BLINDS[S.blindIdx].name;
          log(
            "Resumed saved run — <b>Ante " +
              S.ante +
              " · " +
              blindTitle +
              "</b>. Score <b>" +
              S.roundScore.toLocaleString() +
              " / " +
              target().toLocaleString() +
              "</b>."
          );
        }
      }
      restoredOk = true;
    } catch {
      clearSavedRun();
      restoredOk = false;
    }
  }
  if (!restoredOk) {
    newRun();
  }

  return () => {
    destroyed = true;
    if (introTimer !== null) window.clearTimeout(introTimer);
    if (victoryTimer !== null) window.clearTimeout(victoryTimer);
    document.body.classList.remove("pack-open");
    $("packOverlay")?.classList.remove("show");
    $("inspectOverlay")?.classList.remove("show");
    $("refOverlay")?.classList.remove("show");
    $("tutOverlay")?.classList.remove("show");
    $("overlay")?.classList.remove("show");
    cleanups.forEach((fn) => fn());
  };
}
