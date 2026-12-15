"use client";
import { useCallback, useEffect, useState } from "react";

export type Player = { id: string; name: string; score: number; online: boolean; submitted: boolean };
export type State = {
  code: string; status: "waiting" | "submitting" | "playing" | "finished"; round: number;
  me: string; is_host: boolean; host_id: string; players: Player[];
  secret: null | { content: string; target_id: string; resolved: boolean; correct: boolean | null; author_id: string | null };
};
export type Act = (action: string, body?: object) => Promise<void>;

export const tokenKey = (code: string) => `qab:${code}`;

export async function api<T>(path: string, body?: object, token = ""): Promise<T> {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/${path}`, {
    method: body ? "POST" : "GET",
    headers: { "Content-Type": "application/json", "X-Player-Token": token },
    body: body && JSON.stringify(body),
    cache: "no-store",
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "Erreur réseau");
  return data;
}

export function useGame(code: string) {
  const [state, setState] = useState<State | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const token = () => localStorage.getItem(tokenKey(code)) ?? "";

  const refresh = useCallback(async () => {
    setState(await api<State>(`game_state.php?code=${code}`, undefined, token()));
  }, [code]);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let alive = true;
    const loop = async () => {
      try { await refresh(); } catch (e) { setError((e as Error).message); }
      if (alive) timer = setTimeout(loop, 2000);
    };
    loop();
    return () => { alive = false; clearTimeout(timer); };
  }, [refresh]);

  const act: Act = async (action, body = {}) => {
    if (busy) return; // évite les doubles clics
    setBusy(true);
    try {
      setError("");
      await api(`${action}.php`, { code, ...body }, token());
      await refresh();
    } catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  };
  return { state, error, act, busy };
}
