# Design

Document écrit à la main d'après le code de l'Accueil du serviteur (`src/serviteur.template.html`).

## Principes
- Lisible pour tous, jeunes comme très âgés : peu de décor, texte de 14 à 16 px, gris foncés (#454954, #2B2E36), boutons de 44 à 48 px.
- Un seul bloc fort par écran (ici « Ce dimanche »), le reste en cartes sobres.
- Un état à problème porte toujours un symbole et un mot : « ⇄ Demande d'échange », « ⚠ » devant un conflit. Jamais la couleur seule.

## Couleurs
- Fond crème #FAF8F3, cartes blanches, bordure #E7E3DA.
- Encre #16181D.
- Bloc fort : bleu-violet #3B3FD8, texte blanc.
- Positif #146C3A ; problème #A12626 sur #FBE7E7 ; attention #8A5300 sur #FDF0DC.

## Typographie
- Titres : Space Grotesk, gras (22 à 28 px). Texte : Inter.
- Tailles en rem au build (1 rem = 17 px).

## Composants
- Bloc plein : rayon 22 px, lignes de 76 px, séparateurs blancs transparents.
- Carte : rayon 18 px, bordure fine. Bouton : rayon 12 px.
- Encart d'installation : fond blanc, bordure en pointillés, placé en bas de l'Accueil.

## Statut
Appliqué à l'Accueil du serviteur seulement ; à étendre aux autres écrans si Pablo et Manuel valident.
