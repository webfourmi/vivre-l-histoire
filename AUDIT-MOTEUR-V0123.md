# Audit du moteur — Vivre l’Histoire V0.12.3

29 décembre 2026. Base locale b7c3f4e (consignation de la publication de la PR 51), main publié 3ab0276394358099feb3ef7678801fc0b2d4c374. Audit seul : aucune modification des fichiers de production ni des sauvegardes réelles.

## Périmètre et méthode

- Lecture du moteur annuel (`docs/engine.mjs`, `docs/annual-plan.mjs`) et des modules famille, carrière, ressources, équilibre, logement, loisirs, autonomie, santé/aléas, actualité et validation.
- Suite existante : 354/354 tests réussis, journal `TESTS-MOTEUR-V0123.txt`.
- 64 lignées de 1884 à 1945, soit 3 968 résolutions annuelles, réparties entre quatre stratégies (16 chacune), deux lieux, deux situations sociales, deux sexes et deux graines associées aux modes d'aléas. Ce plan explore des cas contrastés ; ce n'est pas un échantillonnage statistiquement représentatif. Les stratégies sont des politiques automatiques, pas des joueurs humains.
- Validation avant/après les tours, contrôle de l'absence de mutation par la prévision annuelle, comparaison caisse projetée/réelle, puis réimport final. Les 64 lignées terminent ; zéro écart de caisse, zéro import échoué, toujours au moins deux décisions annuelles accessibles dans ces parcours.
- Six sondes ciblées, dont une modification éditoriale en mémoire et un état fictif aux jauges nulles. Aucune modification du catalogue ni des fichiers publiés pour les sondes.
- L'exactitude historique des données n'est pas certifiée à nouveau : références existantes notamment SOURCES-ECONOMIE.md, SOURCES-METIERS.md, SOURCES-ALEAS.md et SOURCES-ACTUALITE.md. Pas de nouvelle recette sur téléphone physique ni de test humain.

## Points forts

Le tour annuel est centralisé, les modules sont séparés, la préparation des choix facultatifs ne débite pas encore la caisse, le règlement annuel est contrôlable. Les relations, l'éducation, les métiers, le foyer, les saisons, les objets, les aléas et l'actualité donnent une base riche à la progression. La validation des états et le tirage stable des événements sont de bonnes fondations. Il vaut mieux consolider ces briques que réécrire le jeu.

## Résultats des parcours

| Stratégie | Années avec énergie < 20 au relevé avant résolution | Années adultes en déficit de caisse | Effets positifs proposés sur une jauge déjà maximale |
|---|---:|---:|---:|
| Récit minimal, sans activité volontaire | 783/992 (78,9 %) | 665/703 (94,6 %) | 121/4684 (2,6 %) |
| Métier prudent | 620/992 (62,5 %) | 3/704 (0,4 %) | 185/4280 (4,3 %) |
| Famille active | 486/992 (49,0 %) | 21/678 (3,1 %) | 2291/4592 (49,9 %) |
| Optimisation | 578/992 (58,3 %) | 0/704 (0 %) | 2834/4296 (66,0 %) |

Sur 3 968 années, 2 467 relevés d'énergie avant résolution sont sous 20 (62,2 %). Santé à 0 lors de 68 relevés, dont 26 avec qualification professionnelle. Il ne faut pas lire ces résultats comme des statistiques démographiques. Les effets proposés à une jauge maximale ne sont pas un calcul exact des gains finalement perdus. Les résultats financiers correspondent aux stratégies définies dans le script, non à tous les styles de jeu possibles.

## Diagnostic détaillé

### P0 — Préserver les parties face aux futures mises à jour

- `validateActuality` (actualite.mjs) reconstruit le texte de la réponse à partir du catalogue présent. Une simple correction de texte simulée en mémoire invalide une sauvegarde jusque-là valide ; rétablir le texte rétablit sa validité. Des dépendances analogues sont à vérifier dans les validateurs du marché, des revenus et des aléas, qui rapprochent des données passées des référentiels présents. Risque futur confirmé, aucune perte actuelle constatée.
- Créer des références de règles versionnées, conserver les valeurs historiques appliquées (et non les recalculer au tarif actuel), distinguer validation structurelle/de cohérence et migration en préservant les anciennes versions. Enregistrer des fixtures anonymes de la version actuelle AVANT de modifier les règles. Tester import et export avec plusieurs versions.
- Les futures identités générées dépendent parfois de l'identifiant de la partie, que l'import renouvelle. Douze copies importées du même état à graine narrative inchangée donnent ici dix noms futurs distincts. Les personnes existantes ne changent pas de nom. Utiliser une graine immuable de lignée pour les futures identités.
- Taille maximale observée : 184 159 caractères, sous le plafond de 250 000 caractères d'un import individuel. Surveiller en cas d'ajout de générations et d'historiques. Tester la validation du nouvel état avant une écriture durable.

### P1 — Santé, fatigue et temps disponible

