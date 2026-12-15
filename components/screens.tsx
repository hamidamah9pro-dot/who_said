"use client";
import { useState } from "react";
import Link from "next/link";
import type { Act, State } from "@/lib/game";

export const btn = "min-h-14 rounded-xl bg-red-600 p-4 text-lg font-bold text-white transition hover:bg-red-500 active:scale-95 disabled:opacity-40";
export const ghost = "rounded-xl border-2 border-neutral-600 transition hover:border-red-500 p-3 font-semibold";
export const field = "w-full rounded-xl border border-neutral-700 bg-neutral-900 p-4 text-base text-white focus:border-red-500 focus:outline-none";
type Props = { s: State; act: Act };

function Players({ s, info }: { s: State; info: (p: State["players"][number]) => string }) {
  return (
    <ul className="divide-y divide-neutral-800">
      {s.players.map((p) => (
        <li key={p.id} className="flex justify-between py-2">
          <span>{p.name}{p.id === s.me && " (toi)"}</span><span className="text-neutral-400">{info(p)}</span>
        </li>
      ))}
    </ul>
  );
}

export function Lobby({ s, act }: Props) {
  const online = s.players.filter((p) => p.online).length;
  return (
    <>
      <h1 className="text-5xl font-black tracking-widest">{s.code}</h1>
      <button className={ghost} onClick={() => navigator.clipboard.writeText(`${location.origin}/?code=${s.code}`)}>Copier le lien d’invitation</button>
      <Players s={s} info={(p) => (p.online ? "connecté" : "absent")} />
      {s.is_host
        ? <button className={btn} disabled={online < 3} onClick={() => act("start_game")}>Lancer la partie ({online}/3 minimum)</button>
        : <p>L’hôte lancera la partie.</p>}
    </>
  );
}

export function Write({ s, act }: Props) {
  const [target, setTarget] = useState("");
  const [content, setContent] = useState("");
  const sent = s.players.find((p) => p.id === s.me)?.submitted;
  const count = s.players.filter((p) => p.submitted).length;
  return (
    <>
      {sent ? <p className="text-xl">Secret envoyé. Tu peux encore le remplacer.</p> : <h2 className="text-3xl font-black">Balance un secret</h2>}
      <select className={field} value={target} onChange={(e) => setTarget(e.target.value)}>
        <option value="">Sur qui ?</option>
        {s.players.filter((p) => p.id !== s.me).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
      </select>
      <textarea className={field} rows={4} maxLength={280} placeholder="Ton secret ou anecdote" value={content} onChange={(e) => setContent(e.target.value)} />
      <button className={btn} disabled={!target || !content.trim()} onClick={() => act("submit_secret", { target_id: target, content })}>Envoyer anonymement</button>
      <Players s={s} info={(p) => (p.submitted ? "a soumis" : "écrit…")} />
      {s.is_host && <button className={btn} disabled={!count} onClick={() => act("start_round")}>Révéler ({count}/{s.players.length})</button>}
    </>
  );
}

export function Guess({ s, act }: Props) {
  const x = s.secret;
  if (!x) return <p>Chargement…</p>;
  const name = (id: string | null) => s.players.find((p) => p.id === id)?.name;
  const mine = x.target_id === s.me;
  return (
    <>
      <h2 className="text-2xl font-black">Quelqu’un a balancé sur {name(x.target_id)}</h2>
      <blockquote className="-rotate-1 break-words bg-white p-6 text-2xl font-semibold text-neutral-950 shadow-[8px_8px_0_#dc2626]">{x.content}</blockquote>
      {x.resolved ? (
        <p className="text-xl">{x.correct ? `Trouvé ! C’était ${name(x.author_id)}. +1 point.` : "Raté. Le balanceur reste anonyme."}</p>
      ) : mine ? (
        <div className="grid grid-cols-2 gap-3">
          {s.players.filter((p) => p.id !== s.me).map((p) => <button key={p.id} className={btn} onClick={() => act("guess", { guessed_id: p.id })}>{p.name}</button>)}
          <button className={`${ghost} col-span-2`} onClick={() => act("guess", { guessed_id: "" })}>Je passe</button>
        </div>
      ) : <p>{name(x.target_id)} cherche le coupable…</p>}
      {s.is_host && <button className={x.resolved ? btn : ghost} onClick={() => act("next")}>{x.resolved ? "Continuer" : "Passer ce secret"}</button>}
      <Players s={s} info={(p) => `${p.score} pt`} />
    </>
  );
}

export function End({ s, act }: Props) {
  const rank = (score: number) => 1 + s.players.filter((p) => p.score > score).length; // ex æquo gérés
  return (
    <>
      <h2 className="text-4xl font-black">Classement final</h2>
      <ol className="flex flex-col gap-2">
        {s.players.map((p) => (
          <li key={p.id} className={`flex justify-between rounded-xl p-4 font-bold ${rank(p.score) === 1 ? "bg-red-600 py-8 text-2xl text-white" : "bg-neutral-800"}`}>
            <span>{rank(p.score)}. {p.name}</span><span>{p.score} pt</span>
          </li>
        ))}
      </ol>
      {s.is_host && <button className={btn} onClick={() => act("replay")}>Rejouer avec le même groupe</button>}
      <Link className={`${ghost} text-center`} href="/">Créer un nouveau salon</Link>
    </>
  );
}
