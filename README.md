# Vivre l’Histoire

Jeu de vie historique original, France 1884–1945. V0.19.3, édition GitHub Pages indépendante.

- Hébergement statique : branche `main`, dossier `/docs`, sans construction Jekyll.
- Installation Android : ouvrir le site HTTPS dans Chrome, puis **Installation et sauvegardes**, ou le menu de Chrome → Ajouter à l’écran d’accueil.
- Après une première ouverture complète, le service worker prépare le mode hors connexion.
- Les familles restent dans le stockage local du navigateur ; aucun compte ni serveur de sauvegarde. Le jeu ne transmet pas les sauvegardes.
- Pour récupérer une partie jouée dans l’édition ChatGPT, exporter **toutes mes familles (JSON)** dans l’ancienne édition, puis importer ce fichier dans cette édition.
- Tests : `node --test` ; les fixtures sont des parties fictives de recette, pas des sauvegardes des joueurs.

Le jeu mêle fiction et repères historiques documentés. Les successions restent une simulation simplifiée.

V0.4.0 : noms d’époque modifiables, parents et conjoints variés, prénom choisi à la naissance. Patronymes séparés pour les nouvelles familles ; aucun renommage des anciennes. Voir SOURCES-NOMS.md.

V0.4.1 : cartes postales d’ambiance originales, sélection automatique par période et décor, galerie filtrable et album des périodes traversées. Toutes les images sont locales et accessibles hors connexion. Voir SOURCES-CARTES.md.

V0.4.2 : 24 portraits générés, quatre séries de visages à six âges. Portraits stables sans changement de sauvegarde, carnet illustré, journal daté et export SVG autoportant avec portraits si disponibles. Voir SOURCES-PORTRAITS.md.

V0.5.0 : épisodes personnels facultatifs, adaptés à l’âge, à la période et à la situation du personnage. Journal distinct et sauvegardes compatibles. Voir SOURCES-EVENEMENTS.md.

V0.5.1 : carnet de relations, proches et connaissances individualisées, affinités réciproques dans la famille et interactions facultatives. Historique distinct, sans changement des indices de simulation existants.

V0.5.2 : échos différés de décisions, épisodes personnels, relations et souvenirs transmis ; suivi des origines, échéances et effets dans le journal. Aucun bonus rétroactif.

V0.5.3 — 30 cartes postales originales, 11 périodes par décor et 8 scènes familiales dans l’album.

V0.5.4 — portraits de l’entourage dans Relations et dans les rencontres datées du journal.

V0.5.5 — Études et métier, 50 métiers et reconversions dans un parcours propre à chaque personnage. Voir SOURCES-METIERS.md.

V0.5.6 — revenus annuels par métier, expérience et promotions automatiques, historique des revenus professionnels, maintien des salaires des proches qualifiés et suspension pendant la mobilisation. Revenu ludique en unités fictives ; pas de double comptage avec les revenus génériques.

V0.5.7 — 14 situations professionnelles facultatives (28 choix), dix secteurs représentés, rémunération variable, recherche d'emploi ou petits travaux, projet d'activité indépendante et historique dans le journal.

V0.5.8 — éducation de 6 à 20 ans (lecture, pratique, échanges et transmission du métier familial dès 10 ans), projet personnel et conseil parental distincts dès 10 ans, catalogue filtrable par aspiration, suivi familial et journal éducatif.

V0.5.9 — huit objectifs facultatifs, personnels et familiaux, bilan individuel consultable y compris après décès, héritages et transmissions documentés, chronologie illustrée avec filtres et pagination.

V0.6.0 — après la dernière décision de 1939, ouvrir Ma vie et choisir « Poursuivre en 1940 ». Les six années suivantes abordent la vie civile, les pénuries, les métiers, l’entraide et les premières réparations. Le chapitre se termine après la décision de 1945. Les anciennes familles restent au palier précédent jusqu’à leur reprise. Un export JSON préalable permet de garder une copie indépendante à ce stade. Voir SOURCES-1940-1945.md.

## V0.6.1 — Séparation et retrouvailles

Entre 1940 et 1943, ouvre « Séparation et retrouvailles » dans Ma vie ou Famille. Choisis un proche et lance le récit si tu le souhaites. Un choix par an est disponible pour le duo, en plus de la décision annuelle. À partir de l’année suivante, écris une carte ou une lettre, ou attends. La réponse arrive au tour suivant. Relis les échanges dans le Journal.

Dès 1944, tu peux organiser les retrouvailles ou laisser la séparation se prolonger. Si la famille se retrouve en 1944, elle peut raconter ses souvenirs en 1945. Le courrier échangé devient un souvenir transmissible à la fin du chapitre. Les parties terminées restent inchangées.

### Jouer une année

Dans Ma vie, « Mon année » réunit les raccourcis vers les activités facultatives et indique les actions déjà traitées. Le bouton de décision mène à la scène annuelle. En 1897, pour le personnage de départ, il s’intitule « Choisir mon orientation ». Le raccourci métier affiche uniquement les formations accessibles.

Choisir une réponse ne fait plus avancer le temps. Relis le choix et les activités encore proposées, puis confirme avec « Passer en … ». Les naissances et branches de décès gardent leur propre confirmation. En 1939 et 1945, le bouton standard indique la fin du chapitre. Seules les actions confirmées sont sauvegardées.

### Retrouver sa partie

L’accueil montre la vie active et une carte postale de la période. « Commencer une nouvelle vie » déplie un formulaire indépendant si une partie existe. Dans le jeu, la barre de navigation donne accès à Accueil, Ma vie, Famille et Journal. « Plus » ouvre les métiers, les relations, le patrimoine, le bilan, les repères, la galerie et l’installation. Dans Ma vie, déplie la fiche du personnage pour voir les indices ou le repère historique pour lire ses sources.

## V0.6.2 — Études, orientation et métier

Dans **Ma vie**, utilise « Replier les infos » pour réduire les rubriques tout en gardant la scène et la décision annuelle à l’écran. Un appui sur un titre rouvre la rubrique. Les raccourcis ouvrent directement les activités facultatives.

**Mon parcours scolaire et professionnel** affiche ta situation et la prochaine étape. L’orientation du récit et le projet personnel expriment des choix. Pour commencer une formation, ouvre le catalogue et confirme une inscription. Les critères indiquent les valeurs actuelles et les seuils nécessaires.

