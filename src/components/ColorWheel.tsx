import { useCallback, useRef } from "react";
import { hslToHex, normalizeHue } from "../lib/color";

type Props = {
  hue: number;
  saturation: number;
  lightness: number;
  onHueChange: (hue: number) => void;
};

const SIZE = 280;
const CENTER = SIZE / 2;
const RADIUS = SIZE / 2 - 4;

export function ColorWheel({ hue, saturation, lightness, onHueChange }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const dragging = useRef(false);

  const hueFromEvent = useCallback((clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    const x = clientX - rect.left - rect.width / 2;
    const y = clientY - rect.top - rect.height / 2;
    const angle = (Math.atan2(y, x) * 180) / Math.PI;
    return normalizeHue(angle + 90);
  }, []);

  const handlePointer = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      if (!dragging.current) return;
      const h = hueFromEvent(e.clientX, e.clientY);
      if (h !== null) onHueChange(h);
    },
    [hueFromEvent, onHueChange]
  );

  const start = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      dragging.current = true;
      (e.target as Element).setPointerCapture?.(e.pointerId);
      const h = hueFromEvent(e.clientX, e.clientY);
      if (h !== null) onHueChange(h);
    },
    [hueFromEvent, onHueChange]
  );

  const stop = useCallback(() => {
    dragging.current = false;
  }, []);

  const segments = [];
  const steps = 72;
  for (let i = 0; i < steps; i++) {
    const a0 = (i / steps) * 360 - 90;
    const a1 = ((i + 1) / steps) * 360 - 90;
    const x0 = CENTER + RADIUS * Math.cos((a0 * Math.PI) / 180);
    const y0 = CENTER + RADIUS * Math.sin((a0 * Math.PI) / 180);
    const x1 = CENTER + RADIUS * Math.cos((a1 * Math.PI) / 180);
    const y1 = CENTER + RADIUS * Math.sin((a1 * Math.PI) / 180);
    const segHue = (i / steps) * 360;
    segments.push(
      <path
        key={i}
        d={`M ${CENTER} ${CENTER} L ${x0} ${y0} A ${RADIUS} ${RADIUS} 0 0 1 ${x1} ${y1} Z`}
        fill={hslToHex({ h: segHue, s: 0.75, l: 0.55 })}
      />
    );
  }

  const markerAngle = ((hue - 90) * Math.PI) / 180;
  const markerR = RADIUS * 0.82;
  const markerX = CENTER + markerR * Math.cos(markerAngle);
  const markerY = CENTER + markerR * Math.sin(markerAngle);

  return (
    <svg
      ref={svgRef}
      width={SIZE}
      height={SIZE}
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      onPointerDown={start}
      onPointerMove={handlePointer}
      onPointerUp={stop}
      onPointerLeave={stop}
      style={{ touchAction: "none", cursor: "pointer" }}
    >
      {segments}
      <circle cx={CENTER} cy={CENTER} r={RADIUS * 0.4} fill={hslToHex({ h: hue, s: saturation, l: lightness })} stroke="#fff" strokeWidth={3} />
      <circle cx={markerX} cy={markerY} r={10} fill="#fff" stroke="#2b2b2b" strokeWidth={2} />
    </svg>
  );
}
