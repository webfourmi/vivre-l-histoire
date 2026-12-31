# V0.3.2 — version GitHub Pages
26/12/2026. Base V0.3.1, commit Site eacafcb1fb4a4bb4cc12c9e13cd5c525aefddafe.
Phase 1 (complexité moyenne, Sol moyen) : adaptation à un sous-dossier GitHub Pages, cache isolé des autres PWA, interface de transfert JSON et fonctionnement public sans authentification ChatGPT. Aucun fichier de sauvegarde réel ni code d'accès. Tests de migration sur fixtures de recette fictives uniquement.
Phase 2 (complexité moyenne, Sol moyen) : publier sur GitHub Pages depuis main:/docs, vérifier l'URL HTTPS et le manifeste.
Point de reprise : activer Pages et valider sur téléphone, importer une sauvegarde JSON si souhaité. V0.4 (1940–1945) uniquement après accord.
Phase 2 bloquée : dépôt public créé à https://github.com/webfourmi/vivre-l-histoire, branche main et docs/.nojekyll existent (commit b9e19c046dc27b0636d8b187ef25cb8a17f9b9a2). Le connecteur GitHub a renvoyé 403 pour l'écriture (blobs et fichier) ; le transfert via navigateur a échoué. Vérification : docs/index.html absent. Les 37 tests locaux passent. Reprise exacte : autoriser le connecteur GitHub pour ce dépôt uniquement, transférer fichiers et tests (aucun fichier joueur), créer le commit, activer Pages main:/docs, vérifier l'URL HTTPS et l'installation Android. Ne modifier aucun autre dépôt.
Accès rétabli après ajout de ce dépôt uniquement à l'installation GitHub du connecteur. 37/37 tests relancés. Phase suivante : commit des sources, activation de Pages et vérification de la publication.
Publication : sources vérifiées (23 blobs conformes), commit distant 0d7322c9aa16abdb1d1f47aaad42766243f8886f sur main. GitHub Pages activé depuis main:/docs avec HTTPS imposé. Prochaine vérification : résultat du déploiement et page Installation de l'URL publique, puis essai physique sur Android.
Déploiement GitHub Pages réussi sur le commit 0d7322c9 : https://github.com/webfourmi/vivre-l-histoire/actions/runs/51979067760 (build, report-build-status, deploy réussis). Adresse publique vérifiée : https://webfourmi.github.io/vivre-l-histoire/ . Chrome de recette affiche V0.3.2 Édition GitHub, « Mode hors ligne prêt », « Informations d’installation : accessibles » ; écran de sauvegarde avec aide d'import JSON depuis l'édition ChatGPT. Aucun test de l'installation native sur le Samsung physique. Avertissement de dépréciation Node.js du workflow Pages généré par GitHub, non bloquant. Point de reprise : tester l'installation sur Android et l'import d'une éventuelle partie de l'édition ChatGPT ; V0.4 uniquement sur accord.

# V0.4.0 — Souvenirs d’une vie : générateur de noms
26/12/2026 — base main c67a9c62539bf640a949503c96d703afe9822fad.
Phase 1 (complexité moyenne, Sol moyen) : générateur local, 5 cohortes pour 1800–1939, patronymes de deux décors, choix interactif à la création et à la naissance, patronyme paternel simplifié, sauvegardes schéma 3 sans réécriture, cache PWA renouvelé. Données éditoriales non statistiques, sources et limites dans SOURCES-NOMS.md.
Tests : 41/41 node --test, contrôle syntaxique de l'interface et du script mobile. Recette Android/Chromium non effectuée : binaire navigateur absent. TESTS-V040.txt et scripts/recette-mobile.cjs.
Reprise exacte : exécuter la recette mobile sur un navigateur équipé, puis après validation fusionner la branche v0.4.0-noms et vérifier le déploiement GitHub Pages et la mise à jour sans perte de données. Ensuite V0.4.1 : valider une direction artistique de cartes postales originales (Belle Époque, campagne, 1914–18, années 1920 et 1930), produire les images par lots puis les intégrer et vérifier taille/cache/accessibilité. V0.4.2 : portraits évolutifs et album familial. Pas de modification main à ce stade ; aucune sauvegarde réelle publiée.

# V0.4.1 — Souvenirs d’une vie : cartes postales
26/12/2026 — base branche v0.4.0-noms, commit 5edd156064d710225c17e8936dfe467b70dcf643.
Phase 2 (complexité moyenne, Sol moyen + génération d’images) : 12 illustrations originales, 5 périodes et 2 décors (10 vues) + 2 scènes familiales génériques. Galerie filtrable, carte de période dans les scènes, aperçu du lieu de naissance et album des périodes traversées. WebP local, cache PWA V0.4.1, aucune nouvelle donnée de sauvegarde. Références et limites : SOURCES-CARTES.md.
Tests : 45/45 node --test, contrôle syntaxique, vérification des 12 vignettes WebP 768 × 512. Test navigateur mobile réel non exécuté (binaire absent). TESTS-V041.txt.
Reprise exacte : V0.4.2 (complexité moyenne, Sol moyen + génération d’images) : créer une banque de portraits originaux par tranche d'âge et sexe avec cohérence de traits, modèle stable par identifiant de personne et transitions de portraits selon âge ; distinguer explicitement portrait individuel et illustration collective ; enrichir le carnet familial. Compléter progressivement le lot initial de 12 cartes vers les 30 prévues (scènes de métiers, logement, souvenirs). Puis recette mobile, valider la fusion de la PR n°1 et le déploiement GitHub Pages. Pas de modification main ni de sauvegardes réelles.

# V0.4.2 — Souvenirs d’une vie : portraits de famille
26/12/2026 — base branche v0.4.0-noms, commit d762cd66169d2bc20b10ac6c27f11732e574df96.
Phase 3 (complexité moyenne, Sol moyen + génération d’images) : 24 portraits originaux (4 séries de 6 âges), index de série stable à l'import et à l'agrandissement de la famille ; portrait du personnage actif, portraits datés du journal, fiches et historique des âges atteints, SVG autonome avec PNG embarqués. Les inconnues d'état civil sont conservées et les portraits de défunts restent figés. WebP préchargés, 543 384 octets. Aucun changement de schéma ni de sauvegarde. Sources et limites : SOURCES-PORTRAITS.md.
Tests 51/51 node --test, contrôle des dimensions et rendu Inkscape vérifié sur six portraits réels incorporés, correction de compatibilité WebP → PNG (SVG). Contrôle navigateur mobile réel non effectué (Chromium absent), script de recette mis à jour. TESTS-V042.txt.
Reprise exacte : exécuter scripts/recette-mobile.cjs sur machine avec Playwright + Chromium, puis validation et fusion PR n°1, vérifier le déploiement et conserver les sauvegardes. Compléter progressivement le lot illustratif vers les 30 cartes souhaitées (18 restantes) ; V0.5 : événements variables et relations, après validation. Ne pas modifier main sans accord.

## Publication V0.4.2 — 26/12/2026
Fusion PR n°1 validée par l’utilisatrice et réalisée sur main : 8f582defca58cd606222963d8203a1b31c9a7e08. Tests locaux relancés : 51/51. GitHub Pages : workflow 52016478587, build, report-build-status et deploy réussis. L’application contient V0.4.2 ; aucun changement de schéma ni suppression des familles locales. URL : https://webfourmi.github.io/vivre-l-histoire/ .
Point de reprise actualisé : vérifier sur le Samsung physique l'actualisation PWA et l'export SVG illustré, idéalement exporter un JSON de sauvegarde avant les essais. Puis V0.5 après validation : événements variables, relations et parcours diversifiés (complexité haute, Sol haut). Compléter progressivement les 18 cartes d'ambiance restantes. Aucune nouvelle mission lancée.

## Phase 1 — V0.5.0 (26 décembre 2026)
- 36 scènes personnelles optionnelles (72 choix), 40 % de chances par année admissible, tirage stable par famille/année, filtre âge/période/région/contexte. Une seule résolution par famille et année, sans répétition des scènes résolues. Un autre personnage peut avoir une offre adaptée avant résolution. Le joueur peut ignorer l'offre ou la passer explicitement. Les effets bornés et le journal séparé ne remplacent pas les 56 décisions annuelles.
- Schéma 3 maintenu : sideStory optionnel, graine stable pour les anciennes familles sans réécriture au chargement ; les imports, exports et changements de personnage conservent les épisodes. Cache V0.5.0.
- Tests locaux : voir TESTS-V050.txt (59 tests, dont 24 vies complètes dans un test, DOM simulé, service worker simulé). Pas de contrôle visuel sur navigateur mobile réel.
- SOURCES-EVENEMENTS.md justifie les contextes d'époque ; les probabilités et effets sont fictifs.
- Prochain point de reprise : après validation et fusion de la V0.5.0, phase 2 V0.5.1 — relations individualisées (proches/amis, qualité et évolution des liens, événements relationnels). Concevoir une extension compatible du schéma 3, tester les anciens états et préserver les indices existants. Ne pas démarrer sans validation. Complexité moyenne à haute ; Sol raisonnement moyen, élevé sur migration si nécessaire.

## Publication V0.5.0 — 26/12/2026
PR n°2 fusionnée après validation, commit main 080305fddb5b16aefb7033a0a526213581dd7cea. Déploiement GitHub Pages réussi (workflow 52020323512). Version publiée sans effacement volontaire des données locales. Phase 2 ensuite autorisée.

## Phase 2 — V0.5.1 — carnet de relations
- Complexité moyenne à haute : Sol moyen. Les proches directs (parents, conjoint, enfants, fratrie) ont une affinité réciproque ; les autres contacts sont propres au personnage joué. Trois connaissances fictives apparaissent à 6, 14 et 21 ans, noms d’époque déterministes et stables. Aucun portrait individuel supplémentaire.
- Une interaction facultative par foyer/année dès 6 ans (nouvelles +8 ; confidence +12 avec affinité initiale ≥45 ; distance −16). Les scores sont bornés de 0 à 100, les liens extérieurs reviennent par paliers de 3 tous les quatre ans sans échange vers leur valeur initiale, les liens familiaux restent stables. Les valeurs sont des paramètres narratifs, pas des données historiques. Les défunts restent consultables mais ne sont pas interactifs. L'indice global « Relations », les épisodes personnels et les décisions annuelles sont inchangés.
- Schéma 3 maintenu : journal relations optionnel pour les anciennes sauvegardes, sans écriture au chargement ; validation rejoue les interactions et garantit les scores. Cache V0.5.1. Onglet Relations, accès Ma vie, historique dans Journal.
- Tests locaux : 67/67 (dont 16 trajectoires de vie complètes avec relations, vérification réciprocité et changement de génération, décès, validation des sauvegardes, DOM et service worker simulés). Rapport TESTS-V051.txt. Recette mobile actualisée, mais navigateur réel indisponible (Chromium système incomplet et Playwright sans binaire).
- Reprise exacte : validation/fusion de la V0.5.1, vérifier le déploiement GitHub Pages et si possible tester sur smartphone. Ensuite V0.5.2 après autorisation : conséquences à long terme de choix et relations, avec déclenchements bornés et traçables, effets générationnels, tests de non-régression et import. Complexité haute, Astra moyen ou Sol haut selon portée, privilégier la solution la plus économique. Ne pas commencer sans validation.

## Publication V0.5.1 — 27/12/2026
PR n°3 fusionnée avec validation, main 2d23f3d75c3744a690f859a768acc1ccf599f864. Déploiement Pages 52021637474 terminé avec succès. 67 tests locaux. La V0.5.2 a ensuite été autorisée.

## Phase 3 — V0.5.2 — mémoire et conséquences différées (27/12/2026)
- Complexité haute (Astra moyen recommandé, ou Sol haut sur une surface limitée). Neuf mécanismes narratifs, 16 années sources ciblées (36 choix annuels), 8 types d'épisodes personnels (10 choix), événements relationnels quand un seuil de confiance/distance est franchi, réminiscence des objets réellement donnés ou hérités. Effets modestes, bornés et tracés, échéance 2–4 ans (ou à 6 ans au plus tôt pour un héritier). Un premier souvenir transmis par foyer et année donne un écho ; les autres objets restent transmis normalement. Les relations ne créent qu'une fois chaque type d'écho par acteur et contact.
- Les effets interviennent à la résolution de l'année d'échéance, après le choix annuel, avant décès éventuel. Le bénéficiaire peut être un enfant non joué. Un décès déjà intervenu empêche l'effet ; les échéances au-delà de 1939 restent visibles, en attente. Aucun effet biologique, aucun bonus rétroactif ; les données fictives ne sont pas des statistiques historiques. Les repères historiques existants restent inchangés. Les signatures des choix sources sont figées pour éviter que des corrections éditoriales ne rendent les anciennes sauvegardes incompatibles.
- Schéma 3 maintenu (longStory optionnel, création au besoin). Validation des sources, dates, plafonds, personnes, résultat, doublons. Journal : rubrique Mémoire et conséquences, origine, destinataire, date, statut, variations réelles ; renvoi dans Ma vie et indication de choix à écho différé. Cache V0.5.2.
- 76/76 tests locaux : dont 24 trajectoires mixtes complètes, effets différés positifs et mixtes, descendants inactifs, dons et héritages, non-rétroactivité, contrôle d'import et état final, DOM et service worker simulés. TESTS-V052.txt. Script de recette mobile étendu ; aucun binaire Chromium utilisable.
- Point de reprise : validation/fusion V0.5.2 et contrôle GitHub Pages. Vérifier actualisation, navigation Mémoire et export JSON sur téléphone réel. Puis décider avec l'utilisatrice de la prochaine priorité : compléter les 18 cartes postales manquantes / portraits d'entourage (complexité moyenne, Sol moyen + image), ou nouveau chapitre 1940–1945 avec documentation spécifique (complexité haute, Astra moyen). Ne pas lancer avant validation.

## Publication V0.5.2 — 27 décembre 2026
PR n°4 fusionnée dans main avec validation, commit bc152c27d88301bbc7045bcbe49a92f1d62bfb77. Workflow GitHub Pages 52023340705 réussi.

## V0.5.3 — 27 décembre 2026
Complexité moyenne, Sol moyen + ImageGen recommandés. 18 cartes WebP ajoutées, galerie de 30 cartes dont 11 Paris, 11 campagne et 8 scènes familiales. Le journal reconstitue sans écriture 19 cartes au maximum pour un parcours complet. Les scènes familiales sont liées aux années jouées. Aucune modification du moteur de sauvegarde. Cache renouvelé. TESTS-V053.txt contient les 77 tests réussis, avec DOM et service worker simulés. Contrôle du rendu sur téléphone restant.
Reprise précise après validation de la V0.5.3 : fusionner et vérifier GitHub Pages, puis contrôler la galerie, l’album et l’ouverture hors connexion sur Android. V0.5.4 proposée, portraits de l’entourage stables à l’import et par âge, complexité moyenne, Sol moyen + ImageGen. Attendre la validation de cette phase.

## V0.5.3 publiée
PR n°5 fusionnée sur main, 876e5e89ba20ac06ac30836cca41092788c7d1eb. GitHub Pages 52024087179 réussi.

## V0.5.4 — 27 décembre 2026
Complexité moyenne, Sol moyen et ImageGen recommandés. Entourage illustré dans Relations et Journal. 24 images, six séries à quatre âges. Attribution calculée sans écriture dans les sauvegardes. Les proches gardent les portraits familiaux. Le journal utilise la date et le personnage de chaque échange. Cache V0.5.4. Tests 79/79 dans TESTS-V054.txt, contrôle des découpes effectué, téléphone réel non testé.
Reprise après validation de cette version : fusionner et contrôler Pages, puis vérifier la fiche Relations et le Journal sur Android hors connexion. Pour une phase suivante soumettre le périmètre du chapitre 1940–1945 à validation avant rédaction (complexité haute, Astra moyen).

## V0.5.4 publiée
PR n°6 fusionnée sur main, 7a7238065f0bc180457939196fd8422adc9f7527. Publication Pages 52026809597 réussie.

## V0.5.5 — 27 décembre 2026
Complexité haute, Astra moyen recommandé. Accueil avec partie active, onglet Études et métier et accès Ma vie. 50 métiers, dix secteurs, recherche et filtres, conditions et inscription confirmée, reconversion, métier visible par personnage. L’orientation de 1897 et les activités du récit restent distinctes du métier principal. Le parcours reprend les décisions scolaires repérées par leurs libellés, sans attribuer automatiquement un métier aux anciennes vies. Durées et conditions simplifiées dans SOURCES-METIERS.md. Schéma 3 avec vocations optionnel, cache V0.5.5. 85 tests réussis, dont parcours des 50 métiers. TESTS-V055.txt. Contrôle smartphone restant.
Reprise après validation de la PR : fusion et vérification Pages. Contrôler sur téléphone le choix, la confirmation et la persistance du parcours. V0.5.6 après accord, complexité haute Astra moyen, concevoir la progression et les revenus métier sans double comptage avec les revenus annuels du récit.

