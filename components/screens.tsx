"use client";
import { useState } from "react";
import Link from "next/link";
import type { Act, State } from "@/lib/game";

export const btn = "min-h-14 rounded-xl bg-red-600 p-4 text-lg font-bold text-white transition hover:bg-red-500 active:scale-95 disabled:opacity-40";
export const ghost = "rounded-xl border-2 border-neutral-600 transition hover:border-red-500 p-3 font-semibold";
export const field = "w-full rounded-xl border border-neutral-700 bg-neutral-900 p-4 text-base text-white focus:border-red-500 focus:outline-none";
const MIN_PLAYERS = 2; // même valeur que côté API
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
        ? <button className={btn} disabled={online < MIN_PLAYERS} onClick={() => act("start_game")}>Lancer la partie ({online}/{MIN_PLAYERS} minimum)</button>
        : <p>L’hôte lancera la partie.</p>}
    </>
  );
}

export function Write({ s, act }: Props) {
  const [content, setContent] = useState("");
  const add = async () => { if (await act("submit_question", { content })) setContent(""); };
  return (
    <>
      <h2 className="text-3xl font-black">Écris tes questions</h2>
      <p className="text-neutral-400">Autant que tu veux. Personne ne saura qui les a écrites.</p>
      <label htmlFor="q" className="text-2xl font-black">Qui de nous…</label>
      <textarea id="q" className={field} rows={3} maxLength={200} placeholder="…a le plus de chances de rater son train ?" value={content} onChange={(e) => setContent(e.target.value)} />
      <button className={btn} disabled={!content.trim()} onClick={add}>Ajouter la question</button>
      {s.my_questions.length > 0 && (
        <ul className="divide-y divide-neutral-800">
          {s.my_questions.map((q) => (
            <li key={q.id} className="flex items-center justify-between gap-3 py-2">
              <span className="break-words">Qui de nous {q.content}</span>
              <button className={ghost} aria-label="Supprimer la question" onClick={() => act("delete_question", { question_id: q.id })}>✕</button>
            </li>
          ))}
        </ul>
      )}
      <Players s={s} info={(p) => `${p.questions} question${p.questions > 1 ? "s" : ""}`} />
      {s.is_host && <button className={btn} disabled={!s.questions_total} onClick={() => act("start_round")}>Lancer les questions ({s.questions_total})</button>}
    </>
  );
}

export function Vote({ s, act }: Props) {
  const q = s.question;
  if (!q) return <p>Chargement…</p>;
  const name = (id: string) => s.players.find((p) => p.id === id)?.name ?? "?";
  const last = q.position >= q.total;
  return (
    <>
      <p className="caption">Question {q.position}/{q.total}</p>
      <blockquote className="-rotate-1 break-words bg-white p-6 text-2xl font-semibold text-neutral-950 shadow-[8px_8px_0_#dc2626]">Qui de nous {q.content}</blockquote>
      {q.revealed ? (
        <>
          {q.results && q.results.length ? (
            <ul className="flex flex-col gap-2">
              {q.results.map((r) => {
                const top = q.top_ids?.includes(r.player_id);
                const voters = (q.votes ?? []).filter((v) => v.voted_id === r.player_id).map((v) => name(v.voter_id)).join(", ");
                return (
                  <li key={r.player_id} className={`rounded-xl p-4 ${top ? "bg-red-600 text-white" : "bg-neutral-800"}`}>
                    <div className="flex justify-between font-bold"><span>{name(r.player_id)}</span><span>{r.count} vote{r.count > 1 ? "s" : ""}</span></div>
                    <p className="text-sm opacity-80">{voters}</p>
                  </li>
                );
              })}
            </ul>
          ) : <p>Personne n’a voté.</p>}
          {q.my_vote && q.top_ids?.includes(q.my_vote) && <p className="text-xl font-bold">+1 point !</p>}
          {s.is_host
            ? <button className={btn} onClick={() => act("next")}>{last ? "Voir le classement" : "Question suivante"}</button>
            : <p>L’hôte passe à la suite…</p>}
        </>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3">
            {s.players.map((p) => (
              <button key={p.id} className={q.my_vote === p.id ? btn : ghost} onClick={() => act("vote", { voted_id: p.id })}>
                {p.name}{p.id === s.me && " (moi)"}
              </button>
            ))}
          </div>
          <p className="caption">{q.voted_count}/{s.players.length} ont voté</p>
          {s.is_host && <button className={ghost} onClick={() => act("reveal")}>Révéler maintenant</button>}
        </>
      )}
      <Players s={s} info={(p) => (q.revealed ? `${p.score} pt` : `${p.voted ? "a voté" : "réfléchit…"} · ${p.score} pt`)} />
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
