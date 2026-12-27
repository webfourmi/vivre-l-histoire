# Vivre l’Histoire · Audit de la V0.7.9 pour préparer la V0.8.0

## Décision proposée

Conserver le moteur annuel et les sauvegardes. Avant d’ajouter des activités, améliorer la prévision après sélection, différencier le rôle de l’enfant de celui de ses parents et enrichir 1935. Tester plusieurs métiers avant toute modification générale des salaires.

## Protocole reproductible

Lancer `node scripts/audit-v080.mjs` depuis la racine. Le fichier TESTS-AUDIT-V080.txt contient les résultats. Deux exécutions ont produit les mêmes chiffres. Le test fige les constats de la V0.7.9, dont les écarts de 1907 et le choix unique de 1935. Réviser ces attentes après correction.

Les huit profils combinent Paris ou village, milieu modeste ou aisé, personnage féminin ou masculin. Sept scénarios par profil, 62 décisions de 1884 à 1945. Le personnage reste le fondateur, se forme à la vente en 1898 et privilégie la vie familiale, puis la première option disponible hors décès et veuvage. La caisse, si activée, démarre en 1902. Le conjoint qui travaille choisit le commerce ou l’exploitation agricole. Aucun départ des enfants, appoint ou soutien financier volontaire. Ces scénarios mesurent la sensibilité aux règles et ne représentent pas la population française.

Les 3 472 passages annuels ont tous un choix disponible, une entrée de journal supplémentaire et une sauvegarde valide. Les 56 exports finaux ont été réimportés. Le contrôle automatique porte aussi sur les formations avant la fin de l’instruction obligatoire, le tramway au village et les congés avant 1936. Les tests de navigation utilisent un DOM simulé. Le binaire Chromium manque pour la recette mobile.

## Résultats économiques

Chaque ligne cumule huit trajectoires. La caisse est observée sur 352 années de jeu par ligne (1902–1945). Les réserves à zéro sont comptées sur les 496 années de chaque ligne. Les premières lignes sont un test de charge avec onze enfants, les trois dernières limitent les naissances à deux.

| Scénario | Caisse négative | Réserves à zéro | Marchés réalisés / tentés |
|---|---:|---:|---:|
| off · caisse suspendue | sans objet | 0 | — |
| half · 50 % du salaire | 267 | 156 | — |
| all · 100 % du salaire | 169 | 94 | — |
| market · 50 %, marché annuel | 267 | 196 | 91 / 352 |
| two · deux enfants, 50 % | 263 | 75 | — |
| dual · deux enfants, 50 %, conjoint actif | 13 | 0 | — |
| dualMarket · idem avec marché annuel | 13 | 62 | 259 / 352 |

Le solde négatif est reporté et entraîne chaque année jusqu’à quatre points de réserves perdus (foyer.mjs, account). Dans le scénario two, 75 fins d’année à zéro se répartissent entre Paris (48) et le village (27). La différence d’exposition au déficit est sensible au second revenu. Une caisse positive ne finance pas directement les points de réserves. Dans dualMarket, 85 marchés sont indisponibles dès la sélection et 8 sont annulés parmi 267 préparés. Les repas de base et cette activité facultative utilisent deux ressources distinctes. Un marché annulé n’indique pas une absence de repas.

## Corrections prioritaires et critères de vérification

1. **Budget et confirmation.** annual-plan.mjs calcule avant la décision. En 1907, former le foyer ajoute un convive pendant le règlement. Sur la première trajectoire parisienne modeste avec caisse à 50 %, les 2 u affichées deviennent 1,35 u. Dans les 48 parcours avec caisse, l’unique écart de caisse relevé par parcours survient cette année-là. Prévisualiser le choix sur une copie de la partie, afficher la pénalité de déficit et signaler les projets qui manqueront de fonds. Vérifier l’absence de débit, de mutation, de divulgation narrative et de double validation. Garder une estimation explicitement conditionnelle si la naissance ou la succession reste à préciser.
2. **Petite enfance.** En 1884, un télégramme coûte quatre réserves et ajoute un point de savoir-faire au nouveau-né par rapport au même choix sans message (information.mjs). Faire agir les parents dans le récit avant la lecture autonome et distinguer l’effet familial du gain individuel. Conserver la lecture des anciens historiques.
3. **Diversité des décisions.** Les 56 parcours ont une seule réponse accessible en 1935. La scène de content.mjs propose naissance, remboursement ou épargne. Prévoir une alternative gratuite liée à la réparation ou à la transmission d’un objet. Vérifier aussi les descendants et les familles endettées avant de généraliser.
4. **Équilibre.** Afficher la part restant à chacun et les conséquences de la caisse avant activation. Comparer ensuite au moins un métier agricole, un emploi domestique et une profession qualifiée, avec départ des enfants et différentes contributions. Éviter de déduire une hausse globale des revenus de cette seule simulation.

## Repères historiques vérifiés

Le seuil scolaire de metiers.mjs passe de 13 à 14 ans en 1936, cohérent à l’échelle de l’année avec les lois de 1882 et 1936 ([Assemblée nationale](https://www.assemblee-nationale.fr/dyn/docs/RAPPANR5L15B1629-tII.raw)). Le jeu simplifie les exceptions et le calendrier scolaire.

Le loisir lié aux congés payés apparaît à partir de 1936. Le salaire positif tient lieu de contrat dans loisirs.mjs. Les conditions historiques distinguaient notamment six mois et un an de service continu ([Assemblée nationale](https://www2.assemblee-nationale.fr/14/evenements/2016/80eme-anniversaire-de-la-victoire-du-front-populaire-3-mai-2016/les-lois-adoptees-en-juin-1936)). Préciser cette simplification dans le jeu. Les unités monétaires sont fictives. Cet échantillon de vérifications ne couvre ni tous les prix ni tous les métiers.

## Lecture du fichier de résultats

zero compte les fins d’année sans réserves, low celles sous trois points depuis 1902, negative les soldes de caisse négatifs, refused les marchés indisponibles, requested les marchés préparés, cancelled les annulations au règlement, single les années à choix unique. delta compte les écarts entre réserves après coûts fixes et solde final, y compris les effets normaux du récit. miss compte les écarts de caisse. people inclut les parents du fondateur.