Deux historiques datés distinguent les apprentissages des inscriptions et des débuts de métier. Une reconversion conserve le métier précédent pendant la formation. Une inscription qui remplace une formation en cours en interrompt la progression. Les revenus, règles et sources sont consultables séparément.

## V0.6.3 — Projet et réorientation

Dans **Ma vie**, « Choisir un métier » apparaît uniquement pour un personnage sans formation ni emploi qualifié, avec au moins une formation accessible dans son projet. Pendant les études, le carnet indique le métier préparé et l’année de fin.

Dans **Mon parcours scolaire et professionnel**, le catalogue et la recherche restent dans le secteur du projet. Sans projet, choisis d’abord un secteur. Pour les anciennes parties, le souhait scolaire personnel est utilisé s’il est défini, puis le secteur de la formation ou du métier actuel. Le conseil d’un proche reste une suggestion.

**Changer de parcours professionnel** permet d’explorer un secteur à la fois, y compris le secteur actuel. Tu peux enregistrer un projet sans t’inscrire. Confirmer une nouvelle inscription interrompt une formation inachevée et conserve le métier déjà exercé pendant la reconversion. La limite d’une inscription par an reste applicable.

## V0.6.4 — Vie sentimentale

Dès 21 ans, ouvre **Ma vie → Faire une rencontre** ou **Plus → Relations**. Pour un personnage célibataire, chaque lieu présente une personne fictive avec son portrait, son âge, son métier, son caractère et sa situation. Les lieux et les profils varient avec l’année, la région et le milieu d’origine. Les portraits utilisent les illustrations existantes.

Choisis un lieu ou reste célibataire. Une décision sentimentale par personnage et par an est possible sans avancer l’année. Joue ensuite la décision annuelle dans Ma vie. L’année suivante, retrouve **Vie sentimentale**. Une lettre ou une sortie fait évoluer l’attirance des deux personnages. Une déclaration ou une demande de fiançailles peut être reportée. Le mariage, la rupture et la séparation nécessitent une confirmation.

La première décision sentimentale remplace pour ce personnage les propositions de mariage automatiques du récit. Sans intervention, les anciennes possibilités de mariage sont conservées. Les unions reprennent les conventions du jeu existant, avec un partenaire de sexe opposé. Une séparation ou un veuvage permet de refaire sa vie. Les liens de filiation, l’arbre et les souvenirs sont conservés. Le carnet sentimental se trouve dans Relations.

Les seuils, le rythme et la fin d’une union sont des choix de simulation. Le jeu ne simule ni procédure juridique de divorce ni partage des biens à la séparation.

## V0.6.5 — Second métier et travail d’appoint

Ma vie → Mon foyer. Choisis pour l’année une activité complémentaire compatible avec ton âge, ton lieu, ton métier ou ta formation. Le revenu et la fatigue sont appliqués à la validation annuelle si les conditions restent remplies.

## V0.6.6 — Temps et budget familial

Dans Mon foyer, la part des revenus versée à la caisse familiale est facultative et reconduite chaque année. Le bilan distingue épargne personnelle, logement, alimentation, école, imprévus et solde reporté. Le temps restant tient compte des formations et des proches.

## V0.6.7 — Grandir, apprendre et contribuer au foyer

