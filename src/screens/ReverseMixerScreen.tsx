import { useState } from "react";
import { ColorWheel } from "../components/ColorWheel";
import { findMixRecipe, rybToHex } from "../lib/color";
import { nearestColorName } from "../lib/colorNames";

export function ReverseMixerScreen() {
  const [hue, setHue] = useState(10);
  const [saturation, setSaturation] = useState(0.7);
  const [lightness, setLightness] = useState(0.5);

  const targetHex = rybToHex(hue, saturation, lightness);
  const recipe = findMixRecipe(hue, saturation, lightness);
  const hexA = rybToHex(recipe.hueA, 0.78, lightness);
  const hexB = rybToHex(recipe.hueB, 0.78, lightness);
  const pctA = Math.round(recipe.weight * 100);
  const pctB = 100 - pctA;

  const quality =
    recipe.distance < 18 ? "good" : recipe.distance < 40 ? "ok" : "rough";
  const qualityLabel =
    recipe.distance < 18
      ? "Match très proche"
      : recipe.distance < 40
        ? "Match approximatif"
        : "Difficile à obtenir exactement";

  return (
    <div className="screen">
      <header className="header">
        <h1>Mélangeur inversé</h1>
        <p className="subtitle">Choisis la couleur que tu veux obtenir, on te dit quoi mélanger</p>
      </header>

      <section className="mixer-card">
        <ColorWheel
          hue={hue}
          saturation={saturation}
          lightness={lightness}
          markers={[{ hue, isBase: true }]}
          onHueChange={setHue}
        />

        <div className="mixer-fine-controls">
          <label>
            Saturation
            <input
              type="range"
              min={30}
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
              min={22}
              max={76}
              value={Math.round(lightness * 100)}
              onChange={(e) => setLightness(Number(e.target.value) / 100)}
              style={{ "--fill": `${((lightness * 100 - 22) / 54) * 100}%` } as React.CSSProperties}
            />
          </label>
        </div>

        <div className="picker-preview">
          <div className="picker-dot" style={{ background: targetHex }} />
          <span className="picker-name">{nearestColorName(targetHex)}</span>
        </div>
      </section>

      <section className="result-card">
        <div className="recipe-row">
          <div className="recipe-item">
            <div className="recipe-dot" style={{ background: hexA }} />
            <span className="recipe-name">{nearestColorName(hexA)}</span>
            <span className="recipe-pct">{pctA}%</span>
          </div>
          <span className="recipe-sign">+</span>
          <div className="recipe-item">
            <div className="recipe-dot" style={{ background: hexB }} />
            <span className="recipe-name">{nearestColorName(hexB)}</span>
            <span className="recipe-pct">{pctB}%</span>
          </div>
        </div>

        <div className="compare-wrap">
          <div className="compare-item">
            <div className="compare-swatch" style={{ background: targetHex }} />
            <span className="compare-label">Voulu</span>
          </div>
          <span className="compare-arrow-eq">≈</span>
          <div className="compare-item">
            <div className="compare-swatch" style={{ background: recipe.mixedHex }} />
            <span className="compare-label">Obtenu</span>
          </div>
        </div>

        <div className={`quality ${quality}`}>{qualityLabel}</div>
      </section>
    </div>
  );
}
