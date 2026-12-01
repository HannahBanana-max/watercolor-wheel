import { useState } from "react";
import { ColorWheel } from "./components/ColorWheel";
import { getHarmonies, getMixSuggestion, hslToHex, mixRatioLabel } from "./lib/color";
import "./App.css";

function App() {
  const [hue, setHue] = useState(10);
  const [saturation, setSaturation] = useState(0.7);
  const [lightness, setLightness] = useState(0.5);

  const baseHex = hslToHex({ h: hue, s: saturation, l: lightness });
  const harmonies = getHarmonies(hue);
  const mix = getMixSuggestion(hue);

  return (
    <div className="app">
      <header className="header">
        <h1>Roue Chromatique</h1>
        <p className="subtitle">Aide au mélange pour l'aquarelle</p>
      </header>

      <section className="wheel-section">
        <ColorWheel hue={hue} saturation={saturation} lightness={lightness} onHueChange={setHue} />
        <div className="hex-readout" style={{ background: baseHex }}>
          <span>{baseHex}</span>
        </div>
      </section>

      <section className="sliders">
        <label>
          Saturation
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(saturation * 100)}
            onChange={(e) => setSaturation(Number(e.target.value) / 100)}
          />
        </label>
        <label>
          Luminosité
          <input
            type="range"
            min={5}
            max={95}
            value={Math.round(lightness * 100)}
            onChange={(e) => setLightness(Number(e.target.value) / 100)}
          />
        </label>
      </section>

      <section className="mix-card">
        <h2>Suggestion de mélange</h2>
        <p>
          Mélange <strong>{mix.from.name}</strong> + <strong>{mix.to.name}</strong>
        </p>
        <div className="mix-bar">
          <div className="mix-chip" style={{ background: "transparent" }}>
            {mix.from.name}
          </div>
          <div className="mix-gradient" style={{ background: `linear-gradient(90deg, ${hslToHex({ h: mix.from.hue, s: 0.75, l: 0.55 })}, ${hslToHex({ h: mix.to.hue, s: 0.75, l: 0.55 })})` }} />
          <div className="mix-chip" style={{ background: "transparent" }}>
            {mix.to.name}
          </div>
        </div>
        <p className="mix-ratio">Proportions approx. : {mixRatioLabel(mix.ratio)}</p>
      </section>

      <section className="harmonies">
        <h2>Harmonies</h2>
        <div className="harmony-grid">
          {harmonies.map((h) => (
            <button
              key={h.label}
              className="harmony-swatch"
              onClick={() => setHue(h.hue)}
              style={{ background: hslToHex({ h: h.hue, s: saturation, l: lightness }) }}
            >
              <span>{h.label}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

export default App;
