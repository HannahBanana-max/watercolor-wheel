import { useState } from "react";
import { ColorWheel } from "../components/ColorWheel";
import { mixRYB, rybToHex, type MixEntry } from "../lib/color";
import { nearestColorName } from "../lib/colorNames";

type MixColor = MixEntry & { id: string; hex: string };

const MAX_MIX = 6;

function normalizeEqual(ids: string[]): Record<string, number> {
  const n = ids.length;
  const result: Record<string, number> = {};
  if (n === 0) return result;
  const each = Math.round(100 / n);
  let total = 0;
  ids.forEach((id, i) => {
    const v = i === n - 1 ? 100 - total : each;
    result[id] = v;
    total += v;
  });
  return result;
}

function adjustProportion(
  proportions: Record<string, number>,
  mixIds: string[],
  changedId: string,
  newValue: number
): Record<string, number> {
  const value = Math.max(0, Math.min(100, newValue));
  const next = { ...proportions, [changedId]: value };
  const others = mixIds.filter((id) => id !== changedId);
  const remaining = 100 - value;
  if (others.length === 0) return next;
  const othersSum = others.reduce((s, id) => s + proportions[id], 0);
  if (othersSum === 0) {
    const each = Math.round(remaining / others.length);
    others.forEach((id, i) => {
      next[id] = i === others.length - 1 ? remaining - each * (others.length - 1) : each;
    });
  } else {
    let running = 0;
    others.forEach((id, i) => {
      if (i === others.length - 1) {
        next[id] = remaining - running;
      } else {
        const share = Math.round((proportions[id] / othersSum) * remaining);
        next[id] = share;
        running += share;
      }
    });
  }
  return next;
}

export function MixerScreen() {
  const [hue, setHue] = useState(10);
  const [saturation, setSaturation] = useState(0.7);
  const [lightness, setLightness] = useState(0.5);
  const [mix, setMix] = useState<MixColor[]>([]);
  const [proportions, setProportions] = useState<Record<string, number>>({});

  const currentHex = rybToHex(hue, saturation, lightness);

  const addCurrentToMix = () => {
    if (mix.length >= MAX_MIX) return;
    const entry: MixColor = {
      id: `c${Date.now()}${Math.random().toString(36).slice(2, 6)}`,
      hue,
      sat: saturation,
      light: lightness,
      hex: currentHex,
    };
    const nextMix = [...mix, entry];
    setMix(nextMix);
    setProportions(normalizeEqual(nextMix.map((c) => c.id)));
  };

  const removeFromMix = (id: string) => {
    const nextMix = mix.filter((c) => c.id !== id);
    setMix(nextMix);
    setProportions(normalizeEqual(nextMix.map((c) => c.id)));
  };

  const handleProportionChange = (id: string, value: number) => {
    setProportions((prev) => adjustProportion(prev, mix.map((c) => c.id), id, value));
  };

  const mixed =
    mix.length >= 2
      ? mixRYB(
          mix,
          mix.map((c) => proportions[c.id] / 100)
        )
      : null;
  const mixedHex = mixed ? rybToHex(mixed.hue, mixed.sat, mixed.light) : null;

  return (
    <div className="screen">
      <header className="header">
        <h1>Mélangeur</h1>
        <p className="subtitle">Toutes les couleurs de la roue, mélangées comme de la peinture</p>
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
        </div>

        <div className="picker-preview">
          <div className="picker-dot" style={{ background: currentHex }} />
          <span className="picker-name">{nearestColorName(currentHex)}</span>
          <button
            type="button"
            className="add-btn"
            onClick={addCurrentToMix}
            disabled={mix.length >= MAX_MIX}
          >
            + Ajouter au mélange
          </button>
        </div>

        {mix.length > 0 && (
          <div className="mix-proportions">
            {mix.map((c) => (
              <div key={c.id} className="mix-slot">
                <span className="dot" style={{ background: c.hex }} />
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={proportions[c.id] ?? 0}
                  onChange={(e) => handleProportionChange(c.id, Number(e.target.value))}
                  style={{ "--fill": `${proportions[c.id] ?? 0}%` } as React.CSSProperties}
                />
                <span className="pct">{proportions[c.id] ?? 0}%</span>
                <button
                  type="button"
                  className="remove-btn"
                  onClick={() => removeFromMix(c.id)}
                  aria-label="Retirer"
                >
                  ×
                </button>
              </div>
            ))}
            {mix.length >= 4 && (
              <p className="mud-warning">
                Au-delà de 3-4 couleurs, un vrai mélange aquarelle tourne au gris/boueux — c'est
                volontairement simulé ici aussi.
              </p>
            )}
          </div>
        )}
      </section>

      {mix.length > 0 && (
        <section className="result-card">
          <div className="compare-row">
            {mix.map((c, i) => (
              <span key={c.id} className="compare-dot-wrap">
                {i > 0 && <span className="compare-arrow">+</span>}
                <span className="compare-dot" style={{ background: c.hex }} />
              </span>
            ))}
            {mixedHex && <span className="compare-arrow">→</span>}
          </div>
          <div
            className="result-swatch"
            style={{ background: mixedHex ?? mix[0].hex }}
          />
          <span className="result-name">
            {mixedHex ? nearestColorName(mixedHex) : "Ajoute une 2e couleur pour mélanger"}
          </span>
        </section>
      )}
    </div>
  );
}
