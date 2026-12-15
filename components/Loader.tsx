"use client";
import { useEffect, useState } from "react";

// vrai après `ms` d'attente : le back gratuit de Render peut mettre ~1 min à se réveiller
export function useSlow(active: boolean, ms = 5000) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    setSlow(false);
    if (!active) return;
    const t = setTimeout(() => setSlow(true), ms);
    return () => clearTimeout(t);
  }, [active, ms]);
  return slow;
}

export default function Loader({ label = "Chargement" }: { label?: string }) {
  const slow = useSlow(true);
  return (
    <div role="status" className="flex flex-1 flex-col items-center justify-center gap-4 py-16 text-center">
      <div className="flex gap-2">
        {[0, 1, 2].map((i) => <span key={i} className="dot" style={{ animationDelay: `${i * 0.15}s` }} />)}
      </div>
      <p className="title text-3xl">{label}</p>
      {slow && <p className="caption">Le serveur se réveille, cela peut prendre jusqu’à 1 minute…</p>}
    </div>
  );
}
