import React, { useState } from "react";
import "./App.css";

function App() {

  const [language, setLanguage] = useState("a^n b^n");
  const [string, setString] = useState("");
  const [p, setP] = useState("");
  const [splits, setSplits] = useState([]);
  const [selectedSplit, setSelectedSplit] = useState(null);
  const [pumpValue, setPumpValue] = useState(1);

  const generateSplits = () => {

    let s = string;
    let pumpingLength = parseInt(p);

    let results = [];

    for (let i = 0; i < pumpingLength; i++) {
      for (let j = i + 1; j <= pumpingLength; j++) {

        let x = s.substring(0, i);
        let y = s.substring(i, j);
        let z = s.substring(j);

        if (y.length > 0) {
          results.push({ x, y, z });
        }

      }
    }

    setSplits(results);
    setSelectedSplit(null);
  };

  const checkLanguage = (str) => {

    let countA = 0;
    let countB = 0;
    let i = 0;

    while (i < str.length && str[i] === "a") {
      countA++;
      i++;
    }

    while (i < str.length && str[i] === "b") {
      countB++;
      i++;
    }

    if (i !== str.length) return false;

    return countA === countB;
  };

  const renderBlocks = (x, y, z) => {

    let combined = x + y + z;

    return combined.split("").map((char, index) => {

      let color = "#ffffff";

      if (index < x.length)
        color = "#34D399";

      else if (index < x.length + y.length)
        color = "#FBBF24";

      else
        color = "#60A5FA";

      return (
        <span
          key={index}
          className="block"
          style={{ background: color }}
        >
          {char}
        </span>
      );

    });
  };

  let pumpedString = "";

  if (selectedSplit) {
    pumpedString =
      selectedSplit.x +
      selectedSplit.y.repeat(pumpValue) +
      selectedSplit.z;
  }

  let valid = checkLanguage(pumpedString);

  return (

    <div className="container">

      <h1 className="title">Pumping Lemma Visualizer</h1>

      <div className="card theorem">

        <h2>Pumping Lemma Theorem</h2>

        <p>
          If L is a regular language then there exists a pumping length <b>p</b>
          such that any string <b>s</b> in L with |s| ≥ p can be written as:
        </p>

        <p><b>s = xyz</b></p>

        <ul>
          <li>|xy| ≤ p</li>
          <li>|y| &gt; 0</li>
          <li>xy<sup>i</sup>z ∈ L for all i ≥ 0</li>
        </ul>

      </div>

      <div className="card">

        <h2>Inputs</h2>

        <div className="grid">

          <div>
            <label>Language</label>
            <input
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            />
          </div>

          <div>
            <label>String</label>
            <input
              placeholder="aaabbb"
              value={string}
              onChange={(e) => setString(e.target.value)}
            />
          </div>

          <div>
            <label>Pumping Length (p)</label>
            <input
              type="number"
              value={p}
              onChange={(e) => setP(e.target.value)}
            />
          </div>

          <div style={{ display: "flex", alignItems: "end" }}>
            <button onClick={generateSplits}>
              Generate Splits
            </button>
          </div>

        </div>

        <h3>Possible Splits</h3>

        {splits.map((item, index) => (
          <button
            key={index}
            className="splitButton"
            onClick={() => {
              setSelectedSplit(item);
              setPumpValue(1);
            }}
          >
            x="{item.x}" y="{item.y}" z="{item.z}"
          </button>
        ))}

      </div>

      <div className="card">

        <h2>Visualization</h2>

        {selectedSplit && (

          <div>

            <div className="visualStage">

              {renderBlocks(
                selectedSplit.x,
                selectedSplit.y,
                selectedSplit.z
              )}

              <div className="legend">
                x = green | y = yellow (pumped) | z = blue
              </div>

            </div>

            <h3>Pumping Control</h3>

            <input
              className="slider"
              type="range"
              min="0"
              max="10"
              value={pumpValue}
              onChange={(e) => setPumpValue(e.target.value)}
            />

            <p>i = {pumpValue}</p>

            <h3>Result</h3>

            <div className="visualStage">

              {pumpedString.split("").map((char, index) => {

                let color = "#ffffff";

                if (index < selectedSplit.x.length)
                  color = "#34D399";

                else if (index < selectedSplit.x.length + selectedSplit.y.length * pumpValue)
                  color = "#FBBF24";

                else
                  color = "#60A5FA";

                return (
                  <span
                    key={index}
                    className="block"
                    style={{ background: color }}
                  >
                    {char}
                  </span>
                );

              })}

            </div>

            <p className="result">
              xy^{pumpValue}z
            </p>

            <p className="result">
              {valid
                ? "✅ String is in the language"
                : "❌ String is NOT in the language"}
            </p>

          </div>

        )}

      </div>

    </div>

  );

}

export default App;