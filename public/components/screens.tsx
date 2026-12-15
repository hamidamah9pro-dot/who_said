"use client";
import { useState } from "react";
import Link from "next/link";
import type { Act, State } from "@/lib/game";
import Avatar from "./Avatar";

export const btn = "btn";
export const ghost = "ghost";
export const field = "field";
type Props = { s: State; act: Act };

function Players({ s, info }: { s: State; info: (p: State["players"][number]) => string }) {
  return (
    <ul className="panel divide-y divide-neutral-700">
      {s.players.map((p) => (
        <li key={p.id} className="flex items-center gap-3 py-2">
          <Avatar seed={p.name} />
          <span className="flex-1 truncate font-bold">{p.name}{p.id === s.me && " (toi)"}</span>
          <span className="text-neutral-400">{info(p)}</span>
        </li>
      ))}
    </ul>
  );
}

export function Lobby({ s, act }: Props) {
  const online = s.players.filter((p) => p.online).length;
  return (
    <>
      <h1 className="title self-center">{s.code}</h1>
      <button className={ghost} onClick={() => navigator.clipboard.writeText(`${location.origin}/?code=${s.code}`)}>Copier le lien d’invitation</button>
      <Players s={s} info={(p) => (p.online ? "connecté" : "absent")} />
      {s.is_host
        ? <button className={btn} disabled={online < 3} onClick={() => act("start_game")}>Lancer la partie ({online}/3 minimum)</button>
        : <p className="caption">L’hôte lancera la partie…</p>}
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
      <h2 className="title text-4xl">Balance un secret !</h2>
      {sent && <p className="caption">Secret envoyé. Tu peux encore le remplacer.</p>}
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
  const who = s.players.find((p) => p.id === x.target_id);
  const author = s.players.find((p) => p.id === x.author_id);
  const mine = x.target_id === s.me;
  return (
    <>
      <div className="flex items-center gap-3">
        <Avatar seed={who?.name ?? "?"} size={64} />
        <h2 className="title text-3xl">Quelqu’un a balancé sur {who?.name}</h2>
      </div>
      <blockquote className="bubble">{x.content}</blockquote>
      {x.resolved ? (
        <p className="caption flex items-center gap-2 text-2xl">
          {x.correct && author ? <><Avatar seed={author.name} />Trouvé ! C’était {author.name}. +1 point</> : "Raté ! Le balanceur reste anonyme."}
        </p>
      ) : mine ? (
        <div className="grid grid-cols-2 gap-3">
          {s.players.filter((p) => p.id !== s.me).map((p) => (
            <button key={p.id} className={`${btn} flex items-center justify-center gap-2`} onClick={() => act("guess", { guessed_id: p.id })}>
              <Avatar seed={p.name} size={32} />{p.name}
            </button>
          ))}
          <button className={`${ghost} col-span-2`} onClick={() => act("guess", { guessed_id: "" })}>Je passe</button>
        </div>
      ) : <p className="caption">{who?.name} cherche le coupable…</p>}
      {s.is_host && <button className={x.resolved ? btn : ghost} onClick={() => act("next")}>{x.resolved ? "Continuer" : "Passer ce secret"}</button>}
      <Players s={s} info={(p) => `${p.score} pt`} />
    </>
  );
}

export function End({ s, act }: Props) {
  const rank = (score: number) => 1 + s.players.filter((p) => p.score > score).length; // ex æquo gérés
  return (
    <>
      <h2 className="title">Classement final</h2>
      <ol className="flex flex-col gap-3">
        {s.players.map((p) => {
          const first = rank(p.score) === 1;
          return (
            <li key={p.id} className={`panel flex items-center gap-3 py-3 ${first ? "!bg-yellow-400 text-2xl !text-neutral-950" : ""}`}>
              <span className="title w-8 text-3xl" style={{ transform: "none", textShadow: first ? "none" : undefined }}>{rank(p.score)}</span>
              <Avatar seed={p.name} size={first ? 56 : 44} />
              <span className="flex-1 truncate font-bold">{p.name}</span>
              <span className="font-bold">{p.score} pt</span>
            </li>
          );
        })}
      </ol>
      {s.is_host && <button className={btn} onClick={() => act("replay")}>Rejouer avec le même groupe</button>}
      <Link className={`${ghost} text-center`} href="/">Créer un nouveau salon</Link>
    </>
  );
}