Naissances supplémentaires, soins, goûts et aptitudes, études, aide en nature et activité rémunérée annuelle. Les gains sont fictifs, modulés par période, sans équivalence en francs. Le jeu simplifie la fin de l’obligation scolaire (13 ans puis 14 dès 1936). Repères historiques [Éducation nationale](https://www.education.gouv.fr/lettre-information/lettre-information-juridique/LIJ_2018_204_novembre.html) et [Assemblée nationale](https://www.assemblee-nationale.fr/14/rap-enq/r2436.asp).

## V0.6.8 — Activité du conjoint et solidarité entre générations

Dans Mon foyer, le conjoint peut travailler à temps plein ou partiel, changer de métier ou rester au foyer. Son activité est reconduite. Dès 18 ans, un enfant peut quitter le budget familial ou y revenir. Dès les 55 ans du parent joué, l’enfant adulte peut lui verser 1 unité ou l’héberger. L’aide et la réduction de logement sont des conventions de jeu. Le test d’interface couvre l’ouverture du foyer, les soins, le travail du conjoint et le budget.

## V0.7.0 — Une année dans la vie

Ma vie ouvre directement sur le portrait, la scène de l’année et une carte postale illustrative adaptée à la période et au décor. Le repère historique documenté, lorsqu’il existe, reste distinct de la fiction. La grille permanente mène au foyer, au parcours scolaire et professionnel, à la famille, aux relations, au patrimoine et à la galerie. Les activités facultatives et la décision annuelle utilisent les règles existantes. Les détails et épisodes sont accessibles depuis les raccourcis et sous la décision. Aucune nouvelle donnée de sauvegarde. Les systèmes de logement, de commerce et de loisirs historiques seront développés séparément.

## V0.7.1 — Mon logement

Dans **Ma vie → Mon logement** ou depuis **Mon foyer**, découvre l’intérieur d’origine, les équipements actuels et les gestes de la maison. Les quatre illustrations évoquent les milieux modeste et aisé, à Paris et au village. Le décor d’origine est un souvenir fixe. Les textes et les caractéristiques évoluent avec les travaux.

Prépare jusqu’à un projet familial par an. Tu peux le remplacer ou l’annuler jusqu’à la décision annuelle. Les réserves sont débitées une seule fois après les autres dépenses, si elles suffisent. Le journal garde le résultat. Si le budget familial est actif, le déménagement, l’achat, le potager ou le poulailler modifient certaines dépenses à compter de l’année suivante.

Le logement est commun à toute la lignée. L’achat est définitif dans ce scénario. Les seuils de raccordement sont fictifs et contextualisés dans [les repères du logement](SOURCES-LOGEMENT.md). Les anciennes parties reçoivent une situation de départ sans dépense rétroactive.

## V0.7.2 — Les commerces

Ouvre **Ma vie → Les commerces** pour consulter les boutiques du quartier ou du bourg. Filtre les articles selon le commerce et les fonds disponibles. Le catalogue indique le prix, les variations depuis l’année précédente et, pour les personnages rémunérés dans leur métier principal, le nombre de semaines de salaire correspondant.

Choisis l’épargne ou les réserves pour préparer une commande. Tu peux modifier ou annuler ce choix avant le passage à l’année suivante. Le logement et les autres dépenses passent en premier. Les achats sont consignés dans le journal et dans le carnet des achats. Dans **Famille → Souvenirs à transmettre**, tu peux offrir ces objets aux enfants. Voir les [repères historiques et conventions de jeu](SOURCES-COMMERCES.md).

### V0.7.4 — Loisirs, fêtes et vacances

Douze activités saisonnières, selon le lieu, l’année et les biens du foyer. Un projet de loisir modifiable par année, avec budget après les projets de logement et les achats, effets sur les jauges et journal de famille. Les congés payés deviennent accessibles à partir de 1936 sous conditions simplifiées. Six scènes illustrées ; voir [les sources et conventions](SOURCES-LOISIRS.md). Les anciennes sauvegardes restent utilisables. La V0.7.3 (alimentation) est réservée à une mise à jour ultérieure.

### V0.7.5 — À table !

Menus saisonniers de la famille et repères historiques de ravitaillement, estimation du budget alimentaire existant, potager et poulailler liés au logement, six préparations facultatives illustrées, provisions influant sur le budget suivant et carnet de table. Aucun changement de schéma des anciennes sauvegardes. Voir [sources et conventions](SOURCES-ALIMENTATION.md).

### V0.7.6 — Hygiène et soins

Six actions illustrées, au choix pour un membre de la famille : toilette, lessive, bains-douches, médecin, dentiste et dispensaire. Accès selon le lieu et l’époque, bénéfice ludique de l’eau courante, carnet des soins et frise des progrès de la santé publique. Les réserves se règlent après logement et achats, puis soins, alimentation et loisirs. Les coûts et effets sont fictifs. [Sources et conventions](SOURCES-HYGIENE.md).

### V0.7.7 — Mes déplacements

Neuf moyens de transport illustrés selon le lieu et l’époque. Trois motifs de trajet, exemples fictifs de durées locales ou régionales, dépenses, fatigue et liens, restrictions de guerre et carnet de déplacements. Bicyclette liée au catalogue ; les projets se règlent après les dépenses essentielles et avant les loisirs. [Sources et conventions](SOURCES-TRANSPORTS.md).

### V0.7.8 — Information et communication

Une rubrique reliant les nouvelles historiques sourcées à sept actions illustrées : lecture du journal, lettre, carte, télégramme, appel au bureau de poste, écoute de la TSF chez un voisin et lecture critique des nouvelles en temps de guerre. Les sujets de messages sont fictifs. L'écoute du poste acheté et la correspondance de guerre réutilisent les systèmes existants. Carnet de communication et repères historiques. [Sources et conventions](SOURCES-INFORMATION.md).

### V0.7.9 — Mon année

Tableau de bord annuel en tête de page, actions prévues et estimation des réserves avant validation, caisse familiale distincte de l’épargne. Quatre groupes repliables regroupent les activités du quotidien. Le choix annuel reste sélectionné pendant la navigation et la modification des projets, tant qu'il est disponible et que l'année et le personnage n'ont pas changé (brouillon de session, non enregistré). Le moteur de règlement et les sauvegardes restent inchangés.

### V0.8.0 — Réalisme et équilibre

Après sélection, le jeu simule la décision sur une copie de la partie. Les réserves finales, la caisse et les projets non réalisés sont visibles avant la confirmation. Le tableau initial reste une estimation. Avant six ans, la famille gère les communications et les préparations culinaires sans gain de savoir-faire lié à ces tâches. Deux décisions gratuites en 1935 varient selon le lieu et le milieu.

Dans Mon foyer → Budget familial, le mode ajustable est facultatif. Après le versement de 50 %, il couvre si possible les charges et le déficit avec le reliquat des revenus adultes de cette année, en respectant les parts individuelles explicites. Les taux fixes restent disponibles. La charge alimentaire annuelle est réduite de 0,20 u par enfant de moins de 14 ans, convention de jeu. Le mode ajustable nécessite la V0.8.0 pour relire une partie enregistrée avec cette option.

Recette : node scripts/audit-v080.mjs contrôle les projections après décision. Pour reproduire le rapport initial, utiliser le script du commit f800806. node scripts/economie-v080.mjs compare quatre métiers avec deux enfants quittant le foyer à 18 ans, sur huit profils et 41 ans de caisse par profil. Les chiffres mesurent les règles de simulation.

### V0.8.1 — La garde-robe familiale

Ma vie → Maison et budget → La garde-robe familiale. Choisir la personne, préparer ou remplacer une action, vérifier la dépense puis confirmer l’année. Les achats existants sont repris et les vêtements confectionnés restent traçables. [Repères et règles](SOURCES-VETEMENTS.md).

### V0.8.2 — Le porte-monnaie

Les comptes, salaires, achats et souvenirs utilisent le franc français. Le porte-monnaie repliable se déploie les années de découverte. L’album est accessible dans Ma vie, les commerces et le patrimoine. [Sources et échelle de jeu](SOURCES-MONNAIE.md).

### V0.9.0 — Mon quartier et mon village

Depuis la scène annuelle, ouvrir « Explorer mon quartier » ou « Explorer mon village ». Déplier un lieu pour lire la rencontre et comparer les effets des deux actions. Une visite gratuite par an pour la famille, modifiable avant la confirmation. Le carnet conserve les visites accomplies. Les scènes sont des fictions illustrées par la collection de cartes postales du jeu.

Recette supplémentaire avec les visites et les indices de prix activés via `node scripts/audit-v080.mjs --historique --visites`.

### V0.9.1 — Les habitants

Chaque lieu a un habitant récurrent. Après une visite, ouvrir « Ma vie sociale » l’année suivante pour retrouver son portrait, son métier et la dernière rencontre. Les visites des anciennes parties sont prises en compte. Les liens sont personnels, même dans une famille. Le passage de relais à 65 ans est une convention de jeu. Le carnet conserve les anciennes rencontres à leur date. Les portraits réutilisent les six modèles de l’entourage.

Pour reproduire la simulation de 56 familles avec visites et échanges, lancer `node scripts/audit-v080.mjs --historique --visites --habitants`.

### V0.9.2 — Les services entre voisins

Après une visite, retrouver la personne dans Ma vie sociale l’année suivante. Dès six ans, « Interagir » permet de rendre un service adapté au lieu, de demander de l’aide, de se disputer et de se réconcilier. L’effet est immédiat et utilise une action du quota annuel du quartier. Les visites restent facultatives et se déroulent en fin d’année.

La réputation locale de chaque personnage débute à 50 sur 100. Elle est distincte de la réputation générale et de l’affinité avec chaque personne. Le panneau Réputation locale présente les amitiés, les rivalités et les souvenirs. Ces valeurs sont des conventions de jeu.

### V0.9.3 — Fêtes, bals et marchés

Ouvrir « Mes loisirs et mes vacances » ou « Calendrier des fêtes et marchés » depuis le quartier ou le village. Le calendrier partage le choix annuel des loisirs et reste indépendant de la visite de voisinage. Une nouvelle proposition remplace la précédente. Le passage de l’année règle le coût en réserves et ajoute la sortie aux souvenirs si le budget le permet.

Les repères documentés renvoient à leurs sources dans les cartes. Les dialogues, les scènes familiales, les mois des traditions locales et les effets sont des choix de simulation. Les marchés sont ici des promenades. Les achats de nourriture se préparent dans « À table ! ».

### V0.9.4 — La rue au fil des années

Ouvrir « Explorer mon quartier » ou « Explorer mon village », puis choisir une année dans « La rue au fil des années ». Cette consultation ne modifie ni la date jouée ni les projets. L’illustration schématique varie selon la circulation et les réseaux. Les cartes postales existantes restent visibles. Les dates locales du jeu ne représentent pas toutes les communes françaises.

Les réseaux collectifs et les travaux payés par la famille sont distincts. La vue décrit le début de l’année choisie. Les travaux achevés en fin d’année apparaissent l’année suivante. De nouvelles activités de visite sont proposées à l’école, au lavoir et au marché quand les conditions le permettent.

## V0.9.5 — Déménager

Dans **Mon logement**, les locataires comparent le nombre de pièces, les frais en réserves et les charges annuelles en francs. On peut changer de projet jusqu’à la clôture de l’année. Si les réserves sont insuffisantes à ce moment, le foyer reste à son adresse. Les nouvelles charges s’appliquent l’année suivante avec la caisse commune. Les adresses sont fictives et restent à Paris ou dans le village de départ.

Dans **Mon foyer**, le niveau de vie suit la moyenne des rapports annuels entre revenus et dépenses sur trois ans au maximum. Avant les premiers revenus, le milieu de départ sert de repère. Sans comptes détaillés, les dépenses sont estimées à partir du logement et de l’alimentation. Les seuils de 100 %, 130 % et 200 % et les écarts de loyer sont des conventions de jeu.

## V0.9.6 — La vie au fil des saisons

Dans « Mon année », ouvrir « Mon année au fil des saisons ». Les quatre onglets donnent accès aux scènes, menus, coûts estimés et loisirs de la saison. Préparer ou remplacer le loisir annuel directement depuis cette page. Des liens permettent de gérer le chauffage, les vêtements et les provisions. La répartition en francs du logement et de l'alimentation est indicative, elle conserve le total annuel sans débit supplémentaire. Caisse commune inactive : les chiffres restent des estimations. Les sources et hypothèses sont détaillées dans SOURCES-SAISONS.md.

## V0.9.7 — Mes ressources

Les nouvelles vies commencent en francs. Les anciennes disposent du bouton **Passer à l’économie en francs** dans Mon année. Avant conversion, le jeu affiche le montant converti et le solde de la caisse repris. Les projets sont ensuite réglés par la caisse ; les achats du catalogue peuvent être payés soit avec elle, soit avec l'épargne personnelle, au même prix. Les soldes ne sont pas plafonnés à 100. Le tableau de bord illustré donne accès aux finances, aux provisions, à un lot de combustible disponible, au potager/poulailler et aux tenues. Les dépenses annuelles de logement déduisent le combustible déjà payé. La page Mes ressources permet aussi aux adultes de verser une partie de leur épargne à la caisse et de consulter les derniers mouvements. Barèmes et limites dans SOURCES-RESSOURCES.md.


## V0.9.8 — Famille, relations et navigation

L'espace « Mes enfants · éducation et avenir » rassemble activités annuelles, accompagnement scolaire ponctuel, orientation, revenus et départ du foyer. Il est accessible depuis le foyer, la famille et la vie quotidienne. Les deux mécanismes éducatifs existants restent distincts et les sauvegardes anciennes sont conservées.

Le bouton Retour Android/navigateur suit les pages internes, sans revenir aux anciennes données de jeu. Le retour affiché dans l'application utilise le même historique.

Dès six ans, les relations partagent deux quotas annuels indépendants pour le foyer, famille/conjoint et quartier/entourage. Le niveau Relations au premier échange fixe le quota par groupe : 1 sous 60, 2 de 60 à 79, 3 dès 80. Un échange par lien et par an, même en changeant de personnage. Le conjoint propose un moment à deux, les projets communs et l'apaisement d'une tension, dans le quota familial. Les anciens échanges gardent leur historique. Les seuils et effets sont des conventions de jeu.

## V0.9.9 — Fêtes et événements familiaux

Depuis Famille, Ma vie et les saisons, un carnet réunit huit catégories d'occasions : naissance, baptême facultatif, mariage (année de l'union ou suivante), anniversaire de mariage, anniversaire individuel, souvenir d'un proche décédé, étrennes et Noël. Les événements apparaissent selon les liens et dates connus. Choisir une attention gratuite, une petite dépense ou une réunion plus festive en période favorable. Une occasion facultative par foyer et par année, indépendante des relations et loisirs. Le projet peut être modifié ou annulé et est réglé à la fin de l'année après les autres charges ; si les conditions ou fonds manquent, il est annulé sans débit. Souvenirs dans le carnet, le journal et la chronologie de la lignée. Aucune croyance ni date de naissance exacte n'est attribuée par défaut. Sources et conventions dans SOURCES-FAMILLE-FETES.md.

