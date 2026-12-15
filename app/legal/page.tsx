import Link from "next/link";

export default function LegalPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-10 text-zinc-100">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">
          Conditions d'utilisation & Confidentialité
        </h1>
        <Link
          href="/"
          className="rounded-lg border border-zinc-800 px-3 py-1.5 text-sm text-zinc-300 transition hover:bg-zinc-900 hover:text-white"
        >
          Retour au jeu
        </Link>
      </div>

      <div className="space-y-8 text-sm leading-relaxed text-zinc-300">
        <section className="space-y-2">
          <h2 className="text-base font-semibold text-white">
            1. Objet du jeu
          </h2>
          <p>
            Ce jeu est un divertissement multijoueur conçu pour jouer entre
            amis (à partir de 3 joueurs). Les participants choisissent un membre
            du groupe, rédigent un secret ou une anecdote le concernant, et la
            cible tente de deviner l'auteur pour marquer des points
            jusqu'à la fin de la partie décidée par le créateur du salon.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-white">
            2. Règles de conduite
          </h2>
          <p>
            Chaque joueur est responsable des messages qu'il saisit. Sont
            strictement interdits :
          </p>
          <ul className="list-disc space-y-1 pl-5 text-zinc-400">
            <li>
              Le harcèlement, les menaces, l'humiliation grave ou la
              diffamation ;
            </li>
            <li>
              La divulgation de données sensibles ou privées (numéros de
              téléphone, adresses, mots de passe, informations médicales ou
              financières) ;
            </li>
            <li>
              Tout contenu illégal, haineux ou portant atteinte aux droits
              d'autrui.
            </li>
          </ul>
          <p className="text-zinc-400">
            L'éditeur se réserve le droit de supprimer tout contenu ou
            salon abusif signalé.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-white">
            3. Données traitées & confidentialité
          </h2>
          <p>
            Le service limite la collecte au strict nécessaire pour faire
            fonctionner la partie : le pseudo choisi, le code de salon, les
            secrets soumis, les devinettes et le score de la manche. Aucun
            compte avec mot de passe n'est requis pour jouer.
          </p>
          <p className="text-zinc-400">
            Les données de partie sont destinées uniquement au déroulement du
            jeu dans le salon concerné et ont vocation à être supprimées à la
            clôture de la partie ou après une courte période d'inactivité.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-white">
            4. Limitation de responsabilité
          </h2>
          <p>
            Le jeu est fourni « en l'état » à des fins ludiques.
            L'éditeur ne peut être tenu responsable de l'usage
            détourné du service par les joueurs ni d'éventuelles
            interruptions temporaires liées à l'hébergement ou à la
            connexion réseau.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-white">
            5. Contact
          </h2>
          <p className="text-zinc-400">
            Pour toute demande de suppression ou signalement, contactez
            l'éditeur via le lien indiqué sur la page d'accueil ou le
            profil associé au projet.
          </p>
        </section>
      </div>
    </main>
  );
}