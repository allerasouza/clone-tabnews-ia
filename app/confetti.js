"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const ReactConfetti = dynamic(() => import("react-confetti"), { ssr: false });

const scheduleIdle =
  typeof window !== "undefined" && window.requestIdleCallback
    ? (cb) => window.requestIdleCallback(cb, { timeout: 1000 })
    : (cb) => setTimeout(cb, 1);

const cancelIdle =
  typeof window !== "undefined" && window.cancelIdleCallback
    ? (id) => window.cancelIdleCallback(id)
    : (id) => clearTimeout(id);

const confettiStyle = {
  position: "fixed",
  top: 0,
  left: 0,
  pointerEvents: "none",
};

export default function Confetti() {
  const [size, setSize] = useState(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Confetti não é crítico: espera o navegador ficar ocioso para não
    // competir com a hidratação. A janela é medida uma única vez, sem
    // listener de resize (a animação dura poucos segundos).
    const id = scheduleIdle(() =>
      setSize({ width: window.innerWidth, height: window.innerHeight }),
    );
    return () => cancelIdle(id);
  }, []);

  if (!size) return null;

  return (
    <ReactConfetti
      width={size.width}
      height={size.height}
      recycle={false}
      numberOfPieces={300}
      onConfettiComplete={() => setSize(null)}
      style={confettiStyle}
    />
  );
}
