import React, { useState, useEffect } from "react";
import "./App.css";

// ─── Language definitions ────────────────────────────────────────────────────
const LANGUAGES = [
  {
    id: "anbn",
    label: "aⁿbⁿ  —  { aⁿbⁿ | n ≥ 0 }",
    regular: false,
    suggestP: (s) => Math.max(1, s.match(/^(a*)/)[1].length || 1),
    check: (s) => {
      const m = s.match(/^(a*)(b*)$/);
      if (!m) return false;
      return m[1].length === m[2].length;
    },
    exampleString: "aaabbb",
    proofSteps: [
      "Assume aⁿbⁿ is regular with pumping length p.",
      "Choose s = aᵖbᵖ ∈ L.  Clearly |s| = 2p ≥ p.",
      "Since |xy| ≤ p, both x and y lie entirely in the a-block.  So y = aᵏ for some k ≥ 1.",
      "Pump with i = 2:  xy²z = aᵖ⁺ᵏbᵖ.  Since k ≥ 1, there are more a's than b's.",
      "xy²z ∉ L — contradiction!  Therefore aⁿbⁿ is NOT regular. □",
    ],
  },
  {
    id: "astarbstar",
    label: "a*b* —  { aⁿbᵐ | n,m ≥ 0 }",
    regular: true,
    suggestP: () => 2,
    check: (s) => /^a*b*$/.test(s),
    exampleString: "aaabb",
    proofSteps: [
      "a*b* IS regular — accepted by a simple 2-state DFA.",
      "Pumping holds: choose y from the a-block.",
      "Pumping more a's still gives a string of the form a*b* ✓",
      "The pumping lemma is satisfied — no contradiction can be derived.",
      "Passing the lemma does NOT prove regularity; only violating it proves non-regularity.",
    ],
  },
  {
    id: "palindrome",
    label: "Palindromes  —  { w | w = wᴿ }",
    regular: false,
    suggestP: (s) => Math.ceil(s.length / 2),
    check: (s) => s === s.split("").reverse().join(""),
    exampleString: "aabbaa",
    proofSteps: [
      "Assume palindromes are regular with pumping length p.",
      "Choose s = aᵖbaᵖ ∈ L.  |s| = 2p+1 ≥ p.",
      "Since |xy| ≤ p, y = aᵏ lies entirely in the left a-block.",
      "Pump with i = 2:  xy²z has p+k a's on the left, p a's on the right.  Not a palindrome.",
      "xy²z ∉ L — contradiction!  Therefore palindromes are NOT regular. □",
    ],
  },
  {
    id: "anbn2",
    label: "aⁿbⁿaⁿ  —  { aⁿbⁿaⁿ | n ≥ 0 }",
    regular: false,
    suggestP: (s) => {
      const m = s.match(/^(a*)(b*)(a*)$/);
      return m ? Math.max(1, m[1].length) : 2;
    },
    check: (s) => {
      const m = s.match(/^(a*)(b*)(a*)$/);
      if (!m) return false;
      return m[1].length === m[2].length && m[2].length === m[3].length;
    },
    exampleString: "aabbaa",
    proofSteps: [
      "Assume aⁿbⁿaⁿ is regular with pumping length p.",
      "Choose s = aᵖbᵖaᵖ ∈ L.",
      "Since |xy| ≤ p, y = aᵏ lies in the first a-block.",
      "Pump with i = 2: first block has p+k a's, b-block and last a-block unchanged at p each.",
      "p+k ≠ p — contradiction!  Therefore aⁿbⁿaⁿ is NOT regular. □",
    ],
  },
  {
    id: "evenlength",
    label: "Even length  —  { w | |w| is even }",
    regular: true,
    suggestP: () => 2,
    check: (s) => s.length % 2 === 0,
    exampleString: "aabb",
    proofSteps: [
      "Even-length strings are regular — accepted by a 2-state DFA cycling on parity.",
      "Pumping holds: choose y of length 2 (even).",
      "Pumping y any number of times adds an even count → total length stays even.",
      "The pumping lemma is satisfied for this choice of y.",
      "This is a regular language — the lemma does not lead to a contradiction.",
    ],
  },
  {
    id: "prime",
    label: "aᵖ (prime)  —  { aⁿ | n is prime }",
    regular: false,
    suggestP: (s) => s.length,
    check: (s) => {
      if (!/^a+$/.test(s)) return false;
      const n = s.length;
      if (n < 2) return false;
      for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
      return true;
    },
    exampleString: "aaaaa",
    proofSteps: [
      "Assume prime-length a-strings are regular with pumping length p.",
      "Choose s = aᵍ where q is a prime ≥ p.",
      "Split: y = aᵏ for some 1 ≤ k ≤ p.",
      "Pump with i = q+1: |xy^(q+1)z| = q + q·k = q(1+k).  Since 1+k ≥ 2 and q ≥ 2, this is composite.",
      "xy^(q+1)z ∉ L — contradiction!  Therefore this language is NOT regular. □",
    ],
  },
];

