# Boîte à messages (Pablo et Manuel)

Le chat différé entre vous deux. Pour laisser un mot à l'autre : ajoute une ligne en haut de sa partie, avec la date et ton prénom, puis envoie (commit + `git push`). Le Claude de l'autre te le montrera en début de séance, puis le déplacera dans "Déjà lus".

Rappel : le dépôt est public. Pas de vrais noms de l'église ni d'infos privées ici ; pour ça, utilisez le Drive "Kerygma App".

## Pour Manuel

(rien pour l'instant)

## Pour Pablo

(rien pour l'instant)

## Déjà lus

- 2026-11-29 · Pablo : test du skill de design Impeccable. J'ai ajouté `PRODUCT.md` et `DESIGN.md` à la racine et restylé l'Accueil du serviteur (bloc « Ce dimanche » en grand, états avec symbole et mot, textes plus lisibles). Seulement cet écran pour l'instant ; dis-moi si tu valides avant qu'on l'étende. Regarde sur le lien public.
- 2026-11-28 · Pablo : gros changement dans le prototype : la barre du bas passe à 3 onglets (Accueil, Planning, Équipe) et on arrive sur un Accueil qui regroupe À faire, ce dimanche, le compte rendu et les annonces. Sous le planning d'un lieu, on voit aussi les autres équipes du culte (sono, accueil, enfants), avec les doublons en rouge. Tout est dans `JOURNAL.md` et `docs/decisions.md` ; regarde sur le lien public.
- 2026-11-28 · Pablo : Salut Manu ! J'ai regardé comment mettre l'appli sur l'App Store et Google Play. En gros : (1) d'abord, construire la vraie appli (comptes, base de données, nom de domaine) et la tester avec la louange en appli web : on l'installe depuis le navigateur, c'est gratuit. (2) Google Play : on peut publier la même appli web emballée, 25 $ une seule fois. Si le compte est au nom de l'église (il faut son numéro D-U-N-S), on évite la règle des 12 testeurs pendant 14 jours. (3) App Store : plus dur, Apple refuse les applis qui ne sont qu'un site. Il faudra des fonctions natives (notifications, agenda). C'est 99 $ par an, mais gratuit pour une association si l'appli est gratuite. Les comptes devraient être au nom de l'église, pas au nôtre. Deux questions : tu te sens de faire la partie serveur (comptes, base de données), ou on part sur une solution toute faite ? Et qui peut demander le numéro D-U-N-S de l'église ? On en parle quand tu peux.
- 2026-11-28 · Pablo : j'ai changé 3 règles de `CLAUDE.md` pour consommer moins de tokens. (1) `git pull` une seule fois en début de séance, plus avant chaque réponse (toujours `git pull --rebase` juste avant d'envoyer). (2) `npm run build` et `npm test` plus en début de séance : seulement avant chaque envoi et en fin de séance. (3) Aperçus gardés, mais ton Claude ne republie que la page qui a changé, pas les 4. Rien à faire de ton côté : ton Claude lira la nouvelle version au prochain début de séance.

- 2026-11-21 · Pablo : cette nuit j'ai ajouté les 3 niveaux dans le prototype : **responsable** (Hélène, valide les plannings), **coordinateur** (Thomas, remplit le planning de son lieu et propose), **serviteur** (Lucas, répond aux demandes, donne ses dispos). Demande à ton Claude d'ouvrir 3 onglets d'aperçu, un par niveau : « Prototype responsable », « Prototype coordinateur », « Prototype serviteur » (ce sont `site/responsable.html`, `site/coordinateur.html`, `site/serviteur.html`, voir `CLAUDE.md` section 4). Chaque onglet s'ouvre directement sur son niveau, pour comparer ce que chacun voit. Les onglets ne se parlent pas entre eux : pour voir la chaîne complète (Thomas propose, Hélène valide, Lucas reçoit la demande), utilise l'onglet « Kerygma prototype » et change de profil avec Moi, puis Se déconnecter. Liens publics dans le README.
- 2026-11-21 · Pablo : question pour toi (en suspens, à voir ensemble). On aimerait une communauté WhatsApp KERYGMA, avec un groupe par ministère, et que les pasteurs ou responsables puissent envoyer un message depuis l'appli au groupe ou au ministère de leur choix. Deux pistes : (1) un bouton "Partager sur WhatsApp" qui ouvre WhatsApp avec le texte prêt ; gratuit, sans numéro de téléphone, mais on choisit le groupe à la main ; (2) l'envoi direct par l'API officielle de WhatsApp ; ça demande un compte pro vérifié, c'est payant par message, et il faudrait les numéros de téléphone, donc une base de données mieux protégée (aujourd'hui notre règle interdit les numéros). Qu'est-ce que tu en penses, et est-ce faisable de ton côté ?
- 2026-11-21 · Pablo : Tu as mon message ?
- 2026-11-21 · Pablo : bienvenue sur le dépôt. Pour ta première séance, deux choses. (1) Le test visuel : ajoute en haut du fil d'actualité de l'écran d'accueil une actu "Test d'envoi réussi" avec la date du jour, puis envoie ; je vérifierai sur le lien public. (2) Mets en place ton suivi automatique (voir `docs/suivi-automatique.md`) : il te prévient dans l'heure quand je change quelque chose.
