"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, tokenKey } from "@/lib/game";
import { btn, field } from "@/components/screens";

export default function Home() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  // lien d'invitation : /?code=ABCDE
  useEffect(() => setCode(new URLSearchParams(location.search).get("code") ?? ""), []);

  async function enter(action: "create_room" | "join_room") {
    try {
      const r = await api<{ code: string; token: string }>(`${action}.php`, { name, code });
      localStorage.setItem(tokenKey(r.code), r.token);
      router.push(`/game/${r.code}`);
    } catch (e) { setError((e as Error).message); }
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-4 bg-violet-950 p-6 text-white">
      <h1 className="text-6xl font-black leading-none -rotate-2">Qui a balancé&nbsp;?</h1>
      <input className={field} placeholder="Ton pseudo" maxLength={20} value={name} onChange={(e) => setName(e.target.value)} />
      <button className={btn} onClick={() => enter("create_room")}>Créer un salon</button>
      <input className={field} placeholder="Code du salon" maxLength={5} value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} />
      <button className={btn} onClick={() => enter("join_room")}>Rejoindre</button>
      {error && <p role="alert" className="text-rose-300">{error}</p>}
    </main>
  );
}
