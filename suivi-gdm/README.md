# Suivi des Groupes de Maison (module de test)

Petite appli à part, faite par Manuel, pour suivre :
- la présence des leaders de groupes de maison à la réunion mensuelle (espace de la responsable des groupes de maison et du pasteur) ;
- la présence des membres à chaque réunion de groupe (chaque leader ne voit que son groupe).

Elle remplace petit à petit le Google Sheet « Suivi GdM » qui sert aujourd'hui, et se synchronise avec lui.

## Où elle tourne

`index.html` est la page de l'appli. Elle ne s'ouvre pas seule : elle tourne comme page Claude (artifact), qui lui donne la base de données, les comptes et l'accès au Google Sheet. **Le lien et les accès sont dans le Drive "Kerygma App"** (privé), pas ici.

Ce fichier ne contient aucune donnée de l'église : les noms, les groupes, les présences et l'identifiant du Google Sheet sont dans la base de l'appli.

## Ce qu'elle fait

- **Connexion obligatoire** avec un compte Claude (possible avec Google), puis création d'un profil : prénom et nom, rôle (Leader d'un groupe de maison, Responsable des groupes de maison, Pasteur). Un seul mot de passe selon le rôle : un pour les leaders, un pour Responsable et Pasteur (enregistrés en empreinte, jamais en clair).
- **Droits** : un leader ne voit que la feuille d'appel de son groupe. Responsable et pasteur voient tout. Seuls la responsable et l'administrateur gèrent « Comptes et rôles ».
- **Réunion des leaders** : grille leaders × mois, graphique, filtres (absents à la dernière réunion, 0 présence, assidus à 80 % ou plus), bouton « Enregistrer les présences ». Une année courante (2027) et les années passées en archive, en lecture seule.
- **Saisir ma réunion** : date, réunion tenue ou annulée (par les membres ou le leader), feuille d'appel, observations, historique.
- **Google Sheet** : l'administrateur peut reprendre les infos du Sheet (aperçu des changements avant d'appliquer) ; les présences enregistrées sont réécrites dans l'onglet récapitulatif du Sheet.

## Données dans la base (structure)

| Chemin | Contenu |
|---|---|
| `leaders/<id>` | nom, ordre, présences (`AAAA-MM`), `depuis` / `retire` (année) |
| `groupes/<id>` | nom, type, lieu, jour, suivi, membres |
| `reunions/<groupe>_<date>` | présents, annulée, observations |
| `profils/<compte>` | nom, rôle, groupe, empreinte du rôle |
| `validations/<compte>` | rôle accordé par la responsable |
| `config/acces`, `config/annee`, `config/sheet` | empreintes des mots de passe, année courante, Sheet relié |
| `app/presences` | envoi au Sheet en attente ou fait |

## Version Google Apps Script (`apps-script/`)

Même appli, même design, qui tourne hors de Claude : `Code.gs` (serveur) et `Index.html` (la page), à coller dans Apps Script depuis le Google Sheet de données du module (dans le Drive "Kerygma App"). Accessible à tout le monde avec le lien, sans compte Claude ni Google : connexion par prénom et nom + code personnel, inscription avec les mots de passe de rôle. Les droits sont vérifiés côté serveur, et les présences des leaders s'écrivent directement dans le Google Sheet de suivi. Le guide d'installation est dans le Drive.
