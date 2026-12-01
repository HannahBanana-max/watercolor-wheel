import { useState } from "react";
import { randomHex, randomRampPalette } from "../lib/color";
import { nearestColorName } from "../lib/colorNames";
import { SegmentedControl } from "../components/SegmentedControl";
import { RENDER_STYLE_OPTIONS, type RenderStyle } from "../lib/renderStyle";

type Swatch = { hex: string; locked: boolean };
type SuggestedPalette = { colors: string[]; name: string };

const SUGGESTION_COUNT = 6;

function makeInitialPalette(): Swatch[] {
  return Array.from({ length: 5 }, () => ({ hex: randomHex(), locked: false }));
}

function nameForRamp(colors: string[]): string {
  const first = nearestColorName(colors[0]);
  const last = nearestColorName(colors[colors.length - 1]);
  return first === last ? first : `${first} & ${last}`;
}

function makeSuggestions(): SuggestedPalette[] {
  return Array.from({ length: SUGGESTION_COUNT }, () => {
    const colors = randomRampPalette();
    return { colors, name: nameForRamp(colors) };
  });
}

function LockIcon({ locked }: { locked: boolean }) {
  return locked ? (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <rect x="5" y="11" width="14" height="10" rx="2" fill="currentColor" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" stroke="currentColor" strokeWidth="2" fill="none" />
    </svg>
  ) : (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <rect x="5" y="11" width="14" height="10" rx="2" fill="currentColor" opacity="0.35" />
      <path d="M8 11V7a4 4 0 0 1 7.46-2" stroke="currentColor" strokeWidth="2" fill="none" />
    </svg>
  );
}

type Props = {
  renderStyle: RenderStyle;
  onRenderStyleChange: (style: RenderStyle) => void;
};

export function PalettesScreen({ renderStyle, onRenderStyleChange }: Props) {
  const isWatercolor = renderStyle === "watercolor";
  const [swatches, setSwatches] = useState<Swatch[]>(makeInitialPalette);
  const [suggestions, setSuggestions] = useState<SuggestedPalette[]>(makeSuggestions);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const generate = () => {
    setSwatches((prev) => prev.map((s) => (s.locked ? s : { ...s, hex: randomHex() })));
    setSuggestions(makeSuggestions());
  };

  const toggleLock = (index: number) => {
    setSwatches((prev) => prev.map((s, i) => (i === index ? { ...s, locked: !s.locked } : s)));
  };

  const applySuggestion = (colors: string[]) => {
    setSwatches(colors.map((hex) => ({ hex, locked: false })));
  };

  const copyName = async (index: number, name: string) => {
    try {
      await navigator.clipboard.writeText(name);
    } catch {
      // Clipboard API unavailable (e.g. insecure context); the name is still visible to copy by hand.
    }
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex((current) => (current === index ? null : current)), 1200);
  };

  return (
    <div className="screen">
      <header className="header">
        <h1>Palettes</h1>
        <p className="subtitle">Génère des palettes de couleurs, verrouille tes coups de cœur</p>
      </header>

      <section className="control-card">
        <span className="control-label">Rendu</span>
        <SegmentedControl options={RENDER_STYLE_OPTIONS} value={renderStyle} onChange={onRenderStyleChange} />
      </section>

      <button type="button" className="generate-button" onClick={generate}>
        Générer
      </button>

      <section className="main-palette-card">
        <div className="main-palette-strip">
          {swatches.map((swatch, index) => (
            <div
              key={index}
              className={`main-palette-swatch${isWatercolor ? " watercolor-swatch" : ""}`}
              style={{ backgroundColor: swatch.hex }}
            />
          ))}
        </div>
        <div className="main-palette-controls">
          {swatches.map((swatch, index) => {
            const name = nearestColorName(swatch.hex);
            return (
              <div key={index} className="main-palette-control">
                <button
                  type="button"
                  className={`lock-button-sm${swatch.locked ? " active" : ""}`}
                  onClick={() => toggleLock(index)}
                  aria-label={swatch.locked ? "Déverrouiller" : "Verrouiller"}
                >
                  <LockIcon locked={swatch.locked} />
                </button>
                <button type="button" className="name-button-sm" onClick={() => copyName(index, name)}>
                  {copiedIndex === index ? "Copié !" : name}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      <section className="suggestions-section">
        <h2>Autres associations</h2>
        <div className="suggestions-grid">
          {suggestions.map((suggestion, index) => (
            <button
              type="button"
              key={index}
              className="suggestion-card"
              onClick={() => applySuggestion(suggestion.colors)}
            >
              <div className="suggestion-strip">
                {suggestion.colors.map((hex, i) => (
                  <div
                    key={i}
                    className={`suggestion-swatch${isWatercolor ? " watercolor-swatch" : ""}`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
              <span className="suggestion-name">{suggestion.name}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
