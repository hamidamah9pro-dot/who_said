"use client";
import { Suspense } from "react";
import { useParams } from "next/navigation";
import { useGame } from "@/lib/game";
import { Lobby, Write, Guess, End, ghost } from "@/components/screens";

export default function Page() {
  return (
    <Suspense fallback={<p>Connexion…</p>}>
      <Game />
    </Suspense>
  );
}

function Game() {
  const { code } = useParams<{ code: string }>();
  const { state, error, act } = useGame(code.toUpperCase());
  const Screen = state && { waiting: Lobby, submitting: Write, playing: Guess, finished: End }[state.status];

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-4 bg-violet-950 p-5 text-white">
      {error && <p role="alert" className="text-rose-300">{error}</p>}
      {state && Screen ? (
        <>
          <p className="text-violet-300">Salon {state.code}, manche {state.round}</p>
          <Screen s={state} act={act} />
          {state.is_host && ["submitting", "playing"].includes(state.status) && (
            <button className={ghost} onClick={() => confirm("Terminer la partie ?") && act("end_game")}>Terminer la partie</button>
          )}
        </>
      ) : <p>Connexion…</p>}
    </main>
  );
}
