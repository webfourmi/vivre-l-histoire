# Audit ludique et mobile — V0.11.0 (28 décembre 2026)

Périmètre : Vivre l'Histoire, France 1884–1945, V0.10.3 publiée. Audit du code et des parcours simulés, pas une enquête auprès des joueurs. Objectif : faire ressentir une vie quotidienne à une époque donnée plutôt qu'une succession de menus de gestion.

## Diagnostic

| Constat | Priorité | Réponse V0.11.0 |
|---|---|---|
| Le repère d'année et la scène sont séparés de la décision, les informations de gestion repoussent les choix | Haute | Scène et choix adjacents, progression du récit, raccourci direct et retour au choix préparé |
| Relations accessibles derrière Plus ; déplacements fréquents et défilement excessif | Haute | Navigation basse à cinq entrées, Vie sociale directement accessible, menu Plus et principaux dossiers préservés |
| Quatre loisirs possibles mais peu visibles à l'accueil de Ma vie | Haute | Quatre boutons saisonniers et leur statut ; budget et préparations secondaires repliés dans la page saison |
| Les effets des choix et les événements marquants restent difficiles à distinguer du journal détaillé | Haute | Effets directs signalés, prévision nette, bilan compact après confirmation, journal toujours disponible |
| Les objectifs dans Bilan sont peu visibles lors du jeu | Moyenne | Progression contextuelle et trois objectifs de découverte supplémentaires |
| Certaines jauges saturent rapidement, et certaines politiques de budget produisent des dettes importantes | Haute, moteur | Mesuré et documenté ; pas de changement arbitraire de l'équilibre dans cette version |

## Simulation ludique

Commande : `node scripts/audit-ludique.mjs`, 24 trajectoires déterministes, 8 combinaisons par stratégie (ville/campagne, deux milieux et deux sexes), 1488 décisions annuelles incluant la reprise de 1940. Le script exclut les réponses de décès ou de veuvage pour isoler les décisions ordinaires. Toutes les sauvegardes finales sont validées et réimportées. Résultats avant et après identiques pour les mécanismes mesurés.

| Stratégie | Choix ordinaires accessibles | Années avec moins de 2 choix | Gains directs proposés sur une jauge déjà à 100 |
|---|---:|---:|---:|
| Récit, premier choix accessible | 1584 / 496 années | 0 | 904 / 2344 (38,6 %) |
| Parcours varié, activité professionnelle et épisodes | 1519 / 496 | 0 | 970 / 2229 (43,5 %) |
| Parcours actif, quatre loisirs gratuits annuels, épisodes et métier | 1634 / 496 | 0 | 1892 / 2440 (77,5 %) |

4737 réponses accessibles, soit 3,18 en moyenne par année. 576 occasions d'épisodes facultatifs ; 1984 loisirs réalisés dans le mode saisons. Une proposition de gain sur une jauge à 100 n'est pas nécessairement un gain perdu en fin d'année : les coûts et les autres effets peuvent intervenir. La mesure porte sur les effets directs au moment du choix, hors réserves. Les stratégies simulées ne sont pas représentatives de tous les joueurs.

L'audit complet (56 trajectoires, 3472 années) relève des soldes familiaux négatifs importants dans plusieurs stratégies automatiques. Les budgets prévus restent néanmoins identiques à leur résolution. Le prochain audit d'équilibrage devra distinguer pénuries historiques souhaitables, dette structurelle et décisions réellement évitables.

## Décisions de conception et préservation

- Navigation basse sur écran étroit, statique en paysage très bas, cibles principales de 44 pixels CSS minimum prévues ; grille saisonnière 2 × 2 sous 420 px. Les illustrations historiques restent visibles.
- Ma vie : ordre de l'année/caisse/ressources/saisons/actions respecté, statut de la décision et objectifs visibles, autres informations repliables.
- Trois nouveaux objectifs sans récompense chiffrée, comptabilisés depuis le choix de l'objectif : trois lieux distincts, les quatre saisons distinctes (pas nécessairement la même année), trois types d'occasions familiales. Action planifiée, annulée ou répétée n'augmente pas la progression. Les anciens objectifs demeurent valides.
- Les effets nets reposent sur la prévision annuelle exacte et les faits enregistrés dans le journal ; en cas de succession, le bilan correspond au personnage ayant joué l'année. Les données de sauvegarde existantes ne sont pas réécrites.
- Aucun nouveau fait historique ni modification des prix/salaires/règles de succession. Les mécanismes de saturation, d'endettement et de pénuries ne sont pas corrigés ici.

## Recette et suite

317/317 tests Node réussis, dont 7 nouveaux tests ciblés sur objectifs, plafonds, projection, identité, navigation saison et brouillon. Audit ludique avant/après identique ; audit moteur complet terminé sans écart de budget et avec validation des sauvegardes. Contrôles DOM et PWA simulés ; rendu au pixel, gestes et clavier sur un vrai téléphone non certifiés. Le navigateur distant ne peut atteindre le serveur local (ERR_CONNECTION_REFUSED, politique URL) et le Chromium local n'a pas d'exécutable utilisable. Recette multi-largeurs préparée, non exécutée : `node scripts/recette-mobile-v0110.cjs` avec Playwright et Chromium installés. Conserver un export JSON avant tout essai sur une partie personnelle. Voir TESTS-MOBILE-V0110.txt.

Pour la phase suivante, sur validation : **V0.11.1 — équilibre des choix et conséquences**. Tester plusieurs stratégies sur toutes les périodes, distinguer la progression durable des ressources de l'année (sans effacer le capital de compétences), proposer des dilemmes liés à la situation réelle du foyer et mesurer l'effet des loisirs, revenus et charges. En parallèle, valider le rendu Android et corriger d'éventuels débordements. Complexité : moyenne pour ajustements mobiles (Sol moyen), haute pour simulation et équilibres (Sol raisonnement élevé ; Astra seulement si le modèle d'économie doit être refondu en profondeur).