## V0.5.5 publiée — 27 décembre 2026
Fusion effectuée sur main (af1ab33a3b77d48ebfa977ce11bd1e6bda6fc830), workflow Pages 52027678335 réussi. V0.5.6 autorisée ensuite.

## V0.5.6 — carrières et revenus
Complexité haute ; Sol moyen adapté à cette extension délimitée, avec vérification approfondie du moteur. Barème ludique des 50 métiers ; trois grades après 0, 3 et 8 années payées, augmentation de 20 % puis 40 % sur la base. Salaire versé une fois par année et membre qualifié, y compris les descendants non joués ; réservé aux années d'exercice, ancien métier conservé pendant une reconversion, nouveau compteur ensuite. Pas de salaire métier pendant la mobilisation, salaire avant succession. Le salaire remplace le revenu générique de décision, pas les autres effets ni les achats/dettes ; la première paie n'est disponible qu'après le choix. Les anciens métiers et épargnes sont conservés sans rétroactivité. Schéma 3 maintenu et registre optionnel vérifié au chargement ; cache V0.5.6. UI Ma vie et Études et métier, historique et montant de départ dans le catalogue. Le barème est fictif : pas de reconstitution de salaires historiques, chômage ou retraite. Tests dans TESTS-V056.txt : 91/91 (dont 50 rémunérations, promotions, guerre, reconversion, deux générations, décès, import, DOM et cache hors ligne simulés). Pas d'essai physique Android.
Reprise exacte : attendre la validation de fusion, fusionner la PR V0.5.6 et vérifier le workflow GitHub Pages ; contrôler la mise à jour et l'affichage sur Android. Ensuite proposer V0.5.7, événements professionnels et choix de carrière (complexité moyenne, Sol moyen) ; ne pas lancer sans accord.

## V0.5.6 publiée — 27 décembre 2026
PR n°8 fusionnée après accord, main 4b3ed714c2537d2e223c134ec8ad0b6946c7ed57. Déploiement Pages 52070124639 terminé avec succès. V0.5.7 autorisée ensuite.