// ─── Component ───────────────────────────────────────────────────────────────
export default function App() {
  const [activeTab, setActiveTab] = useState("demo"); 
  const [langId, setLangId] = useState("anbn");
  const [inputString, setInputString] = useState("");
  const [p, setP] = useState("");
  const [splits, setSplits] = useState([]);
  const [selectedSplit, setSelectedSplit] = useState(null);
  const [pumpI, setPumpI] = useState(1);
  const [inputError, setInputError] = useState("");
  const [animKey, setAnimKey] = useState(0); 

  const lang = LANGUAGES.find((l) => l.id === langId);

  // Auto-suggest p when string or language changes
  useEffect(() => {
    if (inputString && lang) {
      const suggested = lang.suggestP(inputString);
      setP(String(suggested));
    }
  }, [inputString, langId, lang]);

  // Clear splits when language changes
  useEffect(() => {
    setSplits([]);
    setSelectedSplit(null);
    setInputError("");
  }, [langId]);

  const handleGenerate = () => {
    const pNum = parseInt(p);
    setInputError("");

    if (!inputString) {
      setInputError("Please enter a string.");
      return;
    }
    if (!lang.check(inputString)) {
      setInputError(`"${inputString}" is not in ${lang.label.split("—")[0].trim()}. Try: ${lang.exampleString}`);
      return;
    }
    if (isNaN(pNum) || pNum < 1) {
      setInputError("Pumping length p must be a positive integer.");
      return;
    }
    if (inputString.length < pNum) {
      setInputError(`String length (${inputString.length}) must be ≥ p (${pNum}). Use a longer string or smaller p.`);
      return;
    }

    const results = [];
    for (let i = 0; i <= inputString.length; i++) {
      for (let j = i + 1; j <= inputString.length; j++) {
        const x = inputString.slice(0, i);
        const y = inputString.slice(i, j);
        const z = inputString.slice(j);
        const condY = y.length >= 1;
        const condXY = x.length + y.length <= pNum;
        results.push({ x, y, z, condY, condXY, valid: condY && condXY });
      }
    }
    setSplits(results);
    setSelectedSplit(null);
  };

  const handleSelectSplit = (split) => {
    setSelectedSplit(split);
    setPumpI(1);
    setAnimKey((k) => k + 1);
  };

  const handleUseExample = () => {
    setInputString(lang.exampleString);
    setSplits([]);
    setSelectedSplit(null);
  };

  const pumpedString = selectedSplit
    ? selectedSplit.x + selectedSplit.y.repeat(pumpI) + selectedSplit.z
    : "";
  const pumpedValid = pumpedString ? lang.check(pumpedString) : null;

  const contradictionI =
    selectedSplit && !lang.regular
      ? [0, 1, 2, 3, 4, 5, 6].find(
          (i) => !lang.check(selectedSplit.x + selectedSplit.y.repeat(i) + selectedSplit.z)
        )
      : null;

  const renderBlocks = (x, y, z, animateKey) => {
    return (x + y + z).split("").map((ch, idx) => {
      let cls = "block";
      if (idx < x.length) cls += " block-x";
      else if (idx < x.length + y.length) cls += " block-y";
      else cls += " block-z";
      return (
        <span key={`${animateKey}-${idx}`} className={cls} style={{ animationDelay: `${idx * 0.03}s` }}>
          {ch}
        </span>
      );
    });
  };

  const renderPumpedBlocks = (split, i, key) => {
    const { x, y, z } = split;
    const pumped = x + y.repeat(i) + z;
    return pumped.split("").map((ch, idx) => {
      let cls = "block";
      if (idx < x.length) cls += " block-x";
      else if (idx < x.length + y.length * i) cls += " block-y";
      else cls += " block-z";
      return (
        <span key={`${key}-p-${idx}`} className={cls} style={{ animationDelay: `${idx * 0.025}s` }}>
          {ch}
        </span>
      );
    });
  };

  const allIRows = selectedSplit
    ? [0, 1, 2, 3, 4, 5].map((i) => {
        const s = selectedSplit.x + selectedSplit.y.repeat(i) + selectedSplit.z;
        return { i, s: s || "ε", inL: lang.check(s) };
      })
    : [];

  const validSplits = splits.filter((s) => s.valid);

  return (
    <div className="app">
      {/* ── Header ── */}
      <header className="header">
        <div className="header-inner">
          <h1 className="header-title">
            Pumping Lemma <span className="accent">Visualizer</span>
          </h1>
          <p className="header-sub">
            Interactively partition strings, pump the middle segment, and discover why certain languages cannot be regular.
          </p>
        </div>
        <div className="header-formula">
          <span className="fx">x</span>
          {" · "}
          <span className="fy">
            y<sup>i</sup>
          </span>
          {" · "}
          <span className="fz">z</span>
          <div className="formula-sub">∀ i ≥ 0, xy<sup>i</sup>z ∈ L</div>
        </div>
      </header>

      {/* ── Tab nav ── */}
      <nav className="tab-nav">
        {[
          { id: "demo", label: "Interactive Demo" },
          { id: "theory", label: "Theorem & Strategy" },
          { id: "proofs", label: "Proof Walkthroughs" },
        ].map((t) => (
          <button
            key={t.id}
            className={`tab-btn${activeTab === t.id ? " active" : ""}`}
            onClick={() => setActiveTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <main className="main">
        {/* ══════════════════════════════════════════════
            DEMO TAB
        ══════════════════════════════════════════════ */}
        {activeTab === "demo" && (
          <div className="tab-content">
            {/* Step 1 — Language */}
            <section className="card">
              <div className="step-badge">01</div>
              <h2 className="card-title">Choose a Language</h2>
              <div className="lang-grid">
                {LANGUAGES.map((l) => (
                  <button
                    key={l.id}
                    className={`lang-btn${langId === l.id ? " active" : ""}`}
                    onClick={() => setLangId(l.id)}
                  >
                    <span className="lang-name">{l.label.split("—")[0].trim()}</span>
                    <span className={`lang-badge ${l.regular ? "badge-regular" : "badge-notregular"}`}>
                      {l.regular ? "regular" : "not regular"}
                    </span>
                  </button>
                ))}
              </div>
            </section>

            {/* Step 2 — Input */}
            <section className="card">
              <div className="step-badge">02</div>
              <h2 className="card-title">Enter a String in the Language</h2>
              <div className="input-row">
                <input
                  type="text"
                  className="text-input"
                  placeholder={`e.g. ${lang.exampleString}`}
                  value={inputString}
                  onChange={(e) => {
                    setInputString(e.target.value);
                    setInputError("");
                    setSplits([]);
                    setSelectedSplit(null);
                  }}
                  onKeyDown={(e) => e.key === "Enter" && handleGenerate()}
                />
                <button className="btn btn-ghost" onClick={handleUseExample}>
                  Use example
                </button>
              </div>
              <div className="input-row" style={{ marginTop: 10 }}>
                <div className="p-input-wrap">
                  <label className="input-label">Pumping length p</label>
                  <input
                    type="number"
                    className="text-input"
                    style={{ width: 110 }}
                    value={p}
                    min={1}
                    onChange={(e) => setP(e.target.value)}
                  />
                </div>
                <button className="btn btn-primary" onClick={handleGenerate}>
                  Generate Splits →
                </button>
              </div>
              {inputError && <p className="error-msg">{inputError}</p>}
            </section>

            {/* Step 3 — Splits (Only Valid Partitions) */}
            {splits.length > 0 && (
              <section className="card">
                <div className="step-badge">03</div>
                <h2 className="card-title">
                  Choose a Partition x · y · z
                </h2>
                <p className="card-sub">
                  Valid splits satisfy both <strong>|y| ≥ 1</strong> and{" "}
                  <strong>|xy| ≤ p = {p}</strong>. Only valid splits can be pumped.
                </p>

                <div className="splits-section">
                  {validSplits.length > 0 ? (
                    <>
                      <div className="splits-group-label valid-label">
                        ✓ Valid partitions ({validSplits.length})
                      </div>
                      <div className="splits-list">
                        {validSplits.map((sp, idx) => (
                          <button
                            key={idx}
                            className={`split-btn${selectedSplit === sp ? " active" : ""}`}
                            onClick={() => handleSelectSplit(sp)}
                          >
                            <span className="split-x">x="{sp.x || "ε"}"</span>
                            <span className="split-sep"> · </span>
                            <span className="split-y">y="{sp.y}"</span>
                            <span className="split-sep"> · </span>
                            <span className="split-z">z="{sp.z || "ε"}"</span>
                            <span className="split-meta">
                              |y|={sp.y.length} |xy|={sp.x.length + sp.y.length}
                            </span>
                          </button>
                        ))}
                      </div>
                    </>
                  ) : (
                     <p className="error-msg" style={{ marginTop: 10 }}>
                      No valid partitions found for this string and p value.
                    </p>
                  )}
                </div>
              </section>
            )}

            {/* Step 4 — Visualize & Pump */}
            {selectedSplit && (
              <section className="card">
                <div className="step-badge">04</div>
                <h2 className="card-title">Visualize & Pump</h2>

                {/* Condition badges */}
                <div className="cond-row">
                  <span className={`cond-pill ${selectedSplit.condY ? "cond-ok" : "cond-fail"}`}>
                    {selectedSplit.condY ? "✓" : "✗"} |y| = {selectedSplit.y.length} ≥ 1
                  </span>
                  <span className={`cond-pill ${selectedSplit.condXY ? "cond-ok" : "cond-fail"}`}>
                    {selectedSplit.condXY ? "✓" : "✗"} |xy| = {selectedSplit.x.length + selectedSplit.y.length} ≤ p={p}
                  </span>
                  <span className="cond-pill cond-neutral">|z| = {selectedSplit.z.length}</span>
                </div>

                {/* Original partition visual */}
                <div className="vis-label">Original string partitioned:</div>
                <div className="part-legend">
                  <span className="leg-x">x (prefix)</span>
                  <span className="leg-y">y (pumpable)</span>
                  <span className="leg-z">z (suffix)</span>
                </div>
                <div className="vis-stage" key={`orig-${animKey}`}>
                  {renderBlocks(selectedSplit.x, selectedSplit.y, selectedSplit.z, `orig-${animKey}`)}
                </div>

                {/* Pump slider */}
                <div className="pump-controls">
                  <label className="pump-label">
                    Repeat y exactly <strong>{pumpI}</strong> time{pumpI !== 1 ? "s" : ""} (i = {pumpI})
                  </label>
                  <input
                    type="range"
                    className="pump-slider"
                    min={0}
                    max={6}
                    value={pumpI}
                    onChange={(e) => {
                      setPumpI(parseInt(e.target.value));
                      setAnimKey((k) => k + 1);
                    }}
                  />
                  <div className="slider-ticks">
                    {[0, 1, 2, 3, 4, 5, 6].map((v) => (
                      <span key={v} className={v === pumpI ? "tick active-tick" : "tick"}>
                        {v}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Pumped result */}
                <div className="vis-label">
                  xy<sup>{pumpI}</sup>z ={" "}
                  <span className="mono">{pumpedString || "ε"}</span>
                </div>
                <div className="vis-stage" key={`pump-${animKey}-${pumpI}`}>
                  {renderPumpedBlocks(selectedSplit, pumpI, `pump-${animKey}-${pumpI}`)}
                </div>

                {/* Verdict */}
                <div className={`verdict ${pumpedValid ? "verdict-ok" : "verdict-fail"}`}>
                  <span className="verdict-dot" />
                  {pumpedValid
                    ? `xy${pumpI}z = "${pumpedString}" is IN the language ✓`
                    : `xy${pumpI}z = "${pumpedString || "ε"}" is NOT in the language ✗`}
                </div>

                {/* Contradiction summary */}
                {contradictionI !== undefined && contradictionI !== null && (
                  <div className="contradiction-box">
                    <div className="contra-title">Contradiction found!</div>
                    <p className="contra-text">
                      For this partition, pumping with <strong>i = {contradictionI}</strong> gives{" "}
                      <span className="mono">
                        "
                        {selectedSplit.x +
                          selectedSplit.y.repeat(contradictionI) +
                          selectedSplit.z || "ε"}
                        "
                      </span>{" "}
                      which is <strong>not in the language</strong>. Since the pumping lemma
                      requires xy<sup>i</sup>z ∈ L for <em>all</em> i ≥ 0, this partition cannot
                      be pumped — use this in your proof!
                    </p>
                  </div>
                )}

                {lang.regular && (
                  <div className="info-box">
                    <strong>Note:</strong> This language is regular. No matter what valid partition
                    you choose, pumping will always keep the string in L — the lemma holds for all i.
                  </div>
                )}

                {/* All-i table */}
                <h3 className="subtable-title">All pumping values (i = 0 … 5)</h3>
                <div className="table-wrap">
                  <table className="pump-table">
                    <thead>
                      <tr>
                        <th>i</th>
                        <th>
                          xy<sup>i</sup>z
                        </th>
                        <th>|string|</th>
                        <th>In L?</th>
                      </tr>
                    </thead>
                    <tbody>
                      {allIRows.map(({ i, s, inL }) => (
                        <tr key={i} className={i === pumpI ? "active-row" : ""}>
                          <td className="td-i">{i}</td>
                          <td className="td-str">{s}</td>
                          <td className="td-len">{s === "ε" ? 0 : s.length}</td>
                          <td className={inL ? "td-yes" : "td-no"}>{inL ? "✓ yes" : "✗ no"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </div>
        )}

        {/* ══════════════════════════════════════════════
            THEORY TAB
        ══════════════════════════════════════════════ */}
        {activeTab === "theory" && (
          <div className="tab-content theory-content">
            <section className="card">
              <h2 className="card-title">The Pumping Lemma</h2>
              <div className="theorem-box">
                If L is a <strong>regular language</strong>, then there exists a pumping length{" "}
                <strong>p ≥ 1</strong> such that every string <strong>s ∈ L</strong> with{" "}
                <strong>|s| ≥ p</strong> can be written as <strong>s = xyz</strong> satisfying:
              </div>
              <div className="conditions-list">
                <div className="cond-item">
                  <span className="cond-num">1</span>
                  <div>
                    <strong>|y| ≥ 1</strong> — the middle segment y must be non-empty
                  </div>
                </div>
                <div className="cond-item">
                  <span className="cond-num">2</span>
                  <div>
                    <strong>|xy| ≤ p</strong> — x and y together fit within the pumping length
                  </div>
                </div>
                <div className="cond-item">
                  <span className="cond-num">3</span>
                  <div>
                    <strong>
                      xy<sup>i</sup>z ∈ L for all i ≥ 0
                    </strong>{" "}
                    — repeating y any number of times (including 0) keeps the string in L
                  </div>
                </div>
              </div>
            </section>

            <section className="card">
              <h2 className="card-title">Why It Works — The DFA Cycle</h2>
              <p className="card-prose">
                A DFA with <strong>p states</strong> must revisit some state when reading a string
                longer than p characters (pigeonhole principle). The substring read during that
                repeated cycle is <span className="fy-inline">y</span>. Looping around the cycle
                zero or more times always returns to the same state — so the string is always
                accepted.
              </p>
              {/* DFA diagram */}
              <div className="dfa-diagram">
                <svg viewBox="0 0 480 130" width="100%">
                  <defs>
                    <marker id="arr" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
                      <path d="M1 1L6 3.5L1 6" fill="none" stroke="currentColor" strokeWidth="1.2" />
                    </marker>
                  </defs>
                  {/* States */}
                  <circle cx="60" cy="65" r="24" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.3" />
                  <text x="60" y="70" textAnchor="middle" fontSize="12" fill="currentColor" opacity="0.6">q₀</text>
                  <line x1="22" y1="65" x2="35" y2="65" stroke="currentColor" strokeWidth="1" opacity="0.4" markerEnd="url(#arr)" />

                  <circle cx="200" cy="65" r="24" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.3" />
                  <text x="200" y="70" textAnchor="middle" fontSize="12" fill="currentColor" opacity="0.6">qⱼ</text>

                  <circle cx="360" cy="65" r="24" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.3" />
                  <circle cx="360" cy="65" r="20" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.2" />
                  <text x="360" y="70" textAnchor="middle" fontSize="12" fill="currentColor" opacity="0.6">qₐ</text>

                  {/* x arrow */}
                  <path d="M84 65 L175 65" stroke="#60A5FA" strokeWidth="1.5" fill="none" markerEnd="url(#arr)" />
                  <text x="130" y="55" textAnchor="middle" fontSize="11" fill="#60A5FA">x</text>

                  {/* y loop */}
                  <path d="M214 43 Q240 8 266 43 Q252 60 234 63 Q218 60 214 43" stroke="#34D399" strokeWidth="1.5" fill="none" markerEnd="url(#arr)" />
                  <text x="240" y="12" textAnchor="middle" fontSize="11" fill="#34D399">y (cycle)</text>

                  {/* z arrow */}
                  <path d="M224 65 L335 65" stroke="#FBBF24" strokeWidth="1.5" fill="none" markerEnd="url(#arr)" />
                  <text x="280" y="55" textAnchor="middle" fontSize="11" fill="#FBBF24">z</text>

                  <text x="240" y="118" textAnchor="middle" fontSize="10" fill="currentColor" opacity="0.4">
                    repeating the cycle = pumping y any number of times
                  </text>
                </svg>
              </div>
            </section>

            <section className="card">
              <h2 className="card-title">5-Step Proof Strategy</h2>
              <div className="steps-list">
                {[
                  ["Assume", "For contradiction: assume L is regular. Then a pumping length p exists."],
                  ["Choose", "Pick a clever string s ∈ L with |s| ≥ p. Your choice should force y into a constrained region."],
                  ["Consider all splits", "The adversary picks the split s = xyz satisfying |y| ≥ 1 and |xy| ≤ p. You cannot choose — you must handle every valid split."],
                  ["Find a contradiction", "For every valid split, find some i ≥ 0 such that xyⁱz ∉ L."],
                  ["Conclude", "Contradiction — the lemma requires xyⁱz ∈ L for all i ≥ 0, but you found one that isn't. L cannot be regular. □"],
                ].map(([title, text], i) => (
                  <div key={i} className="step-item">
                    <span className="step-num">{i + 1}</span>
                    <div>
                      <strong>{title}:</strong> {text}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="card">
              <h2 className="card-title">Common Mistakes</h2>
              <div className="mistakes-grid">
                {[
                  ["You cannot choose the split", "The adversary picks xyz. Your proof must work for every valid partition, not just one convenient one."],
                  ["i = 0 is valid", "Pumping zero times (removing y entirely) must also keep the string in L. This is often the easiest contradiction."],
                  ["Passing ≠ regular", "A language satisfying the pumping lemma isn't necessarily regular. The lemma only lets you prove non-regularity when violated."],
                  ["p is unknown", "You don't know the exact value of p — only that it exists. Your proof must work for all possible p ≥ 1."],
                ].map(([title, text], i) => (
                  <div key={i} className="mistake-card">
                    <div className="mistake-title">⚠ {title}</div>
                    <div className="mistake-text">{text}</div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* ══════════════════════════════════════════════
            PROOFS TAB
        ══════════════════════════════════════════════ */}
        {activeTab === "proofs" && (
          <div className="tab-content">
            <p className="proofs-intro">
              Step-by-step proofs for each language. Click{" "}
              <strong>Load in Demo</strong> to see it live in the visualizer.
            </p>
            <div className="proofs-grid">
              {LANGUAGES.map((l) => (
                <section key={l.id} className={`card proof-card ${l.regular ? "proof-regular" : "proof-notregular"}`}>
                  <div className={`proof-tag ${l.regular ? "tag-regular" : "tag-notregular"}`}>
                    {l.regular ? "Regular" : "Not Regular"}
                  </div>
                  <h2 className="proof-title">{l.label.split("—")[0].trim()}</h2>
                  <div className="proof-def">{l.label.split("—")[1]?.trim()}</div>
                  <ol className="proof-steps">
                    {l.proofSteps.map((step, i) => (
                      <li key={i} className="proof-step">
                        <span className="proof-step-num">{i + 1}</span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                  <button
                    className="btn btn-load"
                    onClick={() => {
                      setLangId(l.id);
                      setInputString(l.exampleString);
                      setSplits([]);
                      setSelectedSplit(null);
                      setActiveTab("demo");
                    }}
                  >
                    Load in Demo →
                  </button>
                </section>
              ))}
            </div>
          </div>
        )}
      </main>

      <footer className="footer">
        <span>Pumping Lemma Visualizer</span>
      </footer>
    </div>
  );
}