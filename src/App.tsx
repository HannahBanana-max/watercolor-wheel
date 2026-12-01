import { useState } from "react";
import { ColorWheel } from "./components/ColorWheel";
import { SegmentedControl } from "./components/SegmentedControl";
import {
  getHarmonyColors,
  getMixSuggestion,
  mixRatioLabel,
  wheelHueToHex,
  type HarmonyType,
  type WheelType,
} from "./lib/color";
import "./App.css";

const WHEEL_OPTIONS: { value: WheelType; label: string }[] = [
  { value: "ryb", label: "Aquarelle" },
  { value: "rgb", label: "Écran" },
];

const HARMONY_OPTIONS: { value: HarmonyType; label: string }[] = [
  { value: "complementary", label: "Complémentaire" },
  { value: "analogous", label: "Analogue" },
  { value: "triadic", label: "Triadique" },
];

function App() {
  const [hue, setHue] = useState(10);
  const [saturation, setSaturation] = useState(0.7);
  const [lightness, setLightness] = useState(0.5);
  const [wheelType, setWheelType] = useState<WheelType>("ryb");
  const [harmonyType, setHarmonyType] = useState<HarmonyType>("complementary");

  const baseHex = wheelHueToHex(hue, saturation, lightness, wheelType);
  const harmonyColors = getHarmonyColors(hue, harmonyType);
  const markers = harmonyColors.map((h) => ({ hue: h.hue, isBase: h.label === "Base" }));
  const mix = getMixSuggestion(hue);

  return (
    <div className="app">
      <header className="header">
        <h1>Roue Chromatique</h1>
        <p className="subtitle">Aide au mélange pour l'aquarelle</p>
      </header>

      <section className="control-card">
        <span className="control-label">Modèle de couleur</span>
        <SegmentedControl options={WHEEL_OPTIONS} value={wheelType} onChange={setWheelType} />
      </section>

      <section className="control-card">
        <span className="control-label">Harmonie</span>
        <SegmentedControl options={HARMONY_OPTIONS} value={harmonyType} onChange={setHarmonyType} />
      </section>

      <section className="wheel-card">
        <ColorWheel
          hue={hue}
          saturation={saturation}
          lightness={lightness}
          wheelType={wheelType}
          markers={markers}
          onHueChange={setHue}
        />
        <div className="hex-readout" style={{ background: baseHex }}>
          <span>{baseHex}</span>
        </div>
      </section>

      <section className="sliders-card">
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

      <section className="palette-card">
        <h2>Palette actuelle</h2>
        <div className="palette-row">
          {harmonyColors.map((h) => {
            const hex = wheelHueToHex(h.hue, saturation, lightness, wheelType);
            return (
              <div key={h.label} className="palette-item">
                <div className="palette-swatch" style={{ background: hex }} />
                <span className="palette-name">{h.label}</span>
                <span className="palette-hex">{hex}</span>
              </div>
            );
          })}
        </div>
      </section>

      {wheelType === "ryb" && (
        <section className="mix-card">
          <h2>Suggestion de mélange</h2>
          <p>
            Mélange <strong>{mix.from.name}</strong> + <strong>{mix.to.name}</strong>
          </p>
          <div className="mix-bar">
            <span className="mix-chip">{mix.from.name}</span>
            <div
              className="mix-gradient"
              style={{
                background: `linear-gradient(90deg, ${wheelHueToHex(mix.from.hue, 0.75, 0.55, wheelType)}, ${wheelHueToHex(mix.to.hue, 0.75, 0.55, wheelType)})`,
              }}
            />
            <span className="mix-chip">{mix.to.name}</span>
          </div>
          <p className="mix-ratio">Proportions approx. : {mixRatioLabel(mix.ratio)}</p>
        </section>
      )}
    </div>
  );
}

export default App;