## V0.10.0 — Les grandes étapes de la vie

Depuis Ma vie, Famille et Bilan, la page **Les étapes de ma vie** distingue dix repères d'âge, les étapes effectivement enregistrées et les choix facultatifs (études, formation, qualification, majorité, départ du foyer, mariage et enfants, rythme de travail). Les liens ramènent vers les pages de gestion existantes, sans multiplier les formulaires. Le journal et la chronologie de la lignée gardent désormais les changements de résidence des enfants adultes réellement effectués.

Pour un métier qualifié, le rythme peut être adapté dès 55 ans (mi-temps), et l'activité rémunérée interrompue dès 60 ans, sans pension automatique ; une reprise est possible. L'année en cours permet de revoir ce choix, puis le salaire, le temps de travail et les choix professionnels suivent le rythme retenu. Les parents peuvent aussi transmettre une aide financière prise sur leur épargne personnelle, un geste ou une connaissance à un descendant adulte, une fois par foyer et par an. Les sauvegardes antérieures restent compatibles. Conventions et références : SOURCES-ETAPES-VIE.md.

## V0.10.1 — Autonomie et aide aux proches

Accessible depuis Hygiène et soins, Famille, Mon foyer et Les étapes de ma vie. L'espace montre les personnes de 55 ans ou plus dont l'âge est connu, leur santé et leur énergie si ces jauges existent. Il distingue les besoins possibles, sans déclin obligatoire ni diagnostic. Un adulte peut prévoir une aide pratique par foyer et année (relai des tâches, organisation de la pièce, démarches à la commune) ; un aîné peut aussi réorganiser ses propres tâches. Le coût en temps est affiché dans le budget de temps, et l'effort en énergie de l'aidant est réel. Aucun prélèvement d'argent. Les projets sont modifiables et annulables jusqu'à la validation annuelle ; un report pour indisponibilité n'impute ni temps ni fatigue. Les aides réussies sont consignées dans Journal et Bilan. Les soins restent indépendants, avec deux choix supplémentaires : visite du médecin à domicile et renseignements sur l'assistance médicale à partir de 1893. Les sources et conventions sont détaillées dans SOURCES-AUTONOMIE.md.

