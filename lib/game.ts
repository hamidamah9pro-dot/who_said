"use client";
import { useCallback, useEffect, useState } from "react";

export type Player = { id: string; name: string; score: number; online: boolean; questions: number; voted: boolean };
export type Question = {
  id: string; content: string; position: number; total: number; revealed: boolean;
  my_vote: string | null; voted_count: number;
  // présents seulement une fois la question révélée
  results?: { player_id: string; count: number }[]; top_ids?: string[]; votes?: { voter_id: string; voted_id: string }[];
};
export type State = {
  code: string; status: "waiting" | "submitting" | "playing" | "finished";
  me: string; is_host: boolean; host_id: string; players: Player[];
  questions_total: number; my_questions: { id: string; content: string }[]; question: Question | null;
};
export type Act = (action: string, body?: object) => Promise<boolean>; // true = succès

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
    if (busy) return false; // évite les doubles clics
    setBusy(true);
    try {
      setError("");
      await api(`${action}.php`, { code, ...body }, token());
      await refresh();
      return true;
    } catch (e) { setError((e as Error).message); return false; }
    finally { setBusy(false); }
  };
  return { state, error, act, busy };
}
