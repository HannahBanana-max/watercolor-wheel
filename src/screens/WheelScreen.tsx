import { useState } from "react";
import { ColorWheel } from "../components/ColorWheel";
import { SegmentedControl } from "../components/SegmentedControl";
import {
  getHarmonyColors,
  getMixSuggestion,
  mixRatioLabel,
  rybToHex,
  type HarmonyType,
} from "../lib/color";

const HARMONY_OPTIONS: { value: HarmonyType; label: string }[] = [
  { value: "complementary", label: "Complémentaire" },
  { value: "analogous", label: "Analogue" },
  { value: "triadic", label: "Triadique" },
];

export function WheelScreen() {
  const [hue, setHue] = useState(10);
  const [saturation, setSaturation] = useState(0.7);
  const [lightness, setLightness] = useState(0.5);
  const [harmonyType, setHarmonyType] = useState<HarmonyType>("complementary");

  const baseHex = rybToHex(hue, saturation, lightness);
  const harmonyColors = getHarmonyColors(hue, harmonyType);
  const markers = harmonyColors.map((h) => ({ hue: h.hue, isBase: h.label === "Base" }));
  const mix = getMixSuggestion(hue);

  return (
    <div className="screen">
      <header className="header">
        <h1>Roue Chromatique</h1>
        <p className="subtitle">Aide au mélange pour l'aquarelle</p>
      </header>

      <section className="control-card">
        <span className="control-label">Harmonie</span>
        <SegmentedControl options={HARMONY_OPTIONS} value={harmonyType} onChange={setHarmonyType} />
      </section>

      <section className="wheel-card">
        <ColorWheel
          hue={hue}
          saturation={saturation}
          lightness={lightness}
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
        <h2>Palette de la roue</h2>
        <div className="palette-row">
          {harmonyColors.map((h) => {
            const hex = rybToHex(h.hue, saturation, lightness);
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
              background: `linear-gradient(90deg, ${rybToHex(mix.from.hue, 0.75, 0.55)}, ${rybToHex(mix.to.hue, 0.75, 0.55)})`,
            }}
          />
          <span className="mix-chip">{mix.to.name}</span>
        </div>
        <p className="mix-ratio">Proportions approx. : {mixRatioLabel(mix.ratio)}</p>
      </section>
    </div>
  );
}
