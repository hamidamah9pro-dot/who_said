"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, tokenKey } from "@/lib/game";
import { btn, field } from "@/components/screens";
import Avatar from "@/components/Avatar";
import { useSlow } from "@/components/Loader";

type Action = "create_room" | "join_room";

export default function Home() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<Action | null>(null);
  const slow = useSlow(busy !== null);

  // lien d'invitation : /?code=ABCDE
  useEffect(() => setCode(new URLSearchParams(location.search).get("code") ?? ""), []);

  async function enter(action: Action) {
    if (busy) return;
    setBusy(action);
    setError("");
    try {
      const r = await api<{ code: string; token: string }>(`${action}.php`, { name, code });
      localStorage.setItem(tokenKey(r.code), r.token);
      router.push(`/game/${r.code}`); // reste en chargement jusqu'au changement de page
    } catch (e) {
      setError((e as Error).message);
      setBusy(null);
    }
  }
  const label = (a: Action, text: string) => (busy === a ? <span className="spin" aria-label="Chargement" /> : text);

  return (
    <main className="shell justify-center" aria-busy={busy !== null}>
      {busy && <div className="bar" />}
      <h1 className="title text-6xl">Qui a balancé&nbsp;?</h1>
      <div className="self-center"><Avatar seed={name || "?"} size={96} /></div>
      <input className={field} placeholder="Ton pseudo" maxLength={20} value={name} onChange={(e) => setName(e.target.value)} />
      <button className={btn} disabled={!name.trim() || busy !== null} onClick={() => enter("create_room")}>{label("create_room", "Créer un salon")}</button>
      <input className={field} placeholder="Code du salon" maxLength={5} value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} />
      <button className={btn} disabled={!name.trim() || !code || busy !== null} onClick={() => enter("join_room")}>{label("join_room", "Rejoindre")}</button>
      {slow && <p className="caption">Le serveur se réveille, cela peut prendre jusqu’à 1 minute…</p>}
      {error && <p role="alert" className="text-red-400">{error}</p>}
    </main>
  );
}
