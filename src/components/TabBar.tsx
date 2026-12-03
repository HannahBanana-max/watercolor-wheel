export type Tab = "wheel" | "mixer" | "reverseMixer" | "palettes";

type Props = {
  active: Tab;
  onChange: (tab: Tab) => void;
};

function WheelIcon({ active }: { active: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="9" stroke={active ? "#8455ea" : "#5c5345"} strokeWidth="1.8" />
      <circle cx="12" cy="12" r="3" fill={active ? "#8455ea" : "#5c5345"} />
    </svg>
  );
}

function MixerIcon({ active }: { active: boolean }) {
  const color = active ? "#8455ea" : "#5c5345";
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <circle cx="9" cy="9" r="5.5" fill={color} opacity="0.55" />
      <circle cx="15" cy="15" r="5.5" fill={color} />
    </svg>
  );
}

function ReverseMixerIcon({ active }: { active: boolean }) {
  const color = active ? "#8455ea" : "#5c5345";
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="9" r="5.5" fill={color} />
      <path d="M7 15.5 L17 15.5 L12 20.5 Z" fill={color} opacity="0.55" />
    </svg>
  );
}

function PalettesIcon({ active }: { active: boolean }) {
  const color = active ? "#8455ea" : "#5c5345";
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" stroke={color} strokeWidth="1.8" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" stroke={color} strokeWidth="1.8" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" stroke={color} strokeWidth="1.8" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" fill={color} />
    </svg>
  );
}

export function TabBar({ active, onChange }: Props) {
  return (
    <nav className="tab-bar">
      <button
        type="button"
        className={`tab-bar-item${active === "wheel" ? " active" : ""}`}
        onClick={() => onChange("wheel")}
        aria-label="Roue"
        aria-current={active === "wheel" ? "page" : undefined}
      >
        <WheelIcon active={active === "wheel"} />
      </button>
      <button
        type="button"
        className={`tab-bar-item${active === "mixer" ? " active" : ""}`}
        onClick={() => onChange("mixer")}
        aria-label="Mélangeur"
        aria-current={active === "mixer" ? "page" : undefined}
      >
        <MixerIcon active={active === "mixer"} />
      </button>
      <button
        type="button"
        className={`tab-bar-item${active === "reverseMixer" ? " active" : ""}`}
        onClick={() => onChange("reverseMixer")}
        aria-label="Mélangeur inversé"
        aria-current={active === "reverseMixer" ? "page" : undefined}
      >
        <ReverseMixerIcon active={active === "reverseMixer"} />
      </button>
      <button
        type="button"
        className={`tab-bar-item${active === "palettes" ? " active" : ""}`}
        onClick={() => onChange("palettes")}
        aria-label="Palettes"
        aria-current={active === "palettes" ? "page" : undefined}
      >
        <PalettesIcon active={active === "palettes"} />
      </button>
    </nav>
  );
}
