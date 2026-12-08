import { Component, ReactNode, useEffect } from "react";
import { initCellatro } from "./game/engine";
import { clearSavedRun } from "./game/storage";

interface BoundaryState {
  error: Error | null;
}

class CellatroErrorBoundary extends Component<
  { children: ReactNode },
  BoundaryState
> {
  state: BoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): BoundaryState {
    return { error };
  }

  handleReset = () => {
    clearSavedRun();
    this.setState({ error: null });
    window.location.reload();
  };

  render() {
    if (this.state.error) {
      return (
        <div className="overlay show" role="alert">
          <div className="ov-card">
            <h2>
              Reload <span>Cellatro</span>
            </h2>
            <p>
              Something interrupted the table while loading. Resetting your
              saved session will get you right back in.
            </p>
            <button
              className="bbtn play w-full mt-4"
              type="button"
              onClick={this.handleReset}
            >
              Reset &amp; Play
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function CellatroTable() {
  useEffect(() => {
    try {
      return initCellatro();
    } catch {
      clearSavedRun();
      return initCellatro();
    }
  }, []);

  return (
    <>
      {/* ============ COMPACT TOP RUN BAR ============ */}
      <div className="runbar" role="region" aria-label="Run status">
        <div className="runbar-in">
          <span className="brand">
            Cell<span>atro</span>
          </span>
          <span className="rb">
            Ante <b id="rbAnte">1</b>
          </span>
          <span className="rb">
            <b className="money" id="rbMoney">
              $10
            </b>
          </span>
          <span className="rb hide-sm">
            Best <b className="gold" id="rbBest">0</b>
          </span>
          <span className="rb hide-sm">
            Deck <b id="rbDeck">104</b>
          </span>
          <span className="sp" />
          <div className="rb-actions">
            <button className="rb-btn accent" id="refBtn" type="button">
              Hands &amp; Rules
            </button>
            <button className="rb-btn" id="tutBtn" type="button">
              Tutorial
            </button>
            <button
              className="rb-btn"
              id="soundBtn"
              type="button"
              aria-pressed="true"
            >
              Sound On
            </button>
            <button className="rb-btn" id="newRunBtn" type="button">
              New Run
            </button>
          </div>
        </div>
      </div>

      <div className="wrap">
        {/* ============ SINGLE-SCREEN FELT TABLE ============ */}
        <section className="felt" aria-label="Card table" id="felt">
          <div className="felt-grid">
            {/* LEFT / TOP COMPACT HUD */}
            <div className="hud-col">
              <div className="blind">
                <div className="blind-top">
                  <small id="blindAnte">Ante 1 · 1 of 3</small>
                  <span className="rew-chip" id="blindReward">
                    +$3
                  </span>
                </div>
                <b className="bname" id="blindName">
                  Small Blind
                </b>
                <span className="boss-role" id="blindRole" />
                <div className="tgt">
                  Target <b id="blindTarget">300</b>
                </div>
                <div className="boss" id="bossBox" />
              </div>

              <div className="round-score">
                <div className="rs-head">
                  <small>Score</small>
                  <b id="roundScore">0</b>
                </div>
                <div className="prog">
                  <i id="progFill" />
                </div>
              </div>

              <div className="mini-stats">
                <div className="mini hl">
                  <b id="handsLeft">4</b>
                  <span>Hands</span>
                </div>
                <div className="mini">
                  <b id="discLeft">3</b>
                  <span>Discards</span>
                </div>
                <div className="mini hide-portrait">
                  <b id="deckLeft">44</b>
                  <span>In deck</span>
                </div>
                <div className="mini hide-portrait">
                  <b id="jokerCount">0/6</b>
                  <span>Card slots</span>
                </div>
              </div>

              <div className="ante-card">
                <small>Antes · Auto-save on</small>
                <div
                  className="ante-track"
                  id="anteTrack"
                  aria-label="Ante progress"
                />
              </div>
            </div>

            {/* MAIN TABLE COLUMN: TEAM TRAY + PLAY STAGE OR SHOP */}
            <div className="main-col">
              <div className="row-label">
                <h2>
                  Team &amp; Method Cards{" "}
                  <span id="jokerCountInline">(0/6)</span>
                </h2>
                <p id="jokerHint">Tap any card to inspect or sell</p>
              </div>
              <div className="jokers" id="jokers" />

              {/* PLAY STAGE (hidden cleanly while in shop mode) */}
              <div className="play-stage" id="playStage">
                <div className="score-row" aria-label="Current hand score">
                  <div className="pill chips">
                    <small>Chips</small>
                    <b id="pillChips">0</b>
                  </div>
                  <div className="xsign">×</div>
                  <div className="pill mult">
                    <small>Mult</small>
                    <b id="pillMult">0</b>
                  </div>
                  <div className="xsign">=</div>
                  <div className="pill total">
                    <small>Hand</small>
                    <b id="pillTotal">0</b>
                  </div>
                </div>
                <div className="handname" id="handName">
                  Select up to 5 cards
                </div>
                <div className="handsub" id="handSub">
                  Pick cards to see Chips × Mult.
                </div>

                <div
                  className="hand"
                  id="hand"
                  role="group"
                  aria-label="Your hand of cards"
                />

                <div className="controls">
                  <button className="bbtn auto" id="autoBtn" type="button">
                    Auto Select
                  </button>
                  <button className="bbtn play" id="playBtn" type="button">
                    Play Hand
                  </button>
                  <button className="bbtn disc" id="discBtn" type="button">
                    Discard
                  </button>
                </div>

                <div className="sub-controls">
                  <button
                    className="sub-btn gold-pill hidden"
                    id="starterPackBtn"
                    type="button"
                  >
                    Open Free Pack
                  </button>
                  <button className="sub-btn" id="sortRankBtn" type="button">
                    Sort Rank
                  </button>
                  <button className="sub-btn" id="sortSuitBtn" type="button">
                    Sort Category
                  </button>
                  <button className="sub-btn" id="refBtn2" type="button">
                    Hands &amp; Marks
                  </button>
                </div>

                <div className="log" id="log" role="status">
                  Select cards, or use Auto Select, then choose Play Hand.
                </div>
              </div>

              {/* SHOP STAGE (swaps right into the table between blinds) */}
              <div className="shop" id="shop" aria-label="Shop — card pack">
                <div className="shop-head-bar">
                  <div className="shop-head-info">
                    <h2>
                      Blind Cleared — <span>Shop</span>
                    </h2>
                    <p>
                      Open your <b>$1</b> pack, grab vouchers, or start the next
                      blind right away.
                    </p>
                    <div className="shop-next-chip" id="shopNextChip" />
                  </div>
                  <button
                    className="bbtn gold sm"
                    id="nextBlindTopBtn"
                    type="button"
                  >
                    Next Blind →
                  </button>
                </div>
                <div className="shoprow" id="shopRow" />
                <div
                  className="shoprow"
                  id="voucherRow"
                  aria-label="Vouchers"
                />
                <div className="shop-foot">
                  <button
                    className="bbtn gold sm"
                    id="nextBlindBtn"
                    type="button"
                  >
                    Next Blind →
                  </button>
                  <button
                    className="bbtn disc sm"
                    id="anotherPackBtn"
                    type="button"
                  >
                    Buy Another Pack · $1
                  </button>
                  <span className="reroll-note" id="anotherPackNote">
                    Replaces this pack with a new sealed pack of 5 cards ($1
                    includes cutting it open).
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* ============ PACK OPENING CUTSCENE ============ */}
      <div
        className="pack-overlay"
        id="packOverlay"
        role="dialog"
        aria-modal="true"
        aria-label="Pack opening"
      >
        <div className="pack-stage" id="packStage" />
      </div>

      {/* ============ CARD INSPECTOR MODAL ============ */}
      <div
        className="inspect-overlay"
        id="inspectOverlay"
        role="dialog"
        aria-modal="true"
        aria-label="Inspect card"
      >
        <div className="inspect-card" id="inspectCard" />
      </div>

      {/* ============ REFERENCE MODAL (HANDS, MARKS & RULES) ============ */}
      <div
        className="ref-overlay"
        id="refOverlay"
        role="dialog"
        aria-modal="true"
        aria-labelledby="refTitle"
      >
        <div className="ref-card">
          <div className="ref-head">
            <h2 id="refTitle">
              Sales Hands <span>&amp; Guide</span>
            </h2>
            <button className="rb-btn" id="refClose" type="button">
              Close
            </button>
          </div>
          <div className="ref-tabs" role="tablist">
            <button
              className="ref-tab on"
              type="button"
              role="tab"
              aria-selected="true"
              data-ref-tab="hands"
            >
              Sales Hands
            </button>
            <button
              className="ref-tab"
              type="button"
              role="tab"
              aria-selected="false"
              data-ref-tab="marks"
            >
              Card Marks &amp; Finishes
            </button>
            <button
              className="ref-tab"
              type="button"
              role="tab"
              aria-selected="false"
              data-ref-tab="rules"
            >
              Rules &amp; Bosses
            </button>
          </div>
          <div className="ref-body">
            <div className="ref-pane on" data-ref-pane="hands">
              <p className="ref-intro">
                Score = Chips × Mult. With 8 categories, smaller category
                matches score too: Trio (3), Four (4), and Split Flush (3 + 2).
              </p>
              <div className="hands-table" id="handsTable" />
            </div>

            <div className="ref-pane" data-ref-pane="marks">
              <p className="ref-intro">
                Card marks pay out whenever that card scores (unless debuffed or
                audited by Reck Staggs).
              </p>
              <div
                className="enh-key"
                id="enhKey"
                aria-label="Card enhancement key"
              />
              <p className="ref-intro mt-4">
                <b>Shiny Finishes</b> can appear on both dealt cards and
                Team/Promo/Method cards, adding extra Chips, Mult, or Cash:
              </p>
              <div className="finish-grid" id="finishGrid" />
            </div>

            <div className="ref-pane" data-ref-pane="rules">
              <div className="how">
                <div className="step">
                  <b>
                    <i>1</i> Target &amp; Auto-Save
                  </b>
                  <p>
                    Beat the target in 4 hands (3 discards) to advance. Beat the
                    Ante 8 Boss Blind to win immediately. Your active run saves
                    automatically.
                  </p>
                </div>
                <div className="step">
                  <b>
                    <i>2</i> Selecting Cards
                  </b>
                  <p>
                    Pick 1–5 of your 8 cards and hit Play Hand. Only cards that
                    form the hand add Chips. Category matches score on 3, 4, or
                    3+2 cards too.
                  </p>
                </div>
                <div className="step">
                  <b>
                    <i>3</i> Scoring &amp; Team Cards
                  </b>
                  <p>
                    Score = Chips × Mult. Tap any active Team, Promo, or Method
                    card in your tray to read its full effect or sell it for
                    half price.
                  </p>
                </div>
                <div className="step">
                  <b>
                    <i>4</i> Bosses &amp; Variety Bosses
                  </b>
                  <p>
                    Every 3rd blind is a Boss Blind rotating District Manager,
                    Director, VP, and CEO, plus two variety bosses:{" "}
                    <b>Angry Customer</b> (Survey debuffed, no card cash) and{" "}
                    <b>Reck Staggs — Asset Protection</b> (Accessories debuffed,
                    shiny finishes &amp; card marks audited, −1 discard).
                  </p>
                </div>
              </div>
              <div className="ref-shortcuts">
                <span>
                  Keys: <b>A</b> Auto Select · <b>Space</b> Play Hand ·{" "}
                  <b>D</b> Discard
                </span>
                <button className="rb-btn accent" id="tutBtn2" type="button">
                  Open Step-by-Step Tutorial
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ============ TUTORIAL MODAL ============ */}
      <div
        className="tut-overlay"
        id="tutOverlay"
        role="dialog"
        aria-modal="true"
        aria-labelledby="tutTitle"
      >
        <div className="tut-card">
          <div className="tut-top">
            <span className="tut-step" id="tutStepLabel">
              Tutorial · Step 1 of 7
            </span>
            <button className="rb-btn" id="tutClose" type="button">
              Close
            </button>
          </div>
          <h2 id="tutTitle">Goal of the game</h2>
          <div id="tutBody" />
          <div className="tut-example" id="tutExample" />
          <div className="tut-dots" id="tutDots" aria-hidden="true" />
          <div className="tut-nav">
            <button className="bbtn disc sm" id="tutBack" type="button">
              Back
            </button>
            <span className="sp" />
            <button className="bbtn disc sm" id="tutSkip" type="button">
              Skip
            </button>
            <button className="bbtn play sm" id="tutNext" type="button">
              Next
            </button>
          </div>
          <p className="mt-3 text-[12.5px] text-[var(--mut)]">
            Reopen anytime with the Tutorial button at the top.
          </p>
        </div>
      </div>

      {/* ============ VICTORY / RUN OVER MODAL ============ */}
      <div
        className="overlay"
        id="overlay"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ovTitle"
      >
        <div className="ov-card">
          <div className="ov-badge" id="ovBadge" aria-hidden="true" />
          <div className="ov-kicker">All 8 Antes Cleared</div>
          <h2 id="ovTitle">Run Over</h2>
          <p id="ovText" />
          <div className="stats" id="ovStats" />
          <button className="bbtn play w-full" id="ovBtn" type="button">
            Start a New Run
          </button>
        </div>
      </div>
    </>
  );
}

export default function App() {
  return (
    <CellatroErrorBoundary>
      <CellatroTable />
    </CellatroErrorBoundary>
  );
}
