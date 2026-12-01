import { useState } from "react";
import { ColorWheel } from "../components/ColorWheel";
import { SegmentedControl } from "../components/SegmentedControl";
import { getHarmonyColors, rybToHex, type HarmonyType } from "../lib/color";
import { nearestColorName } from "../lib/colorNames";
import { RENDER_STYLE_OPTIONS, type RenderStyle } from "../lib/renderStyle";

const HARMONY_OPTIONS: { value: HarmonyType; label: string }[] = [
  { value: "complementary", label: "Complémentaire" },
  { value: "analogous", label: "Analogue" },
  { value: "triadic", label: "Triadique" },
];

type Props = {
  renderStyle: RenderStyle;
  onRenderStyleChange: (style: RenderStyle) => void;
};

export function WheelScreen({ renderStyle, onRenderStyleChange }: Props) {
  const [hue, setHue] = useState(10);
  const [saturation, setSaturation] = useState(0.7);
  const [lightness, setLightness] = useState(0.5);
  const [harmonyType, setHarmonyType] = useState<HarmonyType>("complementary");

  const harmonyColors = getHarmonyColors(hue, harmonyType);
  const markers = harmonyColors.map((h) => ({ hue: h.hue, isBase: h.label === "Base" }));
  const isWatercolor = renderStyle === "watercolor";

  return (
    <div className="screen">
      <header className="header">
        <h1>Roue Chromatique</h1>
        <p className="subtitle">Aide au mélange pour l'aquarelle</p>
      </header>

      <section className="control-card">
        <span className="control-label">Rendu</span>
        <SegmentedControl options={RENDER_STYLE_OPTIONS} value={renderStyle} onChange={onRenderStyleChange} />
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
          markers={markers}
          onHueChange={setHue}
        />
        <div className="palette-row">
          {harmonyColors.map((h) => {
            const hex = rybToHex(h.hue, saturation, lightness);
            return (
              <div key={h.label} className="palette-item">
                <div
                  className={`palette-swatch${isWatercolor ? " watercolor-swatch blob" : ""}`}
                  style={{ backgroundColor: hex }}
                />
                <span className="palette-name">{h.label}</span>
                <span className="palette-hex">{nearestColorName(hex)}</span>
              </div>
            );
          })}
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
            style={{ "--fill": `${Math.round(saturation * 100)}%` } as React.CSSProperties}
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
            style={{ "--fill": `${((lightness * 100 - 5) / 90) * 100}%` } as React.CSSProperties}
          />
        </label>
      </section>
    </div>
  );
}