## V0.5.7 — événements professionnels
Complexité moyenne à haute : Sol moyen, contrôle approfondi des revenus et de la validation. 14 scènes facultatives, 28 choix, dont une par secteur, mentorat, réussite, interruption d'activité et projet indépendant. Offre stable par acteur/année/parcours, une résolution maximum par acteur et par année, aucun tour annuel consommé. Modificateurs de revenu limités à l'année, sauf installation indépendante (coût 15 u, +25 % à partir du prochain tour, jusqu'à la reconversion). Année sans revenu = pas d'expérience, mais trace conservée ; pas de second revenu générique. La mobilisation bloque les scènes et le salaire métier. Registre optionnel careerEvents, schéma 3 maintenu, pas de réécriture rétroactive ; sauvegarde, journal et cache hors ligne. Les événements et montants sont des paramètres fictifs ; activité indépendante simplifiée, pas d'actif transmissible ni de chômage durable. Ma vie et Études et métier : accès au même événement, effets et coût affichés avant décision ; journal familial. Tests et limites : TESTS-V057.txt, DOM et service worker simulés ; smartphone physique non testé.
Point de reprise : validation de la fusion de V0.5.7, contrôler Pages et la mise à jour Android. Ensuite proposer V0.5.8 : enrichissement des parcours familiaux (choix et trajectoires des proches, héritage narratif), ou gestion plus fine de la carrière si souhaitée ; complexité moyenne à haute, Sol moyen/haut. Ne pas commencer sans validation.

## V0.5.7 publiée — 27 décembre 2026
PR n°9 fusionnée après accord, main f33b010aa077a33be18d57ca0b81dfca38859b0f. Pages 52071882235 terminé avec succès. V0.5.8 autorisée ensuite.

## V0.5.8 — éducation familiale et aspirations
Complexité moyenne à haute : Sol moyen, validation et non-régression. Module education.mjs ; support facultatif de 6 à 20 ans, actes lecture, pratique, rencontres, mentorat familial dès 10 ans avec parent qualifié ; une action par cible/année, même en changeant de personnage. Coût lecture/pratique 2 réserves, autres actes gratuits, effets bornés et enregistrés. Parent vers enfant direct ou personnage vers lui-même ; troisième génération contrôlée. Dès 10 ans jusqu'à 20 ans, un conseil parental et un projet personnel distincts par année, dix secteurs ou libre, jamais d'inscription automatique ni de remplacement du choix du descendant. Catalogue filtrable sur le projet propre ; accès Ma vie > Éducation des enfants > Famille > Éducation et avenir, Études et métier pour soi ; journal Éducation et aspirations. Registre education optionnel sans changement du schéma 3, compatibilité ancienne et export/import ; cache V0.5.8. Toutes les valeurs ajoutées sont ludiques. Texte Patrimoine corrigé sur les revenus avant 1919. 108/108 tests réussis, dont 24 trajectoires intégrales et trois générations, DOM et SW simulés ; recette Playwright bloquée par binaire Chromium manquant. Rapport TESTS-V058.txt.
Point de reprise : validation de la fusion V0.5.8, vérifier Pages, contrôler sur Android l'onglet Famille et le filtre des aspirations. Puis proposer V0.5.9 (bilan de vie, objectifs personnels et familiaux, accomplissements et chronologie de la lignée, sans imposer une voie unique) ; complexité moyenne, Sol moyen. Ne pas lancer avant accord.

## V0.5.8 publiée — 27 décembre 2026
PR n°10 fusionnée après accord, main 09bdfa679c14dc77a77ec1eaa3e0a636ba893c73. Déploiement Pages 52072670043 réussi. V0.5.9 autorisée ensuite.

## V0.5.9 — objectifs et bilan de vie
Complexité moyenne à haute : Sol moyen et tests ciblés. Huit objectifs facultatifs : qualification, trois années rémunérées, relations positives, souvenirs, accompagnement éducatif, don, aspiration d'enfant, qualification d'enfant. Un objectif actif par catégorie (personnel dès 6 ans, conditions spécifiques selon cible ; familial dès 21 ans), une modification par catégorie/acteur/année, retrait possible. Les objectifs se calculent sur les événements enregistrés de l'année du choix jusqu'à la clôture ou au remplacement, année de remplacement incluse dans les deux fenêtres (résolution annuelle et pas d'ordre intra-annuel reconstitué). Pas d'objectif rétroactivement attribué, aucune récompense, aucun score total. Bilan provisoire ou final de chaque personnage : parcours, qualifications, années rémunérées réellement enregistrées, épargne/biens/dettes, aspirations, enfants, dons et héritages, compétences transmises. Décès fige l'âge et les objectifs, membres non jouables sans statistiques inventées. Chronologie dérivée de la sauvegarde, sans écriture (naissances connues, mariages, décès, formations et promotions, installation indépendante, mentorat et aspirations, objectifs accomplis, relations fortes, souvenirs/dons/successions, épisodes personnels). Cartes et portraits locaux illustratifs ; filtres personnage et catégorie, 20 événements à la fois. Dons post-chapitre visibles en 1940 sans nouvelle année de jeu ni carte d'époque prétendue. Schéma 3 maintenu, lifeGoals optionnel, cache V0.5.9. 117/117 tests dans TESTS-V059.txt ; recette mobile bloquée par Chromium absent. Aucun nouveau fait historique ajouté.
Point de reprise : validation de la fusion V0.5.9, vérifier Pages, contrôler Bilan et chronologie sur Android. Proposer V0.6.0 : nouveau chapitre 1940–1945, d'abord cadrage et vérification documentaire des événements historiques, des transitions de sauvegarde et des limites de simulation ; complexité haute Astra moyen ou Sol haut sur étapes distinctes. Ne pas commencer avant validation.

## V0.5.9 publiée — 27 décembre 2026
PR n°11 fusionnée avec accord, main 41952f94f5602794ef0256a8472159ff32e967e0. Déploiement Pages 52074510212 réussi. Ouverture du chapitre suivant autorisée.

## V0.6.0 — vie civile de 1940 à 1945
Complexité haute, Astra moyen recommandé pour la continuité du moteur et la vérification documentaire. Le bouton « Poursuivre en 1940 » dans Ma vie active chapter1940 sans ajouter de tour ni dupliquer le foyer. L’ancienne fin de 1939 reste consultable. Schéma 3, deux bornes de fin selon l’avancement. La reprise conserve les 56 décisions et poursuit jusqu’à 62. Six scènes annuelles Paris et village, variantes jeunesse et métiers, pénuries sur les réserves, six épisodes personnels, souvenirs, retour d’une lettre en 1945, suivi des échos, relations, formations, rémunérations, bilan et chronologie. 12 cartes WebP ajoutées au cache. Six repères et choix de modélisation dans SOURCES-1940-1945.md. Les familles évoluent sans nouvelle naissance, mariage ou décès pendant ces six années. Rapport TESTS-V060.txt, 125/125 tests Node dont 24 trajectoires en 62 tours, import à chaque tour, 50 métiers et contrôles DOM/cache simulés. Chromium absent, rendu mobile non vérifié.
Reprise exacte après validation de la PR V0.6.0 — fusionner, contrôler GitHub Pages et l’actualisation de la PWA. Sur Android, ouvrir une famille à la fin de 1939, exporter une copie JSON, poursuivre en 1940, vérifier les cartes en mode avion puis la chronologie finale. Ensuite décider de la priorité avec l’utilisatrice avant toute nouvelle mission.

## V0.6.0 publiée — 27 décembre 2026

PR n°12 fusionnée avec accord sur main, commit 5f42267ef9303eae4c1fd294e01944ddf4c7cd35. Déploiement GitHub Pages 52075877246 réussi.

## V0.6.1 — Correspondance familiale

Complexité haute, Astra avec raisonnement moyen recommandé pour le moteur et les imports. Sol faible pour le suivi de publication. Récit facultatif accessible dans Ma vie et Famille entre 1940 et 1943. Un duo par foyer, un choix supplémentaire par année. Réponses au tour suivant, retrouvailles facultatives en 1944 ou 1945, transmission du courrier après la dernière décision. Historique mail facultatif, sans modification rétroactive des parties terminées. Module correspondance.mjs ajouté au cache.
Rapport TESTS-V061.txt — 133/133 tests Node, dont 24 lignées avec réimport annuel, envois répétés, actions invalides, navigation et cache simulés. Chromium indisponible.
Reprise exacte — attendre la validation de la V0.6.1 avant fusion de v0.6.1-correspondance. Contrôler ensuite le déploiement Pages et la version affichée dans la PWA. Sur Android, exporter une famille en 1939, poursuivre en 1940, choisir un proche, écrire en 1941, rouvrir hors ligne en 1942, relire la réponse dans Journal, organiser les retrouvailles en 1944 et vérifier la transmission du courrier après le bilan de 1945.

## V0.6.1 — Clarté du tour annuel, complément à la PR n°13

Complexité moyenne, Sol moyen recommandé. Récapitulatif « Mon année », accès à l’orientation et aux formations accessibles, sélection réversible et validation datée. Les choix facultatifs ne consomment pas le tour. Aucun changement de schéma. Cache v061-20261227-2. TESTS-V061-ANNEE.txt remplace le bilan précédent pour cette révision, 134/134 tests réussis, dont navigation simulée, modification du choix, double validation, fin de chapitre et filtrage des métiers. Chromium absent.
Reprise exacte — contrôler sur mobile le défilement vers une décision et sa confirmation, les choix de 1897, le prénom en 1908 et les fins de 1939 et 1945. Attendre la validation de la PR n°13 complétée avant fusion, puis vérifier Pages et le renouvellement du cache hors ligne. La suite historique reste à décider.

## V0.6.1 — Interface du carnet, PR n°13

Complexité moyenne, Sol moyen recommandé. Accueil adapté à la partie active, aperçu de naissance indépendant, navigation compacte avec menu Plus, fiche et sources dépliables, présentation du récit avec sa carte. Cache v061-20261227-3, sauvegardes inchangées. Rapport TESTS-V061-INTERFACE.txt, 135/135 tests Node réussis. Script de recette mobile adapté, Chromium local absent et aperçu local inaccessible au navigateur distant.
Reprise exacte — contrôler à 360 et 390 px la barre de navigation, la fiche dépliée, le bouton d’orientation de 1897 et la confirmation de fin d’année. Vérifier la reprise hors ligne. Attendre l’accord pour fusionner la PR n°13 puis contrôler GitHub Pages et le cache de la PWA.

## V0.6.1 publiée — 27 décembre 2026

PR n°13 fusionnée avec accord sur main, commit 477b1d01404a60cbfb03d2e538d32fe6f5618b29. GitHub Pages 52078279053 réussi. TESTS-FUSION-V061.txt, 135/135 tests Node. Suivi de publication de complexité faible, Sol faible recommandé.
Reprise — partir de ce commit publié. Contrôler à la prochaine recette Android la mise à jour depuis Installation, le menu Plus, l’orientation en 1897 et la reprise hors ligne. Aucune nouvelle version engagée.

## V0.6.2 — Informations repliables et parcours

Complexité moyenne. Sol avec raisonnement moyen recommandé pour l’interface et les tests. Base publiée 477b1d01404a60cbfb03d2e538d32fe6f5618b29. Commandes de dépliage sur Ma vie et Études et métier. Accès direct au parcours, situation et prochaine étape, deux chronologies individuelles, progression et conditions du catalogue. Cache v062-20261227-1. Moteur et format de sauvegarde inchangés.
TESTS-V062.txt — 136/136 tests Node réussis. Vérifications supplémentaires des raccourcis, de la séparation des générations, de l’interruption et de la reconversion. Interface et cache simulés. Chromium absent.
Reprise exacte — sur mobile vérifier le dépliage de Ma vie, la décision de 1897, les deux historiques et le filtre des formations accessibles. Attendre la validation de la branche v0.6.2-parcours avant fusion. Après fusion vérifier GitHub Pages et le cache hors connexion.

## V0.6.2 publiée — 27 décembre 2026

PR n°14 fusionnée avec accord sur main, commit 5dbd1761f5fb8dd04d3e538b47facdab84885e1e. GitHub Pages 52085640430 réussi. TESTS-FUSION-V062.txt, 136/136 tests Node. Suivi de publication de complexité faible, Sol faible recommandé.
Reprise — partir de ce commit publié. Contrôler à la prochaine recette Android le cache v062-20261227-1 depuis Installation, le repli des informations, les deux historiques et les filtres des métiers, puis la reprise hors ligne. Aucune nouvelle version engagée.

## V0.6.3 — Catalogue par projet et réorientation

Complexité moyenne, Sol moyen recommandé. Base publiée 5dbd1761f5fb8dd04d3e538b47facdab84885e1e. Le raccourci annuel disparaît en formation et en emploi. Filtrage par secteur et accès explicite à la réorientation. Champ facultatif careerSector par personnage, validé à l’import. Un nouveau souhait scolaire personnel actualise le projet, un conseil familial ne le change pas. Cache v063-20261227-1. TESTS-V063.txt — 138/138 tests Node, dont formation en cours, conservation du métier, annulation et confirmation, filtrage, import et indépendance des personnages. Chromium absent.
Reprise exacte — sur téléphone ouvrir une partie en cours de formation, vérifier le suivi annuel puis le catalogue et l’annulation de la réorientation. Attendre la validation de la branche v0.6.3-projet-metier avant fusion. Après fusion contrôler Pages et la mise à jour du cache.

## V0.6.4 — Vie sentimentale

Complexité haute, Astra avec raisonnement moyen recommandé pour l’intégration familiale et la validation des imports. Base de travail 07e6b6b03b5c32a35c03da0b33a5ac122fa1c29c, branche v0.6.3-projet-metier, PR n°15 encore distincte. Branche v0.6.4-rencontres. Schéma 3, historique facultatif love rejoué à l’import, unionEnd sur les unions archivées et loveFace sur les nouveaux conjoints. Le lien du conjoint archivé vers le personnage est conservé pour la filiation et le bilan. Accès par Ma vie ou Relations à partir de 21 ans. Cache v064-20261227-1.
TESTS-V064.txt — 146/146 tests Node dont 24 lignées, identité stable et réimport, choix non réciproque, fiançailles, mariage, enfants, séparation, veuvage, remariage, courrier, arbre et interface simulée. Chromium indisponible.
Reprise exacte — contrôler sur mobile une partie en 1905, le choix du lieu et le retour à Ma vie, puis les portraits dans Famille après séparation. Attendre la validation des fusions. Intégrer d’abord la V0.6.3, puis remettre la V0.6.4 sur la base de main en conservant uniquement ses changements si nécessaire après fusion squash. Vérifier les tests, Pages et le cache hors connexion.

## V0.6.4 publiée — 27 décembre 2026

PR n°15 puis n°16 fusionnées sur main avec accord. Déploiement intermédiaire annulé, version combinée publiée par GitHub Pages 52089857860. Rapport TESTS-FUSION-V064.txt, 146/146. Complexité du suivi faible, Sol faible recommandé.
Reprise — partir de e9c9f095fd452d0f9ffe8165323f15036aa608cf. À la prochaine recette Android, contrôler la mise à jour en V0.6.4, la formation en cours, les rencontres à 21 ans et la reprise hors ligne. Aucune version suivante engagée.

## V0.6.5 — Second métier et travail d’appoint

Ma vie → Mon foyer. Choisis pour l’année une activité complémentaire compatible avec ton âge, ton lieu, ton métier ou ta formation. Le revenu et la fatigue sont appliqués à la validation annuelle si les conditions restent remplies.
Rapport TESTS-V065.txt · ℹ pass 148. Complexité moyenne, Sol moyen. Reprise en V0.6.6 avec temps et budget familial.

## V0.6.6 — Temps et budget familial

Dans Mon foyer, la part des revenus versée à la caisse familiale est facultative et reconduite chaque année. Le bilan distingue épargne personnelle, logement, alimentation, école, imprévus et solde reporté. Le temps restant tient compte des formations et des proches.
Rapport TESTS-V066.txt · ℹ pass 150. Complexité haute, Astra moyen. Reprise avec les enfants et les contributions selon la période.

## V0.6.7 — Grandir, apprendre et contribuer au foyer

Naissances supplémentaires, soins, goûts et aptitudes, études, aide en nature et activité rémunérée annuelle. Les gains sont fictifs, modulés par période, sans équivalence en francs. Le jeu simplifie la fin de l’obligation scolaire (13 ans puis 14 dès 1936). Repères historiques [Éducation nationale](https://www.education.gouv.fr/lettre-information/lettre-information-juridique/LIJ_2018_204_novembre.html) et [Assemblée nationale](https://www.assemblee-nationale.fr/14/rap-enq/r2436.asp).
Rapport TESTS-V067.txt · ℹ pass 153. Complexité haute, Astra moyen. Reprendre par les métiers du conjoint et l’autonomie des adultes.

## V0.6.8 — Activité du conjoint et solidarité entre générations

Dans Mon foyer, le conjoint peut travailler à temps plein ou partiel, changer de métier ou rester au foyer. Son activité est reconduite. Dès 18 ans, un enfant peut quitter le budget familial ou y revenir. Dès les 55 ans du parent joué, l’enfant adulte peut lui verser 1 unité ou l’héberger. L’aide et la réduction de logement sont des conventions de jeu. Le test d’interface couvre l’ouverture du foyer, les soins, le travail du conjoint et le budget.
Rapport TESTS-V068.txt · ℹ pass 158. Complexité haute, Astra moyen. Contrôler la publication GitHub Pages et le cache v068 puis vérifier sur Android Ma vie → Mon foyer → activité, budget et enfant. La recette mobile locale n’a pas pu démarrer, exécutable Chromium absent.

## Après fusion V0.6.8

PR nº 17 fusionnée et publication Pages réussie. Voir TESTS-FUSION-V068.txt. Reprise recommandée sur Android, Sol faible. Ouvrir une sauvegarde antérieure, contrôler le pied de page V0.6.8, ouvrir Ma vie → Mon foyer, modifier une activité et le budget, relancer hors ligne et vérifier le maintien des choix avant validation annuelle.

## V0.7.0 — Interface immersive annuelle

Complexité moyenne, Sol moyen. La scène et les repères précèdent la grille des domaines et la décision ; les raccourcis renvoient à des écrans opérationnels. 159 tests réussis, dont la navigation immersive en 1936 et l’avancement unique en 1937. Pas de modification des règles ou du stockage. Cache v070. La recette mobile réelle reste à vérifier (Chromium absent dans l’environnement).
Point de reprise : vérifier la PR V0.7.0, fusionner après validation et contrôler Pages. Puis, pour la V0.7.1, concevoir un logement persistant avec confort progressif, contraintes liées à la période, au milieu et à la région ; documenter ses règles avant développement et tester les anciennes sauvegardes.

## Fusion V0.7.0

PR nº 18 fusionnée et publication Pages réussie. Voir TESTS-FUSION-V070.txt. Reprise sur v0.7.1-logement, avec contrôle du budget, des sauvegardes et du cache.

## V0.7.1 — Mon logement

Complexité haute, Astra moyen recommandé pour la persistance et le budget. Sol faible pour le contrôle visuel. Le module docs/logement.mjs rejoue les projets depuis le champ facultatif dwelling. Le débit suit settleHome dans le moteur, puis la synchronisation du personnage. Charges prises en compte dès l’année suivante. La galerie des quatre ambiances est intégrée à la page par feuille d’images WebP. Voir SOURCES-LOGEMENT.md pour les conventions de jeu.

167 tests réussis, rapport TESTS-V071.txt. Vérifier la branche v0.7.1-logement sur téléphone avant la prochaine publication si possible. Comparer les vues Paris et village, le projet annulé, le passage annuel, le journal et la reprise hors connexion. Après validation, fusionner puis vérifier la publication Pages et le cache v071. La suite envisagée est la V0.7.2 sur les commerces et le pouvoir d’achat, à valider séparément.

## Fusion V0.7.1

PR nº 19 fusionnée, publication Pages réussie. Voir TESTS-FUSION-V071.txt. Étape suivante autorisée, la V0.7.2 sur les achats et le pouvoir d’achat.

## V0.7.2 — Les commerces et le pouvoir d’achat

Complexité haute, Astra moyen recommandé pour les opérations de fin d’année et les imports. Sol faible pour le contrôle visuel. Le champ facultatif order conserve la commande en cours. Les achats terminés se trouvent dans objects avec la propriété purchase. Le moteur appelle settleOrder après settleHousing, avant les successions. L’image docs/cartes/mercerie.webp présente 16 vignettes dans l’ordre du module commerces.mjs. Test complet dans TESTS-V072.txt, 175 réussites, dont commande, budget, transmission, anciennes parties et cache.

Prochaine reprise sur v0.7.2-commerces. Contrôler si possible l’affichage Android des filtres, des vignettes et du carnet. Préparer une commande, fermer et reprendre, modifier le règlement, valider une année puis vérifier l’objet dans Famille. Après validation, fusionner et vérifier le déploiement Pages du cache v072. La V0.7.3 sur l’alimentation et les repas reste à valider séparément.

## Fusion V0.7.2

PR nº 20 fusionnée et publiée, voir TESTS-FUSION-V072.txt. V0.7.3 alimentation réservée à plus tard selon la demande de passer directement à la V0.7.4.

## V0.7.4 — Loisirs, fêtes et vacances

Complexité moyenne à haute : Sol moyen pour contenu et interface, Astra moyen recommandé pour intégration moteur, sauvegardes et vérification. Le module docs/loisirs.mjs conserve un projet par année et son historique, dans un champ facultatif. Débit après logement et achats, bonus, journal. Les illustrations WebP sont mises en cache. Sources et conventions dans SOURCES-LOISIRS.md. 182 tests réussis, rapport TESTS-V074.txt. Aucun rendu mobile réel faute de Chromium.

Point de reprise : vérifier la PR de v0.7.4-loisirs, tester l’écran Mes loisirs et mes vacances si un téléphone ou Chromium est disponible, fusionner après validation et contrôler la publication Pages et le cache v074. Prochaine évolution possible : reprendre la V0.7.3 sur l’alimentation ou commencer la V0.7.5 selon validation.

## Fusion V0.7.4

PR nº 21 fusionnée et publication GitHub Pages réussie. Voir TESTS-FUSION-V074.txt. Reprise recommandée : V0.7.3 alimentation (repas, potager, budget, rationnement), Sol moyen pour contenu et interface, Astra moyen pour le moteur et les tests. Attendre la validation explicite du lancement. Conserver les parties sauvegardées et vérifier les interactions avec les projets de logement, achats et loisirs.

## V0.7.5 — À table !

L'alimentation proposée initialement en V0.7.3 est réalisée en V0.7.5 pour conserver une numérotation croissante. Complexité moyenne à haute : Sol moyen pour contenu et interface, Astra moyen recommandé pour intégration et vérification.
Le module docs/alimentation.mjs réutilise la même composition du foyer que foyer.mjs. Les provisions réduisent de 10 centi-unités au plus la ligne alimentation de l'année suivante. La préparation annuelle est facultative, stockée dans food.plan puis food.history ; elle se règle après logement et achats, avant loisirs. Potager et poulailler restent gérés par logement. Repères de rationnement 1917–1918 et 1940–1945. Les anciennes parties ne requièrent pas ce champ. Sources et conventions dans SOURCES-ALIMENTATION.md ; 189 tests réussis, TESTS-V075.txt. Cache v075. Aucun rendu Android réel faute de Chromium.

Point de reprise : vérifier la PR de v0.7.5-alimentation. Tester si possible sur téléphone « À table ! », les 4 menus, l'activation du budget, la préparation des provisions et l'effet l'année suivante. Fusionner seulement après accord, contrôler Pages. Suite possible V0.7.6 : hygiène, santé et soins historiques (contenu documentaire, pas de conseils médicaux), après validation.

## Fusion V0.7.5

PR nº 22 fusionnée et publication GitHub Pages réussie. Voir TESTS-FUSION-V075.txt. V0.7.6 autorisée : hygiène, santé et soins dans la vie quotidienne.

## V0.7.6 — Hygiène et soins

Complexité moyenne à haute : Sol moyen pour contenu historique et interface, Astra moyen recommandé pour intégration et vérification. Le champ facultatif care contient un projet annuel et son historique. Le personnage actif peut sélectionner un membre vivant de la famille disposant de jauges. Les effets sont ludiques et les conditions d'accès simplifiées ; aucune prescription médicale. Le moteur règle le soin après logement et achats, avant alimentation et loisirs. Le raccordement à l'eau est reconnu dès l'année suivante. Chronologie visible au fil de l'époque. Sources dans SOURCES-HYGIENE.md ; 196 tests réussis, TESTS-V076.txt ; cache v076. Rendu Android réel non vérifié (Chromium absent).

Point de reprise : contrôler la PR v0.7.6-hygiene et vérifier si possible sur mobile le sélecteur de personne concernée, les six actions, l'annulation, la confirmation annuelle et le carnet des soins ; fusion après accord et contrôle Pages. Suite possible V0.7.7 : transports et déplacements quotidiens (marche, vélo, train, tramway, autobus, automobile), à valider.

## Fusion V0.7.6

PR nº 23 fusionnée et publication GitHub Pages réussie. Voir TESTS-FUSION-V076.txt. V0.7.7 transports et déplacements autorisée.

## V0.7.7 — Mes déplacements

Complexité moyenne : Sol moyen pour contenu et interface, Astra moyen recommandé pour intégration et vérification. Le champ facultatif travel contient un trajet annuel représentatif avec motif et historique. Neuf moyens de transport selon l'époque et le lieu ; la bicyclette dépend d'un achat préalable. Durées et coûts fictifs ; automobile avec chauffeur, non achat de véhicule. Le moteur règle le déplacement après logement, achats, soins et alimentation, avant loisirs. Les pénuries perturbent les durées et coûts ; aucune voiture avec chauffeur en 1940–1944. Sources et conventions dans SOURCES-TRANSPORTS.md. 203 tests réussis, TESTS-V077.txt ; cache v077. Rendu Android réel non vérifié (Chromium absent).

Point de reprise : vérifier la PR de v0.7.7-transports, tester si possible sur mobile le sélecteur de motif, le catalogue de modes, l'annulation, la confirmation et le carnet. Fusionner seulement après accord, contrôler Pages. Suite possible V0.7.8 : information et communication (journaux, courrier, téléphone, télégraphe, TSF) en réutilisant les systèmes existants de correspondance et de radio, à valider.

## Fusion V0.7.7

PR nº 24 fusionnée et publication GitHub Pages réussie. Voir TESTS-FUSION-V077.txt. V0.7.8 information et communication autorisée.

## V0.7.8 — Information et communication

Complexité moyenne : Sol moyen pour contenu et interface, Astra moyen recommandé pour intégration et vérification. Le champ facultatif info contient une action annuelle et son historique. Trois sujets de messages fictifs pour courrier, télégramme et téléphone. Les nouvelles de content.mjs sont réutilisées avec leurs sources ; la TSF acquise utilise le loisir radio existant, la correspondance 1940–1945 réutilise mailPanel et le récit de séparation. Les dépenses passent après logement, achats, soins, alimentation et déplacements, avant loisirs. Conventions dans SOURCES-INFORMATION.md. 210 tests réussis, TESTS-V078.txt ; cache v078. Rendu Android réel non vérifié (Chromium absent).

Point de reprise : contrôler la PR de v0.7.8-information, vérifier sur téléphone les actions, le choix du sujet, l'accès à la TSF achetée et au récit de guerre, puis fusion après accord et contrôle Pages. Suite recommandée V0.7.9 : regrouper les rubriques du quotidien en domaines clairs sur mobile, synthétiser les actions prévues et le budget de l'année avant confirmation ; conserver les fonctionnalités et les sauvegardes. Attendre validation.

## Fusion V0.7.8

PR nº 25 fusionnée et publication GitHub Pages réussie. Voir TESTS-FUSION-V078.txt. V0.7.9 refonte annuelle autorisée.

## V0.7.9 — Mon année

Complexité moyenne à haute : Sol moyen pour interface, Astra moyen recommandé pour intégration et recettes. Tableau en tête de Ma vie, quatre groupes de vie quotidienne repliables, coûts fixes et solde estimé des réserves, caisse familiale distincte de l’épargne, récapitulatif unique des projets dans le tableau et avant confirmation. Les activités variables du foyer ne sont pas incluses dans les coûts fixes. Le brouillon de décision reste sélectionné durant la navigation et la réédition de projets (session uniquement), revalidé avant affichage. Aucune modification du schéma de sauvegarde ou de l'ordre de règlement. 213 tests réussis, TESTS-V079.txt ; cache v079. Recette Android réelle non vérifiée : Chromium absent.

Point de reprise : contrôler la PR v0.7.9-interface-annuelle, vérifier le rendu sur téléphone (rubriques repliées, retour depuis un projet, confirmation, estimation de réserves et caisse), fusionner après accord et contrôler GitHub Pages. Suite proposée V0.8.0 : audit transversal de jouabilité (Paris/village, jeunesse/adulte, guerre), clarté des effets et équilibrage du budget ; complexité haute, Astra moyen, à valider.

## Fusion V0.7.9

PR nº 26 fusionnée. Publication Pages réussie. Voir TESTS-FUSION-V079.txt. Reprise sur l’audit de jouabilité V0.8.0 autorisé, sans changement du jeu.

## Audit V0.8.0 sur V0.7.9

Complexité haute, Astra moyen recommandé pour les simulations et le règlement, Sol moyen pour les textes. Audit seul, aucune modification du jeu publié. Voir AUDIT-V080.md, scripts/audit-v080.mjs, TESTS-AUDIT-V080.txt et TESTS-FUSION-V079.txt. Deux exécutions concordantes, 56 parcours, 3 472 tours, 213 tests de référence réussis. Chromium indisponible.

Reprise après validation des corrections : reproduire le cas 1907, préparer une projection de confirmation sans mutation puis traiter le télégramme de 1884 et la décision de 1935. Comparer les métiers avant d’ajuster l’économie. Actualiser les attentes du script, relancer node --test et la recette mobile si disponible. La version installable demeure la V0.7.9.

## V0.8.0 — Réalisme et équilibre

Audit intégré par PR 27. Complexité haute, Astra moyen pour prévisions et simulations, Sol moyen pour les textes. Les anciennes parties conservent leur mode. Les revenus historiques du jeu restent inchangés. Nouvelle option flex et réduction enfant, confirmation calculée par choose sur copie, petite enfance, décisions 1935, mention de l’ancienneté pour les congés. Cache v080.

218 tests réussis, 56 vies et 3 472 décisions sans écart de caisse ou de réserves après sélection. Voir TESTS-V080.txt, TESTS-PARCOURS-V080.txt et TESTS-ECONOMIE-V080.txt. Android réel non vérifié (Chromium absent). Reprise après déploiement : contrôler sur téléphone le mode ajustable, l’avertissement de projet annulé et la confirmation de naissance. Pour une évolution ultérieure, comparer les foyers agricoles en période de mobilisation et les budgets à contribution fixe. Ne pas augmenter uniformément les salaires sur ces seuls scénarios.

## Fusion V0.8.0

PR nº 28 publiée avec succès. Voir TESTS-FUSION-V080.txt. Reprise sur le contrôle mobile de la caisse ajustable et des projets reportés.

## V0.8.1 — La garde-robe familiale

Complexité moyenne, Sol moyen pour les textes et Astra moyen pour la gestion des pièces, la sauvegarde et les tests. Module vetements.mjs, champ facultatif clothes, paiement après loisirs, illustrations du catalogue réutilisées. Sources et règles dans SOURCES-VETEMENTS.md. 224 tests réussis, dont six dédiés aux vêtements, audit des 56 parcours de référence réussi. Cache v081. Rendu Android réel non vérifié.

Reprise : contrôler la PR v0.8.1-vetements et, si possible, la sélection d’un enfant, les reprises et la transmission sur mobile. Après accord, fusion et contrôle Pages. L’usure concerne les pièces de la garde-robe, pas les achats du patrimoine. Les coupons sont évoqués sans compteur.

## V0.8.2 — Le porte-monnaie

Branche basée sur la PR 29 encore ouverte. Complexité moyenne, Sol moyen pour les textes, Astra moyen pour la compatibilité des comptes. Une ancienne unité s’affiche comme 100 F. Les nombres persistés restent inchangés. Conversion des anciennes chaînes à la lecture. Planche WebP originale de 12 illustrations, 13 repères, sources dans SOURCES-MONNAIE.md. Tests : 228 réussites dont quatre dédiées à la monnaie. Cache v082. Rendu Android réel non vérifié.

Reprise : après accord, intégrer la garde-robe puis le porte-monnaie et contrôler la publication Pages. Vérifier visuellement les vignettes sur mobile en 1884, 1898, 1941, 1942 et 1944. Le chantier quartier et village reste en pause.

## Fusion V0.8.1 et V0.8.2

PR 29 puis 30 fusionnées, publication réussie. Voir TESTS-FUSION-V082.txt. Reprise sur les indices historiques de prix et salaires.

## V0.8.3 — Coût de la vie

Branche v0.8.3-cout-de-la-vie. Calculs et compatibilité des archives de complexité haute (Astra moyen recommandé), présentation et recette de complexité moyenne (Sol moyen). Voir SOURCES-ECONOMIE.md pour les approximations.
230 tests réussis avec node --test (TESTS-V083.txt). Les 56 parcours de node scripts/audit-v080.mjs --historique couvrent 3 472 années jouées (TESTS-PARCOURS-V083.txt). DOM simulé, sans essai physique Android.
Reprise après validation de la V0.8.3, fusionner la branche dans main, contrôler Pages et le nouveau cache v083, puis vérifier sur mobile le panneau Coût de la vie, la reprise d’une famille et le passage de 1939 à 1940. Le quartier et le village restent en pause.

## Fusion V0.8.3

PR 31 publiée sur main, contrôles dans TESTS-FUSION-V083.txt. Reprise sur téléphone Android, vérifier le cache v083 et le panneau Coût de la vie avant et après le passage à 1940 sur une famille de test. Aucune nouvelle évolution engagée. Vérification de faible complexité, Sol faible recommandé.

## V0.9.0 — Mon quartier et mon village, phase 1

Branche v0.9.0-quartier basée sur la publication a216588. Intégration calendrier et sauvegardes de complexité haute (Astra moyen recommandé). Interface et recette de complexité moyenne (Sol moyen recommandé).

Accès par la scène de l’année ou Ma vie quotidienne → Sorties et communication. Une visite facultative par foyer et par an. Jusqu’à 11 lieux à Paris et 9 au village. Le carnet conserve le visiteur, la destination et le choix. Les scènes et les effets sont fictifs. Cartes postales existantes par époque. Repères consultables au métro, à l’école, au lavoir et à la boulangerie pendant le rationnement.

237 tests réussis (TESTS-V090.txt). 56 parcours 1884–1945 avec visites et indices (TESTS-PARCOURS-V090.txt). Sans visite, sortie de l’audit historique identique à TESTS-PARCOURS-V083.txt. Recette mobile non exécutée, voir TESTS-MOBILE-V090.txt.

Reprise avant publication, exécuter CHROMIUM_PATH=/chemin/vers/chromium node scripts/recette-mobile.cjs sur un environnement avec Chromium, contrôler les deux décors à 360 px et le carnet après rechargement. Après accord, fusionner et vérifier Pages et le cache v090. Les habitants récurrents de la phase 2 restent à valider séparément.

## Fusion V0.9.0

PR 32 publiée sur main. Contrôles dans TESTS-FUSION-V090.txt. Reprise validée sur les habitants récurrents de la phase 2.

## V0.9.1 — Les habitants

Branche v0.9.1-habitants sur la fusion 12909733. Calcul des relations et compatibilité des archives de complexité haute (Astra moyen recommandé). Interface et recette de complexité moyenne (Sol moyen recommandé).

Chaque poste est identifié par lieu et génération. Les noms utilisent la graine stable de la partie. Les visites réalisées avant l’année affichée alimentent les relations individuelles. Le carnet conserve l’occupant historique. À 65 ans, une nouvelle personne prend la relève sans hériter des affinités. Portraits adultes et matures issus des modèles existants. Aucune réécriture des sauvegardes.

242 tests réussis dans TESTS-V091.txt. 56 parcours de 1884 à 1945 avec visites et 644 interactions dans TESTS-PARCOURS-V091.txt. Sans visite, 56 parcours identiques au relevé historique TESTS-PARCOURS-V083.txt. Interface vérifiée sur DOM simulé, Chromium local indisponible.

Reprise après validation de la PR, fusionner et vérifier GitHub Pages et le cache v091. Sur mobile, revoir la même boulangère dans le quartier puis Ma vie sociale, contrôler son portrait en 1896 et 1897 et le changement de titulaire en 1922. Vérifier la réouverture hors ligne. Phase 3 (entraide et rivalités) à confirmer.

## Fusion V0.9.1

PR 33 fusionnée et publiée, voir TESTS-FUSION-V091.txt. Reprise validée sur les services de voisinage et rivalités.

## V0.9.2 — Les services entre voisins

Branche v0.9.2-entraide sur fb8eca66. Règles et validation des sauvegardes de complexité haute (Astra moyen recommandé). Interface et tests de complexité moyenne (Sol moyen recommandé).

La réputation locale est calculée à partir des échanges du personnage. Le service coûte 3 points d’énergie, donne 12 points d’affinité et 5 de réputation locale. La demande peut restituer 6 points d’énergie, avec un délai de trois ans ou un nouveau service. Une dispute enlève 22 points d’affinité et 8 de réputation locale. La réconciliation est disponible en dessous de 20 d’affinité. Les valeurs sont plafonnées à 100.

248 tests réussis dans TESTS-V092.txt. Les 56 parcours de node scripts/audit-v080.mjs --historique --visites --entraide ont exercé 942 services, 513 demandes, 756 disputes et 164 réconciliations (TESTS-PARCOURS-V092.txt). Les 56 parcours --historique --visites --habitants donnent un relevé identique à TESTS-PARCOURS-V091.txt. Interface testée sur DOM simulé, sans téléphone physique.

Reprise après accord, fusionner la PR V0.9.2, vérifier Pages et le cache v092. Sur mobile, tester une visite à la ferme puis Ma vie sociale → Interagir → Ramasser les œufs et vérifier la demande d’aide l’année suivante. Contrôler le carnet hors ligne. La V0.9.3 (fêtes et traditions) reste à valider.

## Fusion V0.9.2

PR 34 fusionnée et publiée, voir TESTS-FUSION-V092.txt. Reprise validée sur les fêtes et les marchés.

## V0.9.3 — Fêtes, bals et marchés

Branche v0.9.3-fetes sur f40e3a79. Recherche historique et calendrier de complexité moyenne (Sol moyen recommandé), intégration et validation des sauvegardes de complexité moyenne (Sol moyen recommandé).

11 nouveautés et 4 loisirs existants réunis en un seul calendrier. Sources liées dans docs/fetes.mjs. Les fêtes et marchés partagent le créneau de loisir du foyer, les visites restent indépendantes. Raccourci pour les événements exceptionnels depuis la scène annuelle.

253 tests réussis dans TESTS-V093.txt. Les 56 parcours de node scripts/audit-v080.mjs --historique --visites --entraide --fetes couvrent les 15 activités, soit 3 241 sorties réalisées (TESTS-PARCOURS-V093.txt). Les 56 parcours sans --fetes donnent un relevé identique à TESTS-PARCOURS-V092.txt. Interface sur DOM simulé, sans test Android physique.

Reprise après accord, fusionner la PR V0.9.3, contrôler Pages et le cache v093. Vérifier sur mobile le calendrier et les cartes sources en 1919, 1934 et 1944 à Paris, puis une veillée des colis au village. Vérifier la réouverture hors ligne. V0.9.4 (modernisation des rues) à confirmer.

## Fusion V0.9.3

PR 35 fusionnée et publiée, voir TESTS-FUSION-V093.txt. Reprise validée sur la modernisation du quartier et du village.

## V0.9.4 — La rue au fil des années

Branche v0.9.4-rues sur 033f782f. Intégration de l’historique des travaux et des transports de complexité haute (Astra moyen recommandé). Illustration comparative et vérification de complexité moyenne (Sol moyen recommandé).

Vue de la rue calculée sans changement de schéma. Les actions d’indice 2 du lavoir, de l’école et du marché nécessitent respectivement le réseau d’eau, l’électricité et une automobile disponible. Sources et dates de simulation dans docs/rues.mjs et les modules existants.

257 tests réussis dans TESTS-V094.txt. 56 parcours et vérification visuelle des illustrations dans TESTS-PARCOURS-V094.txt. Reprise après accord, fusionner la PR V0.9.4, vérifier Pages et le cache v094. Contrôler à 360 px le sélecteur d’année et les projets à Paris en 1908 et au village en 1928, puis la réouverture hors ligne. La V0.9.5 (déménagement et changement de milieu social) reste à valider.

## Fusion V0.9.4

PR 36 fusionnée et publiée, voir TESTS-FUSION-V094.txt. Reprise validée sur les déménagements et la mobilité sociale.

## V0.9.5 — Déménagement et niveau de vie

Branche v0.9.5-mobilite sur la fusion 3e8a526b. Le lieu de naissance, les anciens achats et les relations sont conservés. Les propriétaires gardent leur maison. Les déplacements Paris–village et la revente restent hors périmètre.

Vérifications effectuées avec node --test (263/263, TESTS-V095.txt) et node scripts/audit-v080.mjs --historique --visites --entraide --fetes --mobilite (56 parcours, 192 déménagements, 52 annulations, TESTS-PARCOURS-V095.txt). Sans --mobilite, sortie identique à TESTS-PARCOURS-V093.txt. Interface testée en DOM simulé, sans essai Android physique.

Reprise après validation de la PR V0.9.5 — fusionner, contrôler le déploiement Pages et le cache v095, puis vérifier sur Android la comparaison des charges, le remplacement du choix, le passage d’année et la réouverture hors ligne. Recommandations de coût pour la recette mobile (complexité moyenne, Sol moyen) et le contrôle des trajectoires économiques (complexité haute, Astra moyen).

## Fusion V0.9.5

PR 37 fusionnée, publication Pages réussie. 263 tests rejoués. Voir TESTS-FUSION-V095.txt.

## V0.9.6 — Les saisons

Branche v0.9.6-saisons sur la fusion 9eab2e7. Vue des quatre saisons, six activités locales nouvelles, accès direct aux menus existants, répartition de la dépense annuelle de logement (chauffage inclus) et alimentation sans augmentation ni double débit. Sources dans SOURCES-SAISONS.md. Aucun changement de format des sauvegardes. Une activité de loisirs par an reste la règle.

268 tests réussis, dont parcours UI simulé, options locales, restrictions et arrondis. 56 vies de 1884 à 1945 avec 3 472 années saisonnières contrôlées et 728 activités saisonnières programmées ; prévisions et soldes concordants, export-réimport validé. Voir TESTS-V096.txt et TESTS-PARCOURS-V096.txt.

Reprise : après accord, fusionner la PR V0.9.6, vérifier le déploiement Pages et le cache v096, puis vérifier sur Android les quatre onglets, les montants, le remplacement d'une activité et la réouverture hors ligne. Suite proposée : fêtes familiales et traditions (anniversaires, mariages, naissances, rites), à valider. Complexité moyenne, Sol moyen pour le développement et les tests ; Astra moyen si audit approfondi des sources historiques.

## Fusion V0.9.6

PR 38 fusionnée et publiée, voir TESTS-FUSION-V096.txt. Les 268 tests ont été rejoués. Prochain point de reprise : clarifier le modèle ressources/épargne/caisse familiale avec le joueur avant toute modification économique ; V0.9.7 (traditions) après validation.

## V0.9.7 — Réforme des ressources

Branche v0.9.7-ressources sur la fusion 51ef0e34. Conversion volontaire et non répétable des anciennes réserves (5 F de référence par point, indexés), reprise du solde de budget précédent, nouvelles parties en francs, liquidités personnelles inchangées. Les points anciens restent dans le format de sauvegarde pour valider l'historique mais ne servent plus aux paiements et seuils financiers des parties converties. Caisse et achats réconciliés par un journal de flux, déficit reporté, versement d'épargne, combustible payé à l'avance déduit des charges. Tableau illustré avec produits et équipements réellement présents. Les dépenses des parents pendant l'enfance restent narratives. Prix et quantités de lots sont des conventions. Note historique SOURCES-RESSOURCES.md.

Tests : 273/273, TESTS-V097.txt. Audit combiné sur 56 vies jusqu'à 1945, 3472 années saisonnières, 179 lots de combustible achetés, 239 commandes communes réalisées, toutes les prévisions concordantes et sauvegardes réimportées, TESTS-PARCOURS-V097.txt. Les déficits sont fréquents dans certaines configurations (notamment taux de contribution 50 %) ; ils persistent volontairement. UI testée en DOM simulé, aucun test Android physique.

Point de reprise après validation : fusionner et vérifier GitHub Pages et cache v097. Recette Android : une ancienne partie et une nouvelle, conversion, comparaison caisse/épargne, achat identique aux deux tarifs, achat de combustible, versement, passage d'année et réouverture hors ligne. Observer les difficultés des foyers en déficit et, si nécessaire, équilibrer la simulation des revenus et charges. Phase suivante proposée : traditions familiales, à valider. Complexité élevée, Astra moyen pour audit économique ; Sol moyen pour interface et test mobile.

Le parcours de référence de la V0.9.6, rejoué sans conversion, produit exactement le même rapport (comparaison octet par octet).

## Fusion V0.9.7

PR 39 fusionnée, 273 tests réussis. Reprise V0.9.8 : enfants, navigation Android et relations.

## V0.9.8 — Enfants, navigation et relations

Branche v0.9.8-famille-relations, issue de la fusion ec404bde59e49f6f17266b5ea327fb45d509819f. Pages V0.9.7 publié (run 52233773168 réussi).

Un seul espace enfant depuis le foyer et la famille ; prévision annuelle renvoie vers cet espace pour les choix concernés. Les activités annuelles et l'accompagnement scolaire ponctuel restent deux mécanismes distincts. Retour/Avance via History API et bouton Retour, sans remonter le calendrier ni rétablir d'ancienne sauvegarde. Quotas familiaux et extérieurs séparés (1/2/3 selon Relations 0–59/60–79/80–100), figés à la première action de l'année, par foyer. Une interaction annuelle par lien, même lors d'un changement de personnage. Le conjoint a trois choix spécifiques dans le quota familial. Les anciennes archives sont conservées et migrées à la première action moderne.

276 tests réussis, TESTS-V098.txt. Audit historique complet avec visites, entraide, fêtes, mobilité, saisons, ressources et relations : 56 vies, 3472 années saisonnières, 3136 années avec les deux types d'interaction, 8400 actions familiales dont 2128 actions de couple, 6971 actions extérieures supplémentaires (services locaux comptés séparément). Prévisions conformes, réimports réussis. TESTS-PARCOURS-V098.txt. Le bouton Retour a été testé en DOM simulé, pas sur appareil Android physique.

Point de reprise : attendre validation de la PR V0.9.8, fusionner puis vérifier Pages et cache v098. Recette Android : choisir une action annuelle, ouvrir Famille puis Mes enfants, retour système deux fois, vérifier le brouillon puis une action famille et une action quartier auprès d'une personne visitée ; vérifier le compteur, les actions du conjoint, les choix éducatifs et la réouverture hors ligne. Suite proposée : fêtes et traditions familiales, à valider. Complexité moyenne, Sol moyen pour interface et navigation ; élevée pour validation des quotas historiques, Sol élevé pour tests.

## Fusion V0.9.8

PR 40 fusionnée. 276 tests validés avant publication. Reprise V0.9.9 : événements familiaux.

## V0.9.9 — Fêtes et événements familiaux

Branche v0.9.9-evenements-familiaux, issue de la fusion eedcec8e8308236d2886b48be95bbef221bee247. Version V0.9.8 publiée (Pages 52237104565 réussi).

Carnet dédié accessible depuis Famille, Ma vie et l'hiver des saisons. Huit catégories proposées selon les liens réels, la naissance et les unions : accueil nouveau-né, baptême facultatif, mariage, anniversaire de mariage, anniversaire individuel, commémoration d'un proche, étrennes, Noël. Une préparation annuelle par foyer, indépendante des relations et loisirs ; gratuite ou payante selon choix et période. Pas de grande réception dans les années de guerre et pénurie, courrier lors de mobilisation simulée. Plan remplaçable et annulation gratuite. Après charges, règlement unique ou report sans débit. Dates exactes inconnues : aucun anniversaire inventé au jour près. Le baptême ne détermine pas une religion. Historique sauvegardé, journal et chronologie enrichis ; aucune modification des anciennes sauvegardes sans nouvelle action. Illustrations vintage originales existantes réutilisées. Sources documentaires et limites dans SOURCES-FAMILLE-FETES.md.

283 tests réussis, TESTS-V099.txt. Audit combiné jusqu'à 1945 : 56 vies, 3472 occasions préparées, 3402 réalisées, 70 reportées sans débit, 3373 réalisées en même temps qu'un loisir. Prévisions réconciliées, toutes les vies validées et réimportées. TESTS-PARCOURS-V099.txt. Le deuil et la séparation sont testés spécifiquement dans les tests unitaires (le mode d'audit complet exclut volontairement les choix de décès et veuvage). UI validée en DOM simulé, pas sur Android physique.

Point de reprise : attendre validation de la PR V0.9.9, fusionner puis vérifier Pages et cache v099. Recette Android : ouvrir Famille depuis Ma vie, événements familiaux, choisir une occasion, remplacer, annuler, vérifier prévision en francs, passer l'année, retrouver le souvenir dans Journal et Bilan ; vérifier une ancienne partie et réouverture hors ligne. Suite suggérée : approfondir la transmission et les grandes étapes de vie des générations (apprentissage, départ du foyer, retraite, aide intergénérationnelle), après validation. Complexité moyenne à élevée ; Sol moyen pour UI et contenu, Sol élevé pour réconciliation historique et tests.

## Fusion V0.9.9

PR 41 fusionnée, 283/283 tests rejoués. Reprise V0.10.0 : étapes de vie et transmission.

Déploiement V0.9.9 vérifié : workflow Pages 52244826455, succès, main 08372882d14f9003061537ae1817255a95125bb5.

## V0.10.0 — Étapes de vie et transmission

Branche v0.10.0-etapes-de-vie, issue du main V0.9.9 fusionné. Complexité moyenne à haute : Sol moyen pour contenu et UI, Sol élevé pour intégration, compatibilité et validation.

Nouvelle page « Les étapes de ma vie » depuis Ma vie, Famille et Bilan. Dix repères distincts entre âge atteint, à venir, facultatif et réellement enregistré ; liens vers les menus existants, sans seconde gestion des études et enfants. Les départs, retours et hébergements des enfants adultes sont désormais consignés après résolution effective de l'année. Aucune date inventée pour les anciennes parties. Rythme du métier qualifié modifiable en cours d'année, puis persistant : 50 % du salaire et temps de métier dès 55 ans, retrait sans pension dès 60 ans et reprise facultative. Pas d'appoint ni nouvel événement professionnel en retrait. Une aide à l'installation (25/50/100 F de référence indexés sur les prix internes, depuis l'argent personnel) ou mentorat d'un descendant de 21 ans ou plus chaque année et par foyer. Pas de débit dans la caisse commune. Conservation du schéma 3, journal optionnel créé lors d'un choix ou changement de résidence. Repères historiques et conventions dans SOURCES-ETAPES-VIE.md.

Tests : 290/290 (TESTS-V0100.txt), dont 7 nouveaux tests de non-régression dédiés, DOM et service worker simulés. Audit combiné jusqu'à 1945 : 56 vies et 3472 années, 56 rythmes réduits, 56 retraits, 28 reprises, 368 changements de résidence, 811 transmissions (695 dons, 58 savoir-faire, 58 connaissances). Prévisions conformes aux résultats des années, toutes les vies validées et réimportées ; TESTS-PARCOURS-V0100.txt. Le test sur smartphone réel reste à effectuer.

Point de reprise : validation de la PR V0.10.0 puis fusion, contrôle du déploiement Pages et cache v0100. Recette Android : ouvrir une partie existante, Ma vie → Les étapes de ma vie, contrôler la différence entre les repères et le journal ; à 55 ans avec un métier qualifié, sélectionner le rythme réduit, vérifier la prévision, annuler ou confirmer en fin d'année ; à 60 ans tester le retrait et la reprise ; faire partir un enfant majeur du foyer, puis lui transférer une somme depuis l'épargne personnelle ; contrôler Bilan, export/import et réouverture hors ligne. Suite proposée à valider : V0.10.1 — approfondir la santé et l'autonomie au fil de l'âge, avec accès aux soins et entraide familiale selon la période, sans inventer des droits historiques. Ne pas démarrer avant validation.

## Fusion V0.10.0

PR 42 fusionnée dans main 9e352e33a4a918ad6a6dcf538235c7dfe458d22b. 290 tests rejoués avec succès. Reprise autorisée : V0.10.1 — autonomie, solidarité familiale et accès aux soins.

Déploiement V0.10.0 vérifié : workflow Pages 52247529266, terminé avec succès.

## V0.10.1 — Vieillissement et autonomie

Branche v0.10.1-autonomie, issue de V0.10.0 fusionnée. Complexité moyenne à haute : Sol moyen pour interface, historique et contenu ; élevé pour intégration, prévisions, sauvegardes et tests.

Nouvelle page « Autonomie et aide aux proches » depuis Hygiène et soins, Famille, Mon foyer et Les étapes de ma vie. Portraits existants et jauges de santé/énergie pour les aînés d'âge connu à partir de 55 ans ; niveaux indicatifs selon les deux jauges, sans déclin automatique, sans diagnostic. Les parents initiaux d'âge inconnu ne sont pas inclus ; les conjoints d'âge connu sans jauges peuvent recevoir une aide narrative. Une seule aide facultative par foyer/année, indépendante du soin, des fêtes, de la relation, de l'hébergement et des dons. Adulte jouable aidant ou aîné jouable bénéficiaire qui prévoit l'aide d'un adulte de la famille ; quatre options : tâches, organisation de la pièce, démarches à partir de 1893, organisation personnelle. Effort et temps pris en compte, pas de dépense monétaire. Remplacement/annulation, contrôle disponibilité à la résolution de l'année avant le foyer ; aide reportée sans effets si proche épuisé ou lien conjugal rompu. Journal et chronologie Bilan. Deux soins supplémentaires : consultation à domicile et information sur l'assistance médicale (gratuite, sans garantie de prise en charge). Repères historiques 1893 et 1905 ajoutés. Schéma 3 maintenu, journal autonomie optionnel. SOURCES-AUTONOMIE.md.

Tests : 297/297, dont 7 nouveaux tests (TESTS-V0101.txt), y compris changement de génération, prévision sans mutation, annulation, report, séparation, conjoint sans jauges, compatibilité, contrôle DOM et hors-ligne simulés. Audit combiné jusqu'à 1945 : 56 vies et 3472 années, 392 aides prévues, 385 réalisées, 7 reportées sans effet, 392 soins prévus, 381 réalisés et 374 aides/soins réalisés la même année. Les prévisions de solde, annulations et budgets correspondent aux résultats ; toutes les vies validées et réimportées. TESTS-PARCOURS-V0101.txt. Pas de test sur téléphone Android physique.

Point de reprise précis : après validation de la PR V0.10.1, fusion et contrôle Pages/cache v0101. Recette Android : ouvrir Hygiène et soins, Autonomie et aide aux proches, à 55 ans vérifier les deux jauges, prévoir l'aide d'un descendant, modifier/annuler, vérifier le temps dans Mon foyer, préparer une consultation distincte, valider l'année, retrouver le carnet dans Journal et le Bilan ; vérifier une ancienne partie et réouverture hors ligne. Suite suggérée après validation : V0.10.2, fin de vie, succession et passage à la génération suivante — rendre plus lisibles les mécanismes déjà présents, sans imposer de décès automatique ; audit des situations familiales et des patrimoines, choix du successeur. Complexité moyenne à haute, Sol moyen pour la présentation, Sol élevé pour validations. Ne pas démarrer sans validation.

## Fusion V0.10.1

PR 43 fusionnée, main 24f25c3144dc97e6c8691ae8f0b525b80bfb4418. 297 tests rejoués avec succès. Priorité utilisateur V0.10.2 : activités saisonnières et correction de l'interface, avant la succession.

Déploiement V0.10.1 vérifié : Pages 52250589582 réussi.

## V0.10.2 — Quatre saisons et interface

Branche v0.10.2-saisons-interface, issue du main V0.10.1 fusionné. Demandes utilisateur prioritaires : une activité par saison, simplifier Ma vie, actualiser les activités facultatives, unifier les interactions sociales. La succession est volontairement différée. Complexité moyenne à haute : Sol moyen pour interface et organisation, Sol élevé pour modèle saisonnier, anciennes sauvegardes, coûts et prévisions.

Moteur : quatre projets de loisirs au maximum par année (un par saison, par foyer, partagé entre générations), le calendrier et les autres sorties utilisent le même emplacement. Historique ordonné par année et saison, 248 entrées max. L'ancien champ plan est lu sans réécriture, nouvel enregistrement dans plans seulement au changement ou à la résolution de l'ancien projet. Annuler/remplacer une saison n'affecte pas les trois autres. Les coûts sont cumulés, la capacité disponible tient compte des autres saisons, la garde-robe déduit le cumul. Résolution hiver, printemps, été, automne après les dépenses prioritaires déjà existantes ; chaque activité est vérifiée et reportée sans effet ni débit si devenue indisponible. Hiver comprend janvier, février et décembre. Ajout d'une option estivale gratuite fictive. Gains existants cumulables (plafond des jauges inchangé), donc progression potentiellement plus rapide. Pas de nouvelle série de données historiques. SOURCES-SAISONS.md et SOURCES-LOISIRS.md mis à jour.

Ma vie : ordre bouton décision de l'année, caisse familiale et projets + bouton unique Gérer les ressources, saisons et nombre prévu /4, actions prévues, activités facultatives, autres infos. Tableau détaillé des ressources uniquement dans Mes ressources. Liens de modification par saison, prévision distincte de chaque annulation ; le brouillon valide reste conservé. Les menus repliables explicitement mémorisés gardent leur ouverture pour le personnage et l'année, sans écriture de sauvegarde. Statuts des interactions et projets rafraîchis après chaque action, section facultative visible même si vide. Vie sociale : quatre menus Conjoint et rencontres, Enfants, Famille et Mon quartier ; une carte de conjoint, interactions et choix sentimentaux ensemble ; historiques d'échange de l'année dans la rubrique concernée. Quotas familiaux et locaux inchangés.

303/303 tests : TESTS-V0102.txt, dont 6 nouveaux tests ciblés, DOM et service worker simulés. Les anciens tests modifiés vérifient explicitement la nouvelle règle de quatre saisons et la navigation renommée, pas de régression ignorée. Audit combiné jusqu'à 1945 : 56 vies, 3472 années, 13888 projets saisonniers, 13780 réalisés, 108 reportés individuellement (3384 années avec quatre activités réalisées), prévisions et budgets réconciliés, sauvegardes validées et réimportées. TESTS-PARCOURS-V0102.txt. Chromium système sans exécutable et Playwright sans navigateur installé ; aucun contrôle visuel sur Android réel.

Reprise : attendre validation/fusion de la PR V0.10.2, vérifier Pages et cache v0102. Recette Android : ouvrir ancienne partie et vérifier l'ordre de Ma vie ; choisir une décision sans avancer ; prévoir une activité dans chaque saison, remplacer/annuler une seule, revenir et constater les compteurs et quatre lignes de confirmation ; confirmer une année puis vérifier la remise à zéro et l'historique. Ouvrir Vie sociale sur une partie avec conjoint et enfants ; vérifier les quatre menus, une carte conjoint, une action de couple, quota familial diminué et quota quartier inchangé ; revenir à Ma vie, statut et brouillon conservés. Vérifier bouton Retour Android, ressources/solde et mode avion. Après validation, proposer audit d'ergonomie ou reprise de la succession V0.10.3, sans démarrer sans validation.

## Fusion V0.10.2

PR 44 fusionnée dans main c46c5e6d0683a1b44acc17f7647ee72bc728c9b2. 303/303 tests rejoués avec succès (TESTS-FUSION-V0102.txt). Déploiement GitHub Pages 52253686895 terminé avec succès ; cache v0102. Le contrôle sur smartphone physique reste à faire. Prochain point de reprise, après validation : V0.10.3, succession et passage à la génération suivante, ou correction des éventuels retours sur V0.10.2. Aucune nouvelle phase lancée.

## V0.10.3 — Succession et passage à la génération suivante

Branche v0.10.3-succession. Autorisation utilisateur de poursuivre et fusionner directement. Complexité moyenne à haute : Sol moyen pour présentation, élevé pour calculs de succession, cohérence des prévisions et validation des sauvegardes. Règle de succession existante conservée (article 745, version 1938 vérifiée dans SOURCES-SUCCESSIONS.md) ; aucun décès automatique ni nouvelle branche de récit. Aperçu du patrimoine actuel dans Patrimoine pour un adulte, préparations de son vivant via pages existantes. Projection exacte sur une copie à la confirmation des branches de 1933 et 1938, après projets, revenus et achats ; choix explicite de la personne jouable suivante pour 1938, sans changer l'ordre ou les parts des héritiers. Les dossiers non couverts ne déplacent ni avoir ni dette ni souvenir. Les dossiers enregistrés montrent les montants historiques, parts et objets, lien Bilan ; héritages reçus visibles dans Bilan. Le champ facultatif successorId, validé, n'est ajouté qu'aux nouvelles successions du personnage actif : anciennes parties non réécrites. Pas de nouvelle règle de droit, aucun arrondi patrimonial introduit.

Tests : 310/310 (TESTS-V0103.txt) dont 7 nouveaux tests ciblés. Audit combiné jusqu'à 1945 : 56 vies, 3472 années, 84 dossiers (5 réglés, 79 en attente en raison des limites du modèle), 56 passages à une autre personne ; projections et résolution identiques, réimports conformes, aucun écart de budget. 13888 loisirs préparés, 13758 réalisés et 130 reportés, 3373 années à quatre activités réalisées. TESTS-PARCOURS-V0103.txt. Contrôle DOM et hors-ligne simulés, pas de test Android réel.

Recette téléphone : ouvrir Patrimoine dans une partie adulte et déplier Préparer la transmission ; vérifier les chiffres et les liens vers dons et famille. Dans une partie arrivée en 1938 avec au moins deux enfants, sélectionner la branche facultative, vérifier l'aperçu et choisir le cadet ; annuler puis revenir pour constater l'absence de débit ou de décès ; confirmer, vérifier l'année 1939 et le bon personnage. Retrouver les dossiers, les biens/objets et les bilans. Tester aussi le cas du conjoint survivant ou des dettes non réglables. Exporter/recharger en mode avion. Suite possible à valider : approfondir la lisibilité des héritages complexes (motifs d'attente et modèle de parts), ou audit de l'interface et de la progression globale avant de nouveaux contenus. Ne pas démarrer sans validation.

## Fusion V0.10.3

PR 45 fusionnée dans main d9bf2256b206c3cdf77ec68d64ff458f05baaf98. Arbre testé avant fusion identique à la PR ; 310/310 tests, audit intégré réussi. GitHub Pages 52282201005 terminé avec succès ; cache v0103. TESTS-FUSION-V0103.txt. Contrôle physique Android restant. Prochain point de reprise après validation : audit global du jeu et amélioration priorisée des dossiers de succession complexes, ou retours utilisateur. Aucune nouvelle mission lancée.

## V0.11.0 — Audit ludique et carnet mobile

Branche v0.11.0-carnet-mobile, issue de V0.10.3 fusionnée. L'utilisateur a demandé un audit et des améliorations ludiques/mobiles ; aucune nouvelle fusion demandée pour cette version. Audit et décisions documentés dans AUDIT-V0110.md. Navigation à cinq entrées (Ma vie, Vie sociale, Famille, Journal, Plus), dock mobile, saison directe avec statut, scène et choix réunis, repères de progression, effets directs et projection nette, bilan réel après confirmation, maintien du brouillon et des dépliages. Trois objectifs facultatifs (quartier, saisons, fêtes) fondés sur des réalisations distinctes depuis leur sélection. Économie et mécanismes de progression inchangés à ce stade ; ancien schéma de sauvegarde conservé.

Tests : 317/317 (TESTS-V0110.txt). Audit ludique 24 trajectoires, 1488 années (identique avant/après, TESTS-LUDIQUE-V0110.txt). Audit intégré 56 vies, 3472 années, 13888 loisirs préparés, 13758 réalisés et 130 reportés, 3373 années à quatre activités réalisées, 84 dossiers successoraux, 56 changements de personnage ; aucun écart de prévision, réimports validés (TESTS-PARCOURS-V0110.txt). DOM et service worker simulés. Rendu réel non certifié : Chromium local absent et accès du navigateur distant au serveur local refusé ; recette 320/360/390/430 px préparée mais non exécutée (TESTS-MOBILE-V0110.txt).

Point de reprise précis : vérifier la PR V0.11.0 et obtenir validation avant fusion. Une fois fusionnée, vérifier déploiement Pages/cache v0110 et effectuer la recette mobile sur une sauvegarde fictive, notamment le dock/Plus, bouton Retour, quatre saisons, choix/confirmation, naissance et changement de personnage. Puis, après accord, V0.11.1 : auditer la saturation des jauges (77,5 % des gains directs proposés au plafond dans la stratégie quatre loisirs) et l'endettement structurel des foyers ; tester les stratégies alternatives et concevoir des conséquences plus différenciées sans dégrader les sauvegardes existantes. Complexité moyenne, Sol moyen pour interface ; haute, Sol élevé pour moteur/équilibrage ; Astra uniquement si une refonte majeure est validée. Ne pas lancer cette phase sans accord.

## Fusion V0.11.0
PR 46 fusionnée sur main au commit 1736a469c4c21c7b1187394eefaceebd52a469e9. Accord explicite pour développer et fusionner V0.11.1 à V0.11.4 sans pause de validation. Les quatre phases seront testées et consignées séparément.

## V0.11.1 — Équilibre des choix / revenus
Complexité haute, Sol élevé recommandé pour calculs ; moyenne Sol moyen pour interface. Mode prospectif par balanceFrom : nouvelles parties créées dans l'interface, anciennes sur activation explicite. Gains décroissants sur compétences durables (pas de dégradation des acquis), effort quotidien selon âge et déficit, avant loisirs. Revenus courants explicites pour adultes sans métier/formation, sans double revenu générique ; le revenu annuel narratif entre réellement dans le calcul des apports. Distinction flux annuel/dette. Pas de modification des indices historiques ni d'effacement de dette.
Tests 320/320 ; simulation 24 trajectoires/1488 années : ancien, équilibré, équilibré avec activité courante. Gains proposés déjà au plafond 1802/2344 (76,9 %), 1474/2322 (63,5 %), 1480/2328 (63,6 %). Années déficitaires 349/496, 345/496, 276/496 ; dette agrégée finale 675125, 418207, 411972 F pour les huit vies de chaque stratégie (montants nominaux de fin 1945). Les déficits restent possibles, surtout si le foyer dépasse les moyens ; simulations non représentatives. Prévision et résolution identiques pour chaque décision, imports valides. TESTS-V0111.txt et TESTS-EQUILIBRE-V0111.txt.
Reprise autorisée : V0.11.2, incidents contextualisés et dilemmes, avec choix et journal existants. Ne pas modifier le modèle monétaire pour les phases suivantes.

## V0.11.2 — Incidents contextualisés
Complexité moyenne, Sol moyen. Douze scènes originales (54 au total), circonstances issues des années vécues et du décor, tirage déterministe, probabilité ludique accrue si un incident contextuel est possible. Aucun fait historique nouveau, aucune nouvelle charge obligatoire, aucun événement joué deux fois ; une scène par famille et par année, les épisodes 1940–1945 restent datés. Coûts/effets et contexte visibles dans la carte de scène, journal existant préservé. 322/322 tests, dont deux nouveaux tests ciblés sur déficit, stabilité, décor et mobilisation. Les tests existants couvrent 24 trajectoires de 56 ans et le chapitre final. TESTS-V0112.txt.
Reprise autorisée : V0.11.3 — aspirations et défis fondés sur des réalisations, sans multiplier les jauges ou quotas.

## V0.11.3 — Aspirations et défis
Complexité moyenne, Sol moyen. 17 objectifs, six nouveaux dérivés uniquement de traces effectives : trois domaines quotidiens distincts, trois années de correspondance, apprentissage personnel durant trois années, services à deux habitants, deux années où les charges sont couvertes, deux années comportant une transmission/aide à un proche. Suggestions contextuelles facultatives dans Ma vie, chemin direct vers le prochain domaine de découverte, anciens objectifs et Bilan conservés. Une sélection par scope/année, pas de bonus chiffré. 328/328 tests, dont six nouveaux tests sur les réalisations et l'absence de progression fictive ; TESTS-V0113.txt.
Reprise autorisée : V0.11.4 — récits suivis des connaissances, choix qui modifient la suite, persistance et journal. Tests complets puis fusion de l'ensemble autorisée.

## V0.11.4 — Histoires suivies des personnages secondaires
Complexité haute, Sol élevé pour intégrité des branches et sauvegardes, Sol moyen pour dialogues et UI. Trois fils originaux de trois chapitres chacun : carnet d'enfance, visages du quartier (habitant déjà visité), habitude de voisinage. Une décision par chapitre, contrôle acteur/contact/année, deux ans minimum entre chapitres, deux réponses infléchissant les scènes suivantes. Un chapitre par famille/année, facultatif, ne consomme aucun quota de relation ni argent et n'attribue pas de points. La connaissance doit avoir déjà été rencontrée ; l'histoire peut s'interrompre si un habitant n'est plus disponible. Les membres de la lignée gardent leur historique distinct. Vie sociale, raccourci de Ma vie, Journal, bilan annuel et chronologie de lignée. Champ facultatif chronicles validé ; aucune migration destructive.
Tests 333/333 dont cinq nouveaux (branches, délais, contacts réels du jeu, départ d'un commerçant, navigation mobile et sauvegarde). TESTS-V0114.txt. Audit combiné avec --ludique : 56 trajectoires et 3472 années jusqu'en 1945, 1536 incidents dont 555 contextuels, 672 chapitres de chroniques et 224 histoires achevées, 279 objectifs choisis et 87 accomplis ; 13751/13888 loisirs réalisés, 137 reportés, 84 dossiers successoraux, 56 changements de joueur. Aucune différence de solde, budget ou variation d'indices entre prévision et décision réellement jouée ; toutes les familles validées puis exportées/réimportées. TESTS-PARCOURS-V0114.txt. Dans cette simulation les acteurs suivants ne remplissaient pas les conditions de retrait aux années imposées ; les scénarios de retraite restent couverts par tests ciblés. Affichage DOM et PWA simulés, aucun téléphone physique vérifié.
Point de reprise : fusion groupée V0.11.1–V0.11.4 autorisée ; vérifier workflow Pages/cache v0114, puis sur Android une partie ancienne (activation du rythme facultative), une nouvelle partie, budget et emploi courant, incident contextuel, objectifs et historique des rencontres au bout de 2/4 ans. Export/import et reprise hors ligne. La dette demeure possible : comparer avec plusieurs stratégies raisonnables avant toute nouvelle refonte économique. Prochaine mission non lancée : recueillir les retours du joueur sur l'intérêt des choix, l'accès aux histoires et l'ergonomie mobile ; corriger les difficultés constatées avant d'ajouter de nouveaux contenus historiques.

## Fusion V0.11.4
PR 47 fusionnée sur main cff7748353c024df56929dfb54bc11da24ca87f2, arbres de chacun des quatre commits distants identiques aux arbres locaux testés. Workflow GitHub Pages 52301375461 terminé avec succès (28 décembre 2026), cache v0114. La PR 46 précédente avait également été publiée (workflow 52298354085). Versions 0.11.1–0.11.4 terminées. Prochaine reprise : tester sur smartphone et recueillir les retours, en particulier le rythme équilibré des parties existantes (activation volontaire), les déficits et les chapitres de rencontre. Pas de nouvelle mission lancée.

## V0.12.0 — Aléas de vie, icône et visages d'époque

Mission validée : nouvelle icône du jeu ; accidents, maladies, risques liés aux années vécues et aux taux de mortalité ; contextualisation des portraits. Complexité élevée, Sol élevé pour moteur et invariants, moyenne Sol moyen pour interface et documentation, génération d'image dédiée pour les visuels. Aucun paiement.

- Source primaire INED Vallin–Meslé 2001, annexe I, toutes causes. 62 années pour les deux sexes, groupes d'âge utiles à la lignée ; quotients à annualiser sauf âge zéro. Données du XIXe siècle reconstituées. Sources et limites dans SOURCES-ALEAS.md.
- Mode sans décès aléatoires par défaut des nouvelles parties ; anciennes parties inchangées tant que l'utilisateur n'active pas. Mode avec décès possibles, modifiable : lignée protégée lorsqu'aucun autre proche n'est jouable. Un seul aléa/an, jamais assorti d'un débit imprévu, tirage stable indépendant de la projection. Maladies, accidents et leurs incidences non mortelles sont des règles ludiques, pas des taux historiques. Les décès nouveaux utilisent les références de mortalité toutes causes ; succession en attente (droit non modélisé), continuation avec premier successeur jouable. Pas de nouvelle cause de mort inventée. L'interface affiche le repère historique et la règle du jeu distinctement. Aucun parent d'âge inconnu n'est tiré.
- Écran Ma vie : volet repliable, choix du mode, visualisation par personne, liens vers sources. Confirmation hors aléas, bilan et Journal après résolution. Icône originale carte postale (horloge, village, Paris), PNG 192 et 512, SVG embarqué, en-tête, cache v0120.
- 16 nouveaux portraits d'entourage, 40 au total. Palette davantage diversifiée, sélection stable selon cadre et époque, pas d'inférence de nationalité à partir de la peau, pas de taux ethnique prétendu. Rencontres sentimentales déjà enregistrées inchangées ; changement visuel possible une seule fois chez certains habitants/connaissances. Pas encore de variantes vestimentaires par décennie.

Tests : 340/340 (dont 7 nouveaux) ; audit 64 lignées de 62 années, 3968 tours, avec formation, budget, loisirs, relations, fêtes et correspondance. 124 décès aléatoires, dont 101 membres de rôle Enfant (pas nécessairement mineurs), 7 passages à un autre personnage, 37 tirages graves protégés ; 167 accidents de travail, 39 épisodes de grippe de 1918, 39 diphtéries, 108 tuberculoses. 384 choix de correspondance et 1344 loisirs planifiés ; tous les états et réimports valides ; soldes prévus = réels ; projection des indices exacte hors événements aléatoires. Résultats TESTS-V0120.txt et TESTS-PARCOURS-V0120.txt. Les effectifs de cette simulation illustrent le moteur, non des taux démographiques représentatifs.

Point de reprise précis : ouvrir la PR V0.12.0 sans fusion préalable, présenter le bilan pour validation. Après accord, fusionner sur main et vérifier le workflow GitHub Pages et le nouveau cache. Sur Android, ouvrir une ancienne vie, vérifier volet « Santé, accidents et risques de l’époque », activer un mode puis jouer une année, consulter Journal ; tester sauvegarde export/import, portrait d'une connaissance et choix amoureux, puis la nouvelle icône installée. Les plateformes d'installation peuvent conserver l'ancienne icône : exporter la sauvegarde avant toute désinstallation. Aucun test sur téléphone physique effectué. Ne pas lancer une nouvelle refonte ou changer les probabilités sans validation. Prochaine piste éventuelle : conséquences de convalescence sur les saisons et les revenus, causes historiques chiffrées si sources fiables, vêtements/coiffures par décennie et contexte.

PR 48 effectivement ouverte : https://github.com/webfourmi/vivre-l-histoire/pull/48 ; commit distant b78779b884470efd85d3c23ef5e2174876c4044b ; arbre 70b0fa11ec970019e3b8d4c741ee065ed7f0f330 identique au commit local testé 1af5c8f. La PR est ouverte et fusionnable (contrôle GitHub), main reste cff7748353c024df56929dfb54bc11da24ca87f2. Reprise exacte : attendre l'accord de fusion, relire l'état de la PR, fusionner PR 48, vérifier Pages, puis recette Android sans effacer les sauvegardes.

## Fusion V0.12.0 — publication
Accord de fusion reçu ; PR 48 fusionnée sur main au commit 9a9fd927f6b660d434042444afa21b1c7a90d2f5, workflow GitHub Pages 52338584582 terminé avec succès. Tests relancés : 340/340, TESTS-FUSION-V0120.txt. Aucun changement de format ni effacement des sauvegardes. Prochaine reprise exacte : recette Android de l'icône (cache système possible), du volet Santé et risques avec les deux modes, du bilan/Journal et export/import ; ensuite uniquement sur validation, amélioration des conséquences de convalescence (temps/revenus), puis illustrations vestimentaires décennie par décennie. Aucune nouvelle mission lancée.

# V0.12.1 — Convalescence, travail et loisirs
28/12/2026 — base main 9a9fd927f6b660d434042444afa21b1c7a90d2f5.
- Phase moteur (complexité haute, Sol raisonnement élevé) : convalescence dérivée des aléas non mortels précédents, une à deux saisons ; tuberculose : deuxième année modérée possible. Trois stratégies adultes, deux mineurs ; coefficient appliqué une fois aux revenus professionnels, du récit, appoints, travail du conjoint et enfants. Temps de soins et d'aide, activités physiques incompatibles reportées sans débit, alternatives gratuites. Historique contrôlé, activation prospective, pas de réécriture de la caisse passée, qualifications et salaires passés préservés.
- Phase interface (complexité moyenne, Sol moyen) : volet Ma vie / Hygiène et soins / Mon foyer, saisons et carrière adaptés, plans bloqués explicitement signalés, prévision et bilan cohérents. Cache PWA v0121. Sources historiques et limites dans SOURCES-ALEAS.md (assurances sociales 1928-1930 ; pas de calcul du droit individuel). Tous les coefficients/durées sont ludiques, pas des taux médicaux attestés.
- Tests : 345/345 (dont 5 ciblés), TESTS-V0121.txt ; 64 lignées, 3968 années, 1550 choix de convalescence (650 repos, 620 reprise progressive, 280 maintien), vérification des soldes, prévisions hors nouvel aléa, import et validité, TESTS-PARCOURS-V0121.txt. Recette mobile préparée mais bloquée par absence de binaire Chromium utilisable (TESTS-MOBILE-V0121.txt). Aucun test sur téléphone physique.
- Point de reprise exact : fusion autorisée par l'utilisateur si contrôles moteur réussis ; vérifier PR/main et déploiement Pages. Après publication, exécuter `CHROMIUM_PATH=<chromium installé> node scripts/recette-mobile-v0121.cjs` (320–430 px), puis sur Android ouvrir une partie avec aléas, vérifier la convalescence au tour suivant, sélectionner un rythme, comparer les revenus de carrière et budget, vérifier une activité calme, confirmer et relire le journal ; export/import sans effacer les parties. Ne pas lancer d'autre version sans accord.

## Fusion V0.12.1 – publication
PR 49 autorisée et fusionnée sur main : d47c62937b60e9994975fc030f68216bfaabe5c4. Commit distant 1d5cd5a0d5e7007c60ae2c658954db8626d3b3bb, arbre e7db1aa8d34e9a433852c7d0c207e8f68687adf1 identique au commit local testé 1e75d08. Workflow GitHub Pages 52341473913 : completed/success. URL https://webfourmi.github.io/vivre-l-histoire/ . Les 345 tests et 3968 tours d'audit sont enregistrés. Recette mobile à reprendre faute de navigateur local utilisable, sans effacer les sauvegardes. Prochaine piste, uniquement après validation : améliorer les soins et leur accès historique, ou renouveler les tenues et coiffures des personnages selon décennie et cadre.

# V0.12.2 — Objets du quotidien et médecine
28/12/2026 — base main d47c62937b60e9994975fc030f68216bfaabe5c4, arbre e7db1aa8d34e9a433852c7d0c207e8f68687adf1.
- Phase catalogue (complexité moyenne, Sol moyen + création visuelle) : 16 nouveaux articles, 32 au total. Planche originale WebP 1024 × 1024, 241 840 octets ; édition du stock selon l'année, lieu, raccordement électrique antérieur et pénuries ; prix indexés dans le même système, anciens identifiants et coûts conservés. Catégorie et filtres par nouveautés des cinq dernières années ou articles acquis. Accordéon, phonographe et gramophone débloquent des veillées ; machine à laver débloque la lessive mécanique.
- Phase soins (complexité moyenne/haute, Sol élevé) : repères d'accès aux soins et coût simulé selon lieu et période, officine, hôpital, infirmière-visiteuse, information BCG/diphtérie et assurances sociales, soin choisi pour le conjoint (historique sans jauges inventées). Pas de prescription, remboursement implicite ni nouvelle modification des taux de mortalité. Sources consultées et dates de disponibilité explicitement simulées dans SOURCES-COMMERCES.md et SOURCES-HYGIENE.md.
- Tests : 350/350 (5 tests moteur nouveaux, recette DOM existante renforcée, cache PWA v0122 contrôlé), TESTS-V0122.txt. Audit de 64 lignées, 3968 années, 905 acquisitions planifiées et réalisées dont chaque nouvel article, 896 soins préparés avec changements de bénéficiaires et 874 réglés, prévision de caisse identique, états puis imports validés. TESTS-PARCOURS-V0122.txt. La planche est correcte (16 cases correspondant aux 16 identifiants). Le navigateur Chromium local reste absent ; pas de contrôle visuel mobile réel, seulement les tests DOM et PWA.
- Point de reprise précis : ouvrir PR V0.12.2 pour validation ; ne fusionner qu'après accord de l'utilisateur. Après fusion, vérifier Pages, puis sur Android ouvrir Les commerces à différents âges (1884, 1900, 1924, 1935, 1941), essayer filtres et achat/transmission, vérifier verrou électrique avant et après raccordement et les loisirs débloqués ; Hygiène et soins : sélectionner conjoint, soins et prévention, valider année et relire le carnet. Conserver et réimporter les sauvegardes. Prochaine piste éventuelle : objets spécifiques au métier, moyens de transport personnels plus coûteux et équipement du logement selon décennie, à valider avant mission.

PR 50 ouverte : https://github.com/webfourmi/vivre-l-histoire/pull/50 ; commit distant e38597299a5ce8ba3c4dd160e5858a627e016ce6 et arbre 6cf35faa9b961d1a18cea7a16edc76ed5ebfc315 identique au commit local testé a02eebc. La version publique reste V0.12.1. Étape suivante : sur accord de fusion, relire la PR 50, vérifier head/main, fusionner puis vérifier workflow Pages et cache. 

# V0.12.3 — Vivre l’actualité de chaque année
28/12/2026 — base PR 50 V0.12.2, commit distant e38597299a5ce8ba3c4dd160e5858a627e016ce6 et arbre 6cf35faa9b961d1a18cea7a16edc76ed5ebfc315.
- Phase contenu (complexité moyenne, Sol moyen) : 62 événements de 1884 à 1945, 124 variantes locales Paris/village, deux réponses spécifiques et observation neutre par année. Sources factuelles visibles dans le jeu et dans SOURCES-ACTUALITE.md ; scènes et conséquences fictives.
- Phase moteur et interface (complexité haute, Sol élevé pour contrôle du moteur et sauvegardes) : réponse préparée, remplacée ou annulée, une seule résolution à la clôture annuelle, effet personnel borné, aucun coût fixe ni quota consommé, journal et bilan annuel, accès direct depuis Mon année ; activation prospective, cache PWA v0123.
- Tests : 354/354 (TESTS-V0123.txt), dont parcours 62 ans dans les deux régions, anciennes sauvegardes non rétroactives, planification/annulation, import, validation des données, interactions DOM et service worker hors ligne. Audit : 64 lignées, 3968 années, 2116 réponses actives, 1852 observations, 566 remplacements préparés, 119 changements de personnage après planification ; contrôle de la cohérence du budget, journal, aléas, sauvegardes et projection (TESTS-PARCOURS-V0123.txt). Aucun essai visuel sur Android physique.
- Point de reprise exact : proposer une PR V0.12.3 vers main incluant V0.12.2, sans fusion avant validation. Sur accord, vérifier état PR 50 et branche main, fusionner PR 50 puis PR V0.12.3 (ou fusion unique de la PR cumulative en accord avec l'utilisatrice), vérifier déploiement Pages et version affichée. Sur Android reprendre une partie, ouvrir « Vivre l’actualité de [année] », sélectionner, remplacer puis observer, contrôler Actions prévues, confirmer l’année et retrouver l’entrée Actualité dans le bilan et journal ; exporter/importer une sauvegarde et essayer hors ligne. Ne pas commencer d’autre mission sans assentiment.

PR 51 ouverte et vérifiée : https://github.com/webfourmi/vivre-l-histoire/pull/51 . Head 533f914644254e9b7668763a4b48bc424aea2751, arbre f83cb04d25fe005c1ab04b6986d3e4564696f796 identique au commit local d89e4bff60f00811f4e794f34200b73f3a8d3f3f ; base main d47c62937b60e9994975fc030f68216bfaabe5c4, fusion possible, non effectuée. PR 50 toujours ouverte. Attendre la validation de fusion ; la version publique est toujours V0.12.1. Les données privées de jeu ne font partie d'aucun commit.

## Fusion V0.12.3 — publication
28/12/2026 — accord de fusion reçu ; PR 51 fusionnée cumulativement (PR 50 automatiquement marquée fusionnée), commit main 3ab0276394358099feb3ef7678801fc0b2d4c374. Version V0.12.3 confirmée dans docs/index.html sur main (blob e6bed996cff9466257881bf83a374ad519779510 identique au local). GitHub Pages : workflow 52352838527 completed/success. Nouvel essai de l'intégralité des tests : 354/354 (TESTS-FUSION-V0123.txt). Aucun changement de code pendant la phase fusion. Point de reprise : recette Android physique, ouvrir https://webfourmi.github.io/vivre-l-histoire/, vérifier V0.12.3, actualité annuelle, acquisitions et soins ; vérifier export/import et hors ligne. Ne pas effacer de sauvegarde. Attendre la validation de la prochaine évolution.

## 29/12/2026 — Analyse du moteur V0.12.3

Audit validé par la demande de l'utilisatrice, sans changement de production. Complexité élevée, Sol élevé. Rapport AUDIT-MOTEUR-V0123.md. 354/354 tests existants ; 64 lignées (3 968 années) terminées, aucune divergence de caisse projetée/réelle ni échec d'import final. Sondes et résultats conservés dans scripts/audit-*v0123.mjs et TESTS-{MOTEUR,PARCOURS-MOTEUR,CAS-MOTEUR}-V0123.*. Priorités : risque futur d'invalidation de sauvegardes dès une correction éditoriale, stabilité des identités à l'import, fatigue chronique, temps disponible, budget familial et simulation des parents. Aucun fichier docs/ modifié ; aucune fusion/publication demandée. Reprise exacte après accord : V0.12.4, figer fixtures anonymes V0.12.3 et tables de règles, réviser validateActuality puis auditer les autres validations dépendantes du catalogue (marché, rémunérations, aléas), découpler les identifiants d'import de la graine des identités ; vérifier compatibilité de tous les anciens formats avec les scripts et tests de régression. Ensuite V0.13.0 santé/énergie/temps seulement sur validation. Ne lancer aucune correction sans accord.

## V0.12.4 — stabilité des sauvegardes (29/12/2026)
Complexité haute, Sol élevé. Fixture synthétique V0.12.3 (actualités, achat, paie), référentiel figé actualités/achats/aléas, instantané des nouvelles réponses éditées au besoin, graine stable des identités et validation avant écriture locale. Tests 356/356 (TESTS-V0124.txt). Les anciens calculs de paie restent vérifiés suivant leur barème ; versionner explicitement les futures modifications de tarif ou de catalogue. Reprise exacte V0.13.0 : récupération, capacité de travail enregistrée, temps des loisirs, tests de compatibilité et simulations.

## V0.13.0 — santé, énergie et temps (29/12/2026)
Complexité haute, Sol élevé. Récupération annuelle automatique, repos volontaire amélioré, capacité de travail réduite si jauges faibles (pourcentages de simulation), trace dans la paie compatible avec l'ancien barème, loisirs/actualité dans le temps. 357/357 tests ; 64 lignées et 3 968 tours, énergie <20 : 191 relevés (4,8 %) contre 2 467 (62,2 %) à l'audit, aucune santé à zéro dans ces parcours, zéro erreur de validation/import/caisse. Pas de garantie pour toute partie humaine. Reprise V0.13.1 : distinction budget historique et mode libre, entraide bounded, cohérence du foyer.

## V0.13.1 — budget familial (29/12/2026)
Complexité haute, Sol élevé. Mode historique et mode libre distingués dès la naissance ; mode historique non suspendable à l'âge adulte, anciennes suspensions conservées en mode libre, bascule prospective vers l'historique sans remise à zéro de caisse. Enfance du fondateur : charges prises en charge par parents hors caisse jouable (pas encore un moteur des parents). Entraide en nature, plafonnée à 20 % des dépenses et au déficit, 3 ans entre aides. 359/359 tests; syntaxe UI vérifiée. Reprise V0.13.2 : unifier âge scolaire, spécialités professionnelles avec effets mesurables, sans recalcul rétroactif.

## V0.13.2 — parcours et spécialités (29/12/2026)
Complexité moyenne à haute, Sol moyen/élevé. Seuil scolaire commun au récit et métier (13 ans, puis 14 à partir de 1936 selon référentiel existant), progression des enfants cohérente ; après trois années rémunérées, choix unique par parcours entre organisation (-6 points de temps) ou responsabilités (+10 % de rémunération, +6 points de temps). Nouvelle spécialité sans recalcul des rémunérations antérieures. 361/361 tests. Reprise V0.13.3 : faire interagir quelques actualités et objets du quotidien avec le temps, les charges et les loisirs ; tester bilan, imports et simulation.

## V0.13.3 — quotidien interdépendant (29/12/2026)
Complexité moyenne à haute, Sol élevé pour intégration. Temps domestique explicite, quatre équipements avec effets récurrents à partir de l'année suivante (propriétaire vivant, électricité pour appareils concernés), entretien modélisé et économies de garde-manger pour réfrigérateur. Actualité reliée à la crue parisienne de 1910 (temps de déplacement), aux comptes de 1931 (réduction d'imprévu éventuel) et aux congés réellement effectués en 1936 (récupération). Utilise les sources historiques déjà documentées : paramètres de mécanique fictifs, sans nouveau chiffrage historique. Tests 364/364 ; correction de l'ancienne assertion de paie en convalescence pour tenir compte de la capacité (un test a révélé cette attente obsolète, suite relancée). 64/64 lignées de 62 tours avec les nouvelles règles et spécialités ; 0 échec, 0 écart de projection, 0 import final échoué, 343/3968 relevés d'énergie <20 (8,6 %) contre 2467 (62,2 %) à l'audit initial ; santé à zéro : 0 contre 68. Le profil sans activité volontaire reste largement déficitaire. Les profils actifs ont adopté les spécialités, l'aide et parfois des choix différents : comparaison exploratoire non statistique. Taille max 183 617 caractères. Recette mobile non exécutée (binaire Chromium absent) ; script inclus et tests PWA simulés réussis.
Reprise exacte : vérifier code et arbre GitHub, fusion demandée par l'utilisatrice, contrôler workflow Pages, conserver les parties installées. Ensuite sur accord seulement : recette réelle Android et V0.14.0, conception des parents et des foyers indépendants, puis migrations versionnées et simulations. Pas de promesse de compatibilité illimitée si d'autres tarifs/règles anciennes sont modifiés sans versionnement.

## Publication V0.13.3 — 29/12/2026
Fusion des cinq versions demandée et terminée dans PR 52 ; main f347d4119cea3dcfd3f751c3f28e8e12f6277adc. Arbres distants identiques aux cinq commits locaux, index V0.13.3 et cache v0133 conformes sur main. Workflow Pages 52480295049 build/deploy/report-build-status completed/success. TESTS-FUSION-V0133.txt consigne les preuves. URL https://webfourmi.github.io/vivre-l-histoire/. Reprise : ouvrir et actualiser la PWA Android sans effacer les données, tester une partie existante, la spécialité, le budget et les activités de l'année ; exporter une sauvegarde JSON avant essai. Après accord, V0.14.0 : concevoir des parents actifs et foyers indépendants, préparer migration prospective et tests de transmission. Aucune nouvelle évolution lancée.

## V0.14.0 — Parents et foyers indépendants, 29/12/2026

Base publiée f347d4119cea3dcfd3f751c3f28e8e12f6277adc. Complexité haute pour les comptes, la succession et la migration, recommandation Astra élevé. Complexité moyenne pour l’interface et la recette, recommandation Sol moyen. Nouvelles vies activées par défaut. Pour les anciennes, activation prospective dans Mon foyer après conversion des réserves et clôture des projets. Les âges et les métiers des parents sont fictifs. L’état civil antérieur est conservé. Les parents accompagnent le personnage jusqu’en 1901 et ne sont pas jouables. Le lieu de départ, le calendrier et la limite d’un exemplaire par article restent communs.

Vérifications effectuées sur données synthétiques, sans sauvegarde personnelle. TESTS-V0140.txt contient 373 tests réussis, dont activation dans l’interface simulée, départ, retour avec déficit, succession, dons, appareil sans électricité et relecture après changement de caisse. TESTS-PARCOURS-V0140.json contient 64 vies de 62 années, 28 départs programmés et 58 aides, aucun échec d’import final et aucun écart de prévision de caisse. Taille maximale de partie 202 841 caractères. Les parties sans activité volontaire restent fragiles financièrement (595 années adultes à découvert sur 703 pour ce profil). Contrôles de syntaxe UI et service worker réussis. Pas de test sur téléphone physique.

Reprise exacte de la publication demandée : comparer les arbres Git local et distant, fusionner v0.14.0-foyers dans main et contrôler GitHub Pages et le cache v0140. Après déploiement, recette sur Android dès que disponible, sans vider les données. Exporter une copie JSON, vérifier Mon foyer, activer sur une copie de partie, tester un départ puis changer de foyer et rouvrir hors connexion. Aucun lot suivant engagé.

## Publication V0.14.0 — 29/12/2026

PR 53 fusionnée sur main 6d525bd02889bfe27a54e62aa80d143cfb8f52b0. Déploiement Pages 52482671170 réussi. Chrome distant affiche V0.14.0 et « Mode hors ligne prêt ». Contrôles dans TESTS-FUSION-V0140.txt. Reprise exacte sur appareil Android disponible, complexité faible, Sol faible. Vérifier la mise à jour sans vider le stockage, exporter la partie, activer les foyers sur une copie et rouvrir en mode avion. Aucune autre version engagée.

## V0.14.1 — Cycle de vie des proches et validation de l’année, 29/12/2026

Base publiée 6d525bd02889bfe27a54e62aa80d143cfb8f52b0. Complexité haute pour la mortalité, les liens, les comptes et les sauvegardes, recommandation Astra élevé. Complexité moyenne pour les écrans et la recette, recommandation Sol moyen. Choix obligatoire du mode à la création, application volontaire sur les anciennes vies. Le bouton de passage annuel se trouve sous la décision choisie, avant le détail des prévisions. Le raccourci « Aller aux réponses » suit le titre de la décision.
TESTS-V0141.txt, 380/380 tests réussis, contrôle de syntaxe et git diff --check réussis. TESTS-PARCOURS-V0141.json, 64/64 vies et 3 968 tours simulés, 62 décès des parents initiaux, 67 décès de contacts, 150 hommages et une situation d’enfant confié. Aucun échec d’import final ou écart de caisse. Ces résultats illustrent les parcours de recette. Les règles et limites sont dans SOURCES-ALEAS.md. Aucune sauvegarde de joueur utilisée.
Reprise exacte de la publication demandée, comparer l’arbre Git distant à l’arbre testé, fusionner v0.14.1-proches puis vérifier Pages, le cache et le choix du mode. Vérifier la validation de la première année sur le site. Le test physique Android reste à faire.

## Publication V0.14.1 — 29/12/2026

PR 54 fusionnée dans main 3099d04d55e38342b903f918048cb78482c45782. GitHub Pages 52487249534 réussi. Voir TESTS-FUSION-V0141.txt. Test Chrome distant de mise à jour depuis la V0.14.0, démarrage avec choix explicite, bouton visible et passage de 1884 à 1885 réussis. Reprise éventuelle sur appareil Android physique, Sol faible. Ouvrir Installation et sauvegardes, vérifier V0.14.1, tester le passage annuel sur une copie de partie et la reprise en mode avion sans vider les données. Aucun lot supplémentaire engagé.

## 29 décembre 2026 · V0.15.0 · complexité haute, Astra élevé conseillé

Ouverture illustrée, réponse contextuelle pour les foyers actifs, quatre repères et accès fixe sur téléphone. Préservation des indices historiques et de l’orientation. 383 tests réussis, dont le double appui, la crue de 1910 et la reprise. Résultats dans TESTS-V0150.txt.
Reprendre dans le moteur des décisions, les relations et les fiches pour la V0.15.1. Tester la stabilité des personnalités, l’import et les parcours complets avant la fusion commune.

## 29 décembre 2026 · V0.15.1 · complexité haute, Astra élevé conseillé

Personnalités, goûts, aspirations et craintes. Effets de caractère prévus dans les décisions, compatibilité des rencontres, réactions du conjoint et souhaits des enfants. Sans réécriture des échanges existants. Cache du jeu V0151.
Résultats de recette dans TESTS-V0151.txt (388/388), TESTS-PARCOURS-V0151.json (64 vies, 3 968 tours, 359 réponses contextuelles, aucun échec d’import ni écart de caisse) et TESTS-REPRISE-V0151.txt (8 sauvegardes fictives issues du moteur V0.14.1).
Prochain point de reprise · fusion commune sur main, contrôle GitHub Pages et vérification de la version servie. Complexité moyenne, Sol moyen conseillé. Aucune V0.15.2 engagée.

## 29 décembre 2026 · Publication V0.15.1 confirmée

PR 55 fusionnée sur main (177785bdbde8d7f155448fa49a7b8e289e8ae07e). GitHub Pages et passage en 1885 vérifiés dans Chrome. Preuves locales dans TESTS-FUSION-V0151.txt. Pour reprendre, partir de cette révision publiée. Le prochain contrôle pertinent sur appareil Android physique concerne le bouton fixe au-dessus de la navigation et la reprise de la PWA installée. Aucune autre version lancée.

## 29 décembre 2026 · V0.15.2 · Envies et préoccupations

Base publiée 177785bdbde8d7f155448fa49a7b8e289e8ae07e. Complexité moyenne, Sol moyen conseillé pour les règles et l'interface, Sol faible pour le contrôle de publication.
Envie annuelle selon les goûts, préoccupations contextuelles et projet d'achat ou de logement à poursuivre, dès six ans dans les vies avec gestion des foyers. Les coûts sont issus des catalogues existants. Récompenses limitées au bien-être, accordées lors du règlement effectif, aucun débit nouveau et aucune pénalité pour une envie ignorée.
Tests : TESTS-V0152.txt (395/395), TESTS-REPRISE-V0152.txt (8 sauvegardes V0.15.1), TESTS-PARCOURS-V0152.json (64/64 vies et 3 968 tours, 1 068 envies réalisées, pas d'écart de caisse ni d'échec d'import). Les profils de simulation ne suivent pas les suggestions d'achat, les achats et annulations sont testés séparément.
Prochain point de reprise : vérifier l'arbre Git distant, fusionner la PR V0.15.2 et contrôler Pages. Vérifier l'onglet Ma vie à partir de six ans, le cache et le bouton fixe sur Android physique. Aucune V0.15.3 engagée.

## 29 décembre 2026 · Publication V0.15.2

PR 56 fusionnée sur main d3233489772bb71af2140bdbfe4c1349b9db61aa. Déploiement Pages 52497702348 réussi ; voir TESTS-FUSION-V0152.txt. Reprise exacte depuis cette révision. Contrôle physique Android et affichage réel du panneau à partir de six ans à effectuer. Aucune autre version lancée.

## V0.15.3 — Équilibre du foyer
Complexité haute, Astra élevé conseillé pour les règles et la reprise de parties. Interface de gestion de complexité moyenne, Sol moyen conseillé.
398/398 tests réussis dans TESTS-V0153.txt. 64 parcours simulés, sans écart de projection ni échec d’import dans TESTS-PARCOURS-V0153.json. Les années adultes à découvert passent de 597 à 337 sur 703 en récit minimal et de 75 à 57 sur 678 en famille active. Le déficit reste possible.
Reprise précise en V0.15.4 dans carrieres.mjs et la vue métier de ui.mjs. Relier négociation et retour à l’emploi à la paie, vérifier l’historique puis fusionner ensemble.

## V0.15.4 — Vie professionnelle
Moteur et relecture des paies de complexité haute, Astra élevé conseillé. Vue métier et tests d’interface de complexité moyenne, Sol moyen conseillé. Publication de complexité faible, Sol faible conseillé.
La négociation et le retour à l’emploi sont livrés avec cette vue pour partager le calcul de paie. Les règles et conditions figurent dans README.md. La chronologie du métier conserve aussi les changements marquants.
403/403 tests passent dans TESTS-V0154.txt, dont les actions de gestion dans l’interface et le cache hors ligne simulé. Huit reprises depuis V0.15.2 vérifiées dans TESTS-REPRISE-V0154.txt. Le script scripts/audit-metier-v0154.mjs a terminé 64 vies et 3 968 tours dont 1 840 décisions professionnelles, sans échec d’import ni différence de caisse entre prévision et résolution. Voir TESTS-PARCOURS-V0154.json. Tests synthétiques, sans téléphone physique.
Reprise précise après ce commit — comparer l’arbre de la branche à GitHub, fusionner les deux versions vers main, contrôler les fichiers publiés et la tâche de déploiement Pages. Ensuite vérifier sur téléphone la vue Études et métier après formation, Gérer les ressources et le retour à Ma vie.

## Publication V0.15.4
Fusion nº 57 sur main au commit 0f0d532705f5ac3fcf39b358e29af23ff8ed0fe9. Contrôles de huit fichiers et déploiement GitHub Pages 52556424661 réussis, consignés dans TESTS-FUSION-V0154.txt. Prochaine vérification sur téléphone physique avec une partie existante, contrôler le numéro de version, ouvrir Études et métier après qualification, vérifier le revenu après une mission et le solde de la caisse après validation. Aucun changement de version engagé.

## V0.15.5 — Maison évolutive
Complexité moyenne à haute. Sol moyen conseillé pour l’interface et les tests, Astra élevé pour l’audit des règles de budget, des foyers et de la migration, Sol faible pour la publication.
Vue des pièces et inventaire par foyer, sept nouveaux projets, extensions après achat, une décision de logement par an. Effets de budget à l’année suivante. Les cartes postales existantes sont conservées ; les seuils et coûts nouveaux sont ludiques, pas des relevés historiques. 406 tests réussis, huit reprises de sauvegardes V0.15.4, 64 vies/3 968 tours simulés dont 655 plans, 654 réalisations et 96 extensions. Aucun écart de projection ni échec d’import. Résultats dans TESTS-V0155.txt, TESTS-REPRISE-V0155.txt et TESTS-PARCOURS-V0155.json. Recette mobile prête mais bloquée par le binaire Chromium absent (TESTS-MOBILE-V0155.txt).
Prochain point de reprise : contrôler les fichiers et l’arbre après fusion, puis le déploiement Pages. Après publication, relancer la recette mobile sur un navigateur équipé et vérifier une sauvegarde physique Android.

## Publication V0.15.5
Fusion nº 58 sur main au commit 71bf2c01be93d5d58e2133c672eaf4426dcfb97d, sept fichiers contrôlés, déploiement GitHub Pages 52570547590 réussi, résultats dans TESTS-FUSION-V0155.txt.
Prochain point : tester la V0.15.5 sur téléphone avec une sauvegarde existante, ouvrir Mon logement et confirmer un projet d’extension, puis relancer hors ligne. Aucune autre version engagée.

## V0.15.6 — Des relations vivantes
Complexité haute pour la cohérence des liens et des sauvegardes, Astra élevé conseillé. Sol moyen pour les panneaux sur mobile.
411 tests sur 411 réussis, dont les réponses depuis Ma vie, la lecture dans Vie sociale, les affinités, les quotas, la fratrie, les fiançailles et les imports. Voir TESTS-V0156.txt.
Reprise en V0.15.7 dans le règlement annuel de engine.mjs et le journal de ui.mjs. Relier des choix de 1897 et les réponses dans inbox aux conséquences ultérieures, puis vérifier les deux versions ensemble avant fusion.

## V0.15.7 — Conséquences durables
Complexité haute pour la transmission, la relecture des événements et la compatibilité des sauvegardes. Astra élevé conseillé pour ces règles, Sol moyen pour les panneaux, Sol faible pour la publication.
Les effets croisant 1897, 1914 et 1930, les conseils aux enfants, les souvenirs et les retours d’aide sont calculés dans traces.mjs. Les entrées du journal contiennent les variations effectivement appliquées. Les anciens journaux sont conservés sans rattrapage.
415 tests réussis dans TESTS-V0157.txt. Les 40 reprises depuis 9724632 et 2ad234d conservent les parties et permettent le tour suivant (TESTS-REPRISE-V0157.txt). Simulation de 64 vies et 3 968 tours dans TESTS-PARCOURS-V0157.json, avec 1 684 réponses et 355 conséquences différées. Aucun écart de caisse ni échec d’import. Interface et cache hors ligne simulés. Pas de test sur téléphone physique.
Reprise précise après ce commit — comparer l’arbre envoyé à GitHub, fusionner les deux versions vers main, vérifier le déploiement Pages puis consulter Ma vie, Vie sociale et Journal sur téléphone avec une sauvegarde personnelle.

## V0.16.0 — Lot 1, phase 1
- Base vérifiée : main 0dae337 (V0.15.7). Branche lot1-v016.
- Catalogue saisonnier renouvelé par âge, année, région, contexte historique, possessions et seuils de compétence ; un choix gratuit par saison dans les parcours testés. Rotation déterministe et répétitions moins rentables. Activation prospective `lifeFrom` dans l'interface, aucune remise à zéro.
- Tests : `TESTS-V0160.txt`, 19/19.
- Reprise : V0.16.1, ajouter des revers annuels contextuels non mortels, indépendants du système de mortalité existant, sans les révéler dans la prévision.

## V0.16.1 — Lot 1, phase 2
- Revers annuels contextuels non mortels, déterministes et non révélés à la prévision ; malus d'instruction et de savoir-faire en cas de maladie/accident à partir de six ans ; journal avec conséquences réelles.
- Tests : `TESTS-V0161.txt`, 13/13. Anciens modes de risque préservés.
- Reprise : V0.16.2, rééquilibrer les gains des trois jauges et évaluer des parcours longs avec loisirs, tester la PWA et fusionner.

## V0.16.2 — Lot 1 terminé
- Rendements décroissants pour instruction, savoir-faire et bien-être, rythme quotidien plus fluctuant, gains des activités répétées réduits. Pas de remise à zéro, les sauvegardes historiques restent valides.
- 421 tests Node réussis (`TESTS-V0162.txt`). 12 parcours complets, 744 années validées, modes doux/historique, Paris/village (`TESTS-PARCOURS-V0162.txt`). Test PWA hors ligne réussi ; recette visuelle Chromium non exécutable sur cet environnement (binaire absent), voir `TESTS-MOBILE-V0162.txt`.
- Prochain point de reprise : lot 2, V0.17.0, mémoire des interactions de PNJ, affinités plus lentes et choix pouvant les diminuer, puis parents, fratries et réserve de vêtements. Attendre la validation du lot 2.

## Lot 2 — V0.17.1
V0.17.0 : 23 tests réussis, interactions équilibrées et courriers renouvelés, rencontres 16 ans. V0.17.1 : 13 tests réussis, choix parentaux selon l’âge et rotation des choix.
Reprise : fratrie démographique et réserve vestimentaire (V0.17.2–3).
V0.17.2 : fratries démographiques (6 tests ciblés), dont parcours avec caisse, risques et changement de personnage. Reprise : réserve vestimentaire puis audit complet et fusion.

## Lot 2 — V0.17.3, fin du lot
- Réserve familiale automatique des brassières (3 ans) et blouses (14 ans) confectionnées devenues trop petites. Transmission à un frère ou une sœur cadet(te) dans le foyer, sans doublon. Les objets achetés sans donnée de taille restent hors de cette mécanique.
- Conservation des sauvegardes antérieures, activation prospective. Si une relation ou un transfert de vêtement est déjà en cours cette année, activation au tour suivant.
- Tests ciblés V0.17.3 : 18/18. Suite complète : 428/428, zéro échec. Tests DOM/PWA inclus ; recette visuelle Chromium non réalisable dans cet environnement (TESTS-MOBILE-V0173.txt).
- Prochain point de reprise, après validation du lot suivant : parcours artistiques (danse, théâtre/cinéma, chant), règles de travail des enfants selon époque, aspirations/apprentissages après orientation, contraste du choix de métier facultatif et images métiers. Garder les images historiques/actualités et évolution de la rue comme lot visuel distinct. Ne pas les lancer sans validation.

## Lot 3 — V0.18.0
Quatre parcours artistiques (danse, scène, chant, cinéma), 54 métiers, 18 événements professionnels, dates d'accès, échelons et missions propres. 31 tests ciblés réussis (TESTS-V0180.txt). Sources : SOURCES-ARTS-TRAVAIL-JEUNES.md. Reprise : V0.18.1, travail des jeunes et règles prospectives.
V0.18.1 : activités de jeunesse en fonction de l'âge et de la législation, jouables par le personnage suivi comme par ses parents ; équilibre études, épargne, fatigue, aide familiale. Activation prospective des nouvelles règles. 21 tests ciblés réussis. Reprise : V0.18.2, apprentissages et aspirations.
V0.18.2 : apprentissage professionnel personnalisé selon le métier (formation et adulte), aspirations courantes distinctes de l’historique, carrière vivante et contraste des choix facultatifs. 20 tests ciblés réussis. Reprise : V0.18.3, images des métiers, cache hors ligne et audit intégral.

## Lot 3 — V0.18.3, fin du lot
- Un visuel original par métier (54 cartes postales fictives WebP 384 × 256, environ 1,1 Mo), affiché au catalogue et dans le parcours en cours. Toutes les images sont disponibles dans le cache PWA. Contraste des choix facultatifs amélioré.
- Contrôle final : 428/428 tests moteur/DOM (`TESTS-V0183.txt`), 5/5 tests PWA (`TESTS-PWA-V0183.txt`), soit 433/433. Huit trajectoires, 496 tours, 104 réimports, 88 événements professionnels, 103 actions d'apprentissage et les quatre carrières artistiques (`TESTS-PARCOURS-V0183.txt`, `scripts/audit-v0183.mjs`). Pas de recette visuelle Chromium ni de téléphone physique (`TESTS-MOBILE-V0183.txt`). Les seuils de travail des jeunes sont une simplification historique, sans exceptions de certificat ou de métier réglementé.
- Reprise immédiate : vérifier le même arbre distant, fusionner le lot 3 vers main et contrôler GitHub Pages ainsi que la version PWA. Puis, seulement après validation, lot 4 : illustrations des événements historiques et des actualités, évolution visuelle de la rue selon les années, en préservant les sauvegardes. Complexité moyenne à haute : Sol moyen pour le catalogue et les tests, Sol élevé pour la cohérence historique des illustrations ; génération groupée pour limiter les coûts.

## Lot 4 — V0.19.0, événements historiques illustrés
- Catalogue thématique pour 62 années, associé au titre historique et à sa notice déjà sourcée. Les images fictives n’ont pas valeur de document d’archive ; aucune représentation d’attaque ou de persécution. La scène de vie conserve sa propre carte postale régionale.
- Tests ciblés : 2/2 (`TESTS-V0190.txt`). Reprise : V0.19.1, insertion des illustrations dans les actualités et le journal ; intégrer les fichiers générés, cache et tests physiques des assets avant publication.

## Lot 4 — V0.19.1, actualités et journal
- L'actualité dépliable affiche son visuel, les sources et les réponses existantes ; album des actualités déjà vécues, y compris les anciennes parties (selon les reçus conservés). Aucune évolution du format de sauvegarde. Test DOM et catalogue : 2/2 (`TESTS-V0191.txt`). Reprise : V0.19.2, vues de rues par époque et conservation du schéma des réseaux.

## Lot 4 — V0.19.2, rues comparatives
- 16 nouvelles vues photographiques (8 par région, même perspective), plus 3 cartes existantes pour les transitions : 19 scènes réparties par époque, toutes les années 1884–1945 accessibles dans la chronologie. La vue détaillée d'origine reste disponible, avec les réseaux, transports et raccordements spécifiques au foyer. Aucun effet sur la sauvegarde ni la simulation. Les planches sont des reconstitutions originales, non des archives.
- 6/6 tests ciblés (`TESTS-V0192.txt`), dont 124 vues annuelles et consultation sans dépense. Reprise : V0.19.3, cache des images, tests des fichiers WebP, suite complète et fusion.

## Lot 4 — V0.19.3, fin du lot
- 32 WebP originaux (384 × 256), 768 Kio sur disque, toutes les images utilisées disponibles hors connexion. 62 actualités avec illustrations thématiques, 19 ambiances de rue par tranches pour les deux régions. Illustrations fictives, sources de plausibilité : `SOURCES-ILLUSTRATIONS-V019.md`.
- 436/436 tests intégralement réussis (`TESTS-V0193.txt`), 8/8 tests ciblés catalogue/cache (`TESTS-V0193-CACHE.txt`), huit trajectoires et 496 années (`TESTS-PARCOURS-V0193.txt`). Pas de test sur téléphone physique (`TESTS-MOBILE-V0193.txt`). Les anciennes parties ne nécessitent aucune migration ni modification de leurs reçus.
- Reprise immédiate : vérifier l'arbre distant, fusionner la PR, contrôler le déploiement GitHub Pages et le cache. Ensuite, recette sur téléphone avec partie existante : tableau « Dans le journal », actualité dépliée, album, quartier et sélecteur d'année. Aucun lot suivant engagé sans validation. Complexité : moyenne pour le catalogue thématique et l'UI/cache (Sol moyen), haute pour cohérence iconographique et chronologie (Sol élevé), faible pour fusion/publication (Sol faible).