- Le niveau d'énergie chroniquement bas apparaît même lorsque les choix de loisir sont nombreux. L'énergie de fin de parcours est fréquemment très basse. L'état synthétique valide à santé=0 et énergie=0 en 1905 permet un salaire annuel de 382 F (vente) et quatre loisirs gratuits ; santé finale 0, énergie 6. Les conséquences des jauges sont donc incomplètes ; ne pas en déduire une règle médicale.
- Les tables de mortalité constituent une base historique documentée ; la protection de la continuité de la lignée, la limitation du nombre d'incidents et les mécanismes de jeu font que ce n'est pas un simulateur démographique. Ne pas ajouter de risques arbitraires ou rendre la mort automatiquement consécutive à une jauge basse.
- Le budget de temps du foyer inclut diverses obligations et la formation professionnelle, mais certains loisirs, activités scolaires et autres activités n'y sont pas inscrits. Il faut relier les engagements et la fatigue, avec repos de base, récupération accessible, limitations temporaires pertinentes et explications avant confirmation. Préserver une activité par saison sans imposer une optimisation comptable incessante.

### P1 — Économie et foyer

- Le mode « Suspendre le budget » peut annuler les charges annuelles courantes. En 1902, même décision : charges ordinaires 179 F et caisse finale 41 F ; suspension, charges 0 et caisse finale 220 F. Le mode suspendu reste l'année suivante. Ce mode est utile comme option de confort, mais ouvre une échappatoire en mode historique. Distinguer une difficulté/bac à sable explicite d'une simulation historique avec dépenses essentielles. Maintenir les dettes existantes, éviter les impasses irréversibles, prévoir un minimum vital et des voies réalistes d'entraide.
- À la naissance en 1884, les parents ont des dates de naissance et statistiques inconnues, ne sont pas comptés par foodResidents et le budget est inactif. On joue donc une enfance dans une famille dont l'économie n'est pas simulée comme celle des adultes. C'est une limite de modèle, pas une corruption. Modéliser des parents actifs, leur travail, leur âge approximatif, leurs contributions et les conditions familiales, sans inventer rétrospectivement une biographie dans les parties existantes.
- Une lignée conserve une seule caisse, une région, un logement et un inventaire commun ; le départ d'un enfant modifie certaines charges/contributions mais ne crée pas un foyer réellement séparé. Pour simuler la transition entre générations, un véritable modèle de foyer avec liens familiaux serait une évolution de complexité élevée.

### P2 — Parcours, histoire vécue, progression

- L'âge de sortie d'école est défini dans metiers.mjs mais certaines décisions narratives utilisent une borne en dur : 1922, 13 ans, sortie à 13 selon schoolEnd et choix narratif lié à la scolarité selon un seuil de 14 ans. Continuer l'école volontairement reste possible ; le problème est l'absence de règle commune pour déterminer les situations et distinguer obligation, poursuite et entrée au travail.
- Près d'une moitié à deux tiers des gains proposés dans les parcours actifs portent sur des jauges déjà maximales. Donner aux compétences des spécialités, responsabilités ou avantages tangibles, plutôt que multiplier les bonus indistincts.
- Donner aux changements historiques des effets durables sur les conditions de travail, les horaires, les possibilités de consommation, les déplacements ou les règles, lorsqu'ils sont documentés et pertinents pour le lieu et la profession. L'actualité annuelle et les contraintes historiques existent déjà ; renforcer la cohérence entre elles sans doubler les pénalités.
- Traiter les objets comme des outils de vie et pas seulement des acquisitions : entretien, utilisation, transmission, coût récurrent ou gain de temps selon le cas. La garde-robe possède déjà des mécanismes d'usure distincts. Préserver les achats historiques et éviter de transformer tout objet en charge.
- Rendre les choix réellement différents (coût d'opportunité, effets différés, arbitrage familial), tout en conservant la lisibilité mobile et un récapitulatif des conséquences.

## Plan recommandé (non lancé)

| Version proposée | Objectif | Complexité | Modèle économique conseillé |
|---|---|---|---|
| 0.12.4 | Compatibilité des sauvegardes, règles versionnées et graine stable | Haute | Sol, raisonnement élevé |
| 0.13.0 | Énergie, santé, temps, repos et récupération | Haute | Sol, raisonnement élevé |
| 0.13.1 | Budget familial crédible, difficulté explicite, conséquences et entraide | Haute | Sol, raisonnement élevé |
| 0.13.2 | Unifier école/métier, spécialisation, effets de l'actualité et des objets par époque | Moyenne à haute | Sol moyen à élevé selon lot |
| 0.14.0 | Parents actifs, foyers séparés et passage générationnel | Haute | Astra élevé pour la conception si refonte du modèle nécessaire, Sol élevé pour lots isolés |

Avant tout recalibrage, figer les fixtures V0.12.3 et les règles historiques correspondantes ; après chaque phase, relancer les tests unitaires, les sondes et la matrice des 64 lignées, comparer les distributions et faire une recette mobile. Évaluer les cibles de progression avec des tests humains plutôt que fixer une statistique arbitraire. Aucune mission de correction n'est lancée sans validation.

## Reproduction

```sh
node --test tests/*.test.mjs
node scripts/audit-moteur-v0123.mjs
node scripts/audit-cas-limites-v0123.mjs
```

Journaux : TESTS-MOTEUR-V0123.txt, TESTS-PARCOURS-MOTEUR-V0123.json, TESTS-CAS-MOTEUR-V0123.json. Le sondage de l'import crée de nouveaux identifiants : les noms exacts et leur nombre distinct peuvent varier, le défaut de stabilité est structurel.