## V0.10.2 — Quatre saisons et interface simplifiée

Un loisir facultatif par saison (hiver, printemps, été, automne), partagé par toute la famille même après un changement de personnage. La page saisonnière affiche les quatre statuts et permet de remplacer ou annuler un choix sans toucher aux autres. Le catalogue des loisirs utilise les mêmes projets, y compris les fêtes locales. Le coût cumulé déduit les engagements des autres saisons, et la garde-robe tient compte de ce cumul. À la confirmation annuelle, chaque loisir est vérifié puis réglé dans l'ordre des saisons ; un projet reporté ne produit ni effet ni débit. Les anciennes sauvegardes avec un projet unique restent lisibles et convertissent ce projet au nouveau format uniquement lors d'une action ou du passage de l'année.

Ma vie : bouton décision annuelle, caisse et projets, bouton Gérer les ressources (tableau détaillé uniquement sur cette page), saisons, Actions prévues, Activités facultatives et informations complémentaires. Chaque projet saisonnier possède sa ligne de prévision actualisée et un accès direct à sa saison. Les menus repliables gardent leur ouverture lors des mises à jour de la même année. Les actions immédiates mettent à jour les statuts ; le brouillon de la décision annuelle valide reste conservé. Vie sociale remplace l'intitulé Vie sentimentale : conjoint et rencontres regroupés dans un même menu, enfants, famille et quartier dans trois autres. Les quotas relationnels et les règles de rencontre ne changent pas.

## V0.10.3 — Patrimoine, succession et continuité de la lignée

Dans Patrimoine, l'aperçu de transmission pour un adulte indique les avoirs, dettes, parts de biens et souvenirs, puis les parts simplifiées envisageables ou la raison du dossier non couvert. Consulter l'aperçu ne change rien au jeu. Les branches de récit de veuvage (1933) et de décès fictif (1938) restent entièrement facultatives. Leur confirmation montre la succession après les revenus et projets de l'année. En 1938, on sélectionne explicitement l'autre proche jouable qui poursuivra l'histoire, sans que ce choix modifie l'héritage. Les dons de son vivant et le changement de personnage utilisent toujours les pages existantes.

Les dossiers historiques présentent les montants au partage, la répartition des parts et souvenirs, le statut, et le personnage de continuation lorsqu'il a été enregistré. Liens vers le bilan du défunt et héritages reçus dans le bilan des bénéficiaires. L'ancien schéma 3 et les anciennes successions restent compatibles. Le droit simulé reste volontairement limité, sans liquidation complexe ni partage approximatif ; détails et référence dans SOURCES-SUCCESSIONS.md.

## V0.11.0 — Un carnet de vie plus ludique, pensé pour le téléphone

Dans Ma vie, la frise indique l'avancement des 62 années du récit (1884–1945). Les quatre saisons s'ouvrent directement depuis leur vignette, qui indique si une activité est prévue. Les activités restent facultatives. La navigation sur téléphone se fait par Ma vie, Vie sociale, Famille, Journal et Plus ; ce dernier conserve l'accès à Accueil et aux autres dossiers.

La scène annuelle précède ses réponses. Chaque réponse affiche ses effets directs ; les jauges déjà au plafond sont signalées. Après le choix, le bilan prévu indique les variations nettes des indices personnels et distingue la caisse après les projets du solde prévu de fin d'année. Le résultat réel est affiché après confirmation, avec les souvenirs et les événements importants de l'année. On peut revenir préparer une activité sans perdre le choix ni le prénom saisi dans un brouillon de naissance, tant que le choix demeure valide.

Trois objectifs facultatifs supplémentaires : explorer trois lieux distincts, vivre les quatre saisons, célébrer trois types d'événements familiaux. La progression se fonde sur les actions réalisées depuis la sélection de l'objectif, non sur les projets. Elle reste visible dans Ma vie et détaillée dans Bilan. Les règles historiques, statistiques, les prix et les sauvegardes restent compatibles. Voir AUDIT-V0110.md.

