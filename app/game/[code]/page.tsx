"use client";
import { Suspense } from "react";
import { useParams } from "next/navigation";
import { useGame } from "@/lib/game";
import { Lobby, Write, Guess, End, ghost } from "@/components/screens";
import Loader from "@/components/Loader";

export default function Page() {
  return <Suspense fallback={<main className="shell"><Loader label="Connexion" /></main>}><Game /></Suspense>;
}

function Game() {
  const { code } = useParams<{ code: string }>();
  const { state, error, act, busy } = useGame(code.toUpperCase());
  const Screen = state && { waiting: Lobby, submitting: Write, playing: Guess, finished: End }[state.status];

  return (
    <main className="shell" aria-busy={busy}>
      {busy && <div className="bar" />}
      {error && <p role="alert" className="text-red-400">{error}</p>}
      {state && Screen ? (
        <>
          <p className="caption">Salon {state.code}, manche {state.round}</p>
          <Screen s={state} act={act} />
          {state.is_host && ["submitting", "playing"].includes(state.status) && (
            <button className={ghost} onClick={() => confirm("Terminer la partie ?") && act("end_game")}>Terminer la partie</button>
          )}
        </>
      ) : <Loader label="Connexion au salon" />}
    </main>
  );
}
