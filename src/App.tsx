import { useState } from "react";
import { TabBar, type Tab } from "./components/TabBar";
import { WatercolorFilters } from "./components/WatercolorFilters";
import { WheelScreen } from "./screens/WheelScreen";
import { PalettesScreen } from "./screens/PalettesScreen";
import type { RenderStyle } from "./lib/renderStyle";
import "./App.css";

function App() {
  const [tab, setTab] = useState<Tab>("wheel");
  const [renderStyle, setRenderStyle] = useState<RenderStyle>("digital");

  return (
    <div className="app">
      <WatercolorFilters />
      {tab === "wheel" ? (
        <WheelScreen renderStyle={renderStyle} onRenderStyleChange={setRenderStyle} />
      ) : (
        <PalettesScreen renderStyle={renderStyle} onRenderStyleChange={setRenderStyle} />
      )}
      <TabBar active={tab} onChange={setTab} />
    </div>
  );
}

export default App;
