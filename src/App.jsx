
import { useEffect, useState } from "react";
import AnimasiDesktop from "./AnimasiSaya";
import AnimasiMobile from "./AnimasiMobile";

function App() {
  const [isMobile, setIsMobile] = useState(
    window.matchMedia("(max-width: 768px)").matches
  );

  useEffect(() => {
    const media = window.matchMedia("(max-width: 768px)");

    const updateScreen = () => {
      setIsMobile(media.matches);
    };

    media.addEventListener("change", updateScreen);

    return () => {
      media.removeEventListener("change", updateScreen);
    };
  }, []);

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: -1,
        pointerEvents: "none",
      }}
    >
      {isMobile ? <AnimasiMobile /> : <AnimasiDesktop />}
    </div>
  );
}

export default App;