## V0.11.1 — Un rythme de vie équilibré

Les nouvelles familles utilisent ce rythme dès le départ. Une ancienne partie peut choisir « Adopter le rythme équilibré » dans Ma vie ; rien n'est modifié dans son passé. L'instruction, le savoir-faire et la réputation progressent moins vite à haut niveau ; l'énergie, le bien-être et les liens évoluent avec les efforts de l'année. Les loisirs peuvent compenser ces efforts. Dans Mon foyer, un adulte sans formation ni métier qualifié peut choisir un travail courant pour l'année, hors mobilisation. Le revenu du récit est désormais éligible aux contributions familiales dans ce rythme, sans double salaire avec un travail courant. Le budget distingue charges annuelles non couvertes et dette cumulée. Les valeurs sont des conventions de jeu, pas des salaires historiques certifiés.

## V0.11.2 — Les imprévus de la vie quotidienne

Douze nouvelles scènes fictives portent le catalogue à 54 épisodes. Des circonstances déjà rencontrées peuvent favoriser ces scènes : difficultés de budget, fatigue de l'année passée, apprentissage, premiers gages, naissance, enfants, visites, souvenirs, vie au bourg ou en ville. Chaque épisode offre deux réponses et peut être passé. La scène indique son contexte et les effets des réponses. Les années 1940–1945 conservent leurs épisodes datés.

## V0.11.3 — Aspirations et défis de vie

Dix-sept objectifs facultatifs, dont six nouveaux : découvrir trois domaines du quotidien, correspondre sur trois années, apprendre régulièrement, rendre service à deux voisins distincts, couvrir deux années de charges du foyer, aider ses proches à deux moments de la vie. Ma vie propose des envies adaptées à l'âge et à la situation, sans les inscrire automatiquement. Les réalisations distinctes sont comptées depuis l'année de sélection, sans récompenses artificielles ; les projets non exécutés ne comptent pas.

## V0.11.4 — Les histoires des rencontres

Des connaissances déjà rencontrées peuvent proposer trois récits originaux en trois chapitres : un carnet d'enfance, les visages du quartier, une habitude de voisinage. Une invitation apparaît dans les activités facultatives de Ma vie et s'ouvre dans Vie sociale. Les deux réponses façonnent la suite (au moins deux ans entre épisodes). Le récit est facultatif, un chapitre par année et par famille au maximum, sans coût ni hausse artificielle d'affinité, et sans diminuer les quotas familiaux ou de quartier. Les choix sont conservés dans le journal et la chronologie de la lignée. Si un habitant quitte sa place selon les règles du jeu, le souvenir demeure et un nouveau fil est possible. Toutes les scènes sont des fictions éditoriales et non des témoignages d'archives.

## V0.12.0 — Aléas de vie et portraits historiques

Nouvelle icône carte postale (montre à gousset, Paris et village), déclinée en PNG 192/512 et favicon SVG. Ma vie > « Santé, accidents et risques de l’époque » : affichage repliable par membre, repères INED par année, âge et sexe ; choix du mode avec ou sans décès aléatoires. Maladies, accidents du quotidien et du travail, épreuves des périodes de crise. Après confirmation, un tirage au maximum par année, conséquences sur les indices, récit dans le bilan annuel et le Journal. Prévision explicite hors aléas ; aucune dépense surprise. Le mode décès protège la lignée lorsqu’aucun successeur jouable n’est disponible. Les anciennes parties restent intactes jusqu’à activation ; les successions aléatoires conservent le patrimoine en attente, sans partage juridique supposé.

La banque de portraits de l'entourage passe de 24 à 40 portraits, dix séries distinctes. Sélection contextualisée selon le lieu et l’époque d’introduction, sans prétendre à des taux ethniques historiques ; la nationalité n’est pas déduite des visages. Les anciens mariages et rencontres sentimentales conservent leur portrait ; certains portraits d’habitants peuvent changer une fois à la mise à jour. Voir SOURCES-ALEAS.md pour les données et limites.

V0.12.1 : convalescence dans Ma vie, Hygiène et soins et Mon foyer, choix de reprise progressive/repos prolongé/maintien d'activité (deux choix pour les mineurs), temps réservé pour le malade et ses proches, revenus d'activité adaptés (métier, conjoint, appoints, travail des enfants), activités saisonnières de remplacement et bilan annuel. Les paramètres restent ludiques ; aucune indemnité automatique ni modification rétroactive des salaires ou de la caisse. Voir SOURCES-ALEAS.md.

V0.12.2 : catalogue enrichi de 16 acquisitions illustrées (32 au total), filtres par commerce/catégorie/nouveautés/acquis, disponibilité selon Paris ou village, raccordement électrique et pénuries ; nouveaux loisirs et lessive à la machine débloqués après achat. Hygiène et soins : accès historique, pharmacie, hôpital, infirmière-visiteuse, prévention, assurances sociales, soin du conjoint consigné. Prix et dates de disponibilité dans les deux lieux fictifs restent des conventions du jeu. Voir SOURCES-COMMERCES.md et SOURCES-HYGIENE.md.

V0.12.3 : « Vivre l’actualité » propose un événement historique documenté pour chacune des 62 années, une scène locale Paris/village et deux réponses spécifiques ou observation sans gain. Réponse préparée et remplaçable, événement consigné automatiquement dans le journal lors de la validation de chaque année ; les anciennes années restent intactes. Voir SOURCES-ACTUALITE.md.

V0.12.4 : archives de référence V0.12.3, validation des états avant écriture et génération des identités indépendante du nouvel identifiant à l'import.
V0.13.0 : rythme quotidien récupérable, repos volontaire, capacités de travail réduites selon les jauges, temps des loisirs et de l'actualité ; taux fictifs de simulation.
V0.13.1 : budget historique obligatoire pour les foyers adultes, mode libre choisi séparément, aide en nature conditionnelle ; les anciens budgets suspendus sont conservés.
V0.13.2 : seuil scolaire commun, spécialisation après trois années rémunérées (organisation ou responsabilités) et effets sur temps et revenus.
V0.13.3 : objets domestiques utiles dans la durée (couture, lessive, aspiration, froid) selon propriété, électricité et année d'achat ; actualité de 1910, 1931 et 1936 reliée aux déplacements, dépenses et congés. Les effets chiffrés sont des conventions ludiques, pas des mesures historiques. Sources déjà documentées : SOURCES-ACTUALITE.md, SOURCES-COMMERCES.md, SOURCES-ECONOMIE.md. Pas de nouveau modèle de foyer indépendant ni de parents actifs avant une évolution distincte.

