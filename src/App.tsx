import { useState } from "react";
import { TabBar, type Tab } from "./components/TabBar";
import { WheelScreen } from "./screens/WheelScreen";
import { MixerScreen } from "./screens/MixerScreen";
import { PalettesScreen } from "./screens/PalettesScreen";
import "./App.css";

function App() {
  const [tab, setTab] = useState<Tab>("wheel");

  return (
    <div className="app">
      {tab === "wheel" && <WheelScreen />}
      {tab === "mixer" && <MixerScreen />}
      {tab === "palettes" && <PalettesScreen />}
      <TabBar active={tab} onChange={setTab} />
    </div>
  );
}

export default App;