## V0.14.0 — Parents et foyers indépendants

Les nouvelles vies utilisent directement les foyers. Pour une partie en cours, ouvrir **Mon foyer → Activer pour cette lignée** après avoir terminé ou annulé les projets en cours. Si nécessaire, convertir d’abord les anciennes réserves en francs. L’activation conserve la caisse d’origine, les épargnes et les journaux antérieurs. Les enfants déjà partis ont une caisse distincte à zéro. Un export JSON préalable permet de garder une copie sous les anciennes règles.

- De 1884 à 1901, choisir chaque année le rythme de travail de chaque parent, en tenant compte de son énergie et de sa santé. Le temps passé avec l’enfant améliore ses liens, son bien-être ou son instruction. En mode historique, les revenus et les charges des parents entrent au budget. À 18 ans, le personnage reprend la caisse et le logement.
- Le départ d’un enfant adulte prend effet après le règlement de l’année. Son foyer dispose de son propre logement et de sa caisse. Le jeu règle les budgets des foyers occupés, y compris ceux que l’on ne suit pas. Le mode libre permet de suspendre les apports et les charges. Un retour réunit les soldes, déficit compris.
- Dans **Mon foyer**, suivre un autre membre ou aider une autre branche une fois par année. L’épargne personnelle, les dons d’objets, les savoirs et les successions restent distincts des versements entre caisses. Les équipements suivent leur propriétaire. Les raccordements restent dans le logement.

Les parents de la première génération ne sont pas jouables. Leurs métiers, âges, revenus et indispositions sont des paramètres de jeu fictifs. Leur vie après 1901 reste hors champ. Le calendrier, le lieu de départ et le catalogue à un exemplaire de chaque article restent communs à la lignée. Une seule branche programme les activités d’une année à la fois.

Vérifications reproductibles avec `node --test` et `node scripts/audit-lignees-v0140.mjs`. Les parties d’essai sont synthétiques.

## V0.14.1 — Le cycle de la vie

À chaque nouvelle vie, choisir **Sans décès aléatoires** ou **Avec décès possibles**. Le choix du budget reste indépendant. Dans une partie existante, ouvrir **Ma vie → Santé, accidents et risques de l’époque**, sélectionner le mode et appuyer sur **Appliquer le mode**. Les nouveaux calculs ne concernent que les années à venir.

Les parents continuent de vieillir après 1901. Le carnet de famille conserve les portraits et dates des proches disparus et les hommages. L’année suivant une perte, choisir un geste gratuit ou une participation financière facultative. Les mineurs sans parents sont accueillis jusqu’à leurs 18 ans. Voir SOURCES-ALEAS.md pour les données et les limites.

Pour avancer, appuyer sur **Voir la décision de l’année** (ou **Choisir mon orientation**), puis **Aller aux réponses**. Sélectionner une réponse et vérifier le choix. **Passer en…** se trouve avant le détail de la prévision. Une naissance ou une branche de récit demande sa propre confirmation.

Recette reproductible avec `node --test` et `node scripts/audit-proches-v0141.mjs`.

## V0.15.0 — Une année plus immersive

L’ouverture rapproche la carte postale, le journal local et une situation fictive. Les vies avec gestion des foyers disposent d’une réponse contextuelle supplémentaire, sauf pour l’orientation de 1897. Elle compte comme décision annuelle. La réaction à l’actualité et les quatre activités saisonnières restent facultatives. Les notices et sources des nouvelles sont dans SOURCES-ACTUALITE.md.

Sur téléphone, la barre au-dessus du menu conduit aux réponses, puis permet de passer à l’année suivante. Pour une naissance ou un changement de branche elle renvoie à la confirmation détaillée.

## V0.15.1 — Des personnages avec une personnalité

« Mon caractère » s’ouvre sous les indicateurs du personnage. Le carnet de famille donne accès aux autres profils. Les goûts, le caractère d’origine et les souhaits des enfants sont stables à l’import. Dès six ans, trois choix dans la même direction parmi les cinq derniers choix marquants du personnage peuvent faire évoluer son tempérament. Les réactions personnelles et celles du conjoint sont comprises dans les effets annoncés. Les souhaits des enfants apparaissent avec les activités possibles.

Dans Vie sociale, une affinité favorable peut augmenter l’attirance de 2 ou 4 points par lettre ou rendez-vous. Les échanges plus anciens conservent leurs effets. Comme la nouvelle réponse de l’année, ces mécanismes s’appliquent aux vies avec gestion des foyers. Les traits et les réactions sont fictifs.

Recette reproductible avec Node 24, depuis la racine du dépôt

- `node --test`
- `node scripts/audit-quotidien-v0151.mjs`
- `node scripts/reprise-v0151.mjs /chemin/vers/revision-0141` avec une copie de la révision GitHub 3099d04 contenant docs/.

## V0.15.2 — Envies et préoccupations

Dans Ma vie, sous les actions prévues, « Mes envies et préoccupations » propose dès six ans une activité liée aux goûts du personnage, un souci éventuel (santé, fatigue, finances, espace ou liens) et un projet d’achat ou de logement. Le projet peut se poursuivre plusieurs années tant qu’il reste disponible. La somme affichée se réfère au catalogue de l’année et aux fonds actuels avant charges ; caisse et épargne ne sont pas cumulées.

Une envie réalisée apporte 2 points de bien-être supplémentaires. Un projet effectivement payé et réalisé en apporte 3. La prévision annuelle tient compte de ces bonus, dans la limite de 100. Aucune pénalité pour une envie ignorée, aucun déblocage de fonds ou paiement automatique. Ces mécanismes sont fictifs et s’appliquent aux vies avec gestion des foyers. Ils réutilisent les dates de disponibilité et les coûts existants.

### V0.15.3 — Budget du foyer

La difficulté économique est indépendante du risque de décès. Le budget équilibré aide les adultes disponibles sans revenu par de petits services, dans la limite de leurs capacités. La gestion stricte laisse ces démarches au joueur. Les montants, aides et durées de remboursement sont des règles de jeu. Les indices historiques restent inchangés. Dans Gérer les ressources, on peut constituer une épargne de projet, la récupérer et échelonner une dette.

### V0.15.4 — Vie professionnelle

Dans **Études et métier**, une fois la formation achevée, la fiche du personnage affiche le revenu prévu, le dernier revenu, l’expérience et la réputation dans ce métier. Les 54 métiers possèdent chacun une situation et une illustration distincte ; les nouveaux parcours artistiques ont des scènes spécialisées. Le choix reste facultatif et la validation de l’année reste dans Ma vie.

Une mission rapporte 8 % de plus cette année. Rendre service ajoute 6 points de réputation l’année suivante. La réputation commence à 25 et chaque année rémunérée rapporte 3 points. Trois années rémunérées et 40 points permettent de négocier une augmentation de 10 %. Pour les métiers compatibles, à partir de 21 ans, investir 1 500 F d’épargne personnelle permet de s’installer à son compte. Le gain de 25 % remplace alors la hausse négociée. Les changements prennent effet l’année suivante. L’événement d’installation existant conserve ses conditions propres et ne propose pas un deuxième investissement.

En cas d’interruption, la recherche d’un emploi à temps plein peut être complétée par un remplacement à 50 % du revenu. L’autre voie, les travaux temporaires à 60 %, exclut ce remplacement. La reconversion conserve le métier pendant les études et ouvre une nouvelle progression une fois la formation achevée. Les pourcentages, seuils et situations sont des choix ludiques.

### V0.15.5 — Ma maison au fil des années

Dans **Mon logement**, une vue indicative des pièces du foyer affiche la capacité, les habitants, la location ou la propriété et les meubles et appareils acquis par le foyer. Les pièces et les objets apparaissent après réalisation des travaux ou de la commande, sans nouvelle dépense ni achat fictif. La carte postale existante change entre ambiance simple et confortable selon l’aménagement.

Sept projets supplémentaires permettent d’aménager une cuisine, un garde-manger, un coin toilette (après raccordement à l’eau), de réparer et calfeutrer les fenêtres, de meubler un salon (trois pièces minimum) et de réaliser jusqu’à deux extensions (après acquisition de la propriété). Les travaux coûtent des fonds indexés, et augmentent ou réduisent les dépenses courantes à compter de l’année suivante. Un seul projet de logement par année. Le logement et les objets restent rattachés au foyer concerné. Les dates de raccordement existantes ne changent pas. Les montants, effets et aménagements sont des conventions de jeu, la vue des pièces est indicative. La revente et le partage successoral de l’immobilier restent indisponibles.

### V0.15.6 — Des relations vivantes

Un mot d’un proche peut arriver dans Ma vie et Vie sociale. Les deux vues partagent la même réponse. Chaque personnage peut répondre à une sollicitation par année ou la laisser passer, sans prendre sur les actions de famille ou de quartier. Les effets sur les jauges sont immédiats et ceux sur l’affinité commencent l’année suivante. Accepter une demande en mariage utilise la décision sentimentale de l’année. Les conseils aux enfants améliorent une compétence sans les inscrire à une formation. L’aide financière entre frère et sœur est prélevée sur l’épargne personnelle et versée au destinataire. Les scènes sont fictives.

### V0.15.7 — Conséquences durables

Une orientation prise en 1897 peut servir en 1914 et laisser une trace en 1930 chez les enfants âgés d’au moins six ans. Les choix de correspondance, d’entraide ou de repos en 1914 peuvent renforcer cette transmission. Les conseils adressés à un enfant lui servent de nouveau cinq ans plus tard. Certaines lettres, réconciliations et aides à un parent laissent également un souvenir.

Après un don entre frère et sœur, au moins trois ans doivent passer avant une possible aide en retour. Si les deux proches sont vivants, le bénéficiaire peut prendre le relais une fois, pendant une période de guerre ou après une année éprouvante pour la personne aidante. Cette aide ponctuelle soulage la fatigue et améliore le bien-être. L’accueil temporaire d’un enfant ne modifie ni sa résidence ni son foyer.

Le détail est dans Journal, rubrique « D’une génération à l’autre ». Ma vie signale les conséquences de cette année. Les gains sont plafonnés, les effets ne sont pas rétroactifs et les délais sont des règles de jeu. Aucun métier ni aucune formation ne sont imposés à la génération suivante.

## V0.16.0–0.16.2 — Moteur de vie

- Sélection saisonnière renouvelée au fil des années, selon l’âge, le lieu, les objets, la compétence et les repères historiques. Les activités n’ont pas toutes vocation à revenir chaque année ; les répétitions récentes réduisent les gains.
- Revers ordinaires non mortels, déterministes et indépendants du choix de mortalité ; événements exceptionnels exclus de la prévision annuelle.
- Gains d’instruction, savoir-faire et bien-être progressifs, plus difficiles à haut niveau, sans réécriture du passé. Les anciennes parties adoptent les nouvelles règles à l’ouverture pour leurs prochaines décisions.
- Les scènes et coefficients sont des conventions ludiques, pas des taux historiques.

### V0.18.3 — Vie professionnelle et jeunesse
Quatre nouveaux métiers artistiques, apprentissage et travail des jeunes selon le calendrier scolaire, perfectionnement propre au métier choisi, contraste amélioré des décisions facultatives et 54 illustrations originales WebP hors connexion. Les changements sociaux et professionnels sont prospectifs ; les anciens reçus restent inchangés. Sources : SOURCES-ARTS-TRAVAIL-JEUNES.md.

### V0.19.3 — Immersion historique illustrée
Les 62 actualités annuelles ont une illustration thématique (16 nouvelles et réutilisation ciblée d’images existantes) ; elles apparaissent dans le tableau de l’année, l’actualité et le journal. Chaque rue dispose de vues photographiques par époque (16 nouvelles vues de perspective comparable, 3 cartes de transition) avec le schéma fonctionnel historique conservé. Les 32 nouvelles images WebP sont mises en cache hors ligne ; ce sont des reconstitutions originales, non des archives. Les dates, les faits documentés et les choix du moteur restent inchangés.
