# Coût de la vie en France, 1884–1945

Le jeu reconstitue deux indices annuels de référence, tous deux fixés à 100 en 1914. Les prix de chaque objet et les barèmes de chaque profession sont simulés. Leurs variations suivent plusieurs séries historiques dont les dates, les lieux, les professions et le contenu du panier diffèrent. Les raccords peuvent accentuer ou atténuer une variation annuelle.

## Construction dans docs/economie.mjs

- Avant 1914, [Jean Fourastié, 1948](https://www.numdam.org/article/JSFS_1948__89__163_0.pdf) et [tableaux NLGH, page 7](https://nlghistoire.fr/documents/NLGH%20-%20prix%20%26%20salaires%2019-20%C3%A8me%20si%C3%A8cles%20a.pdf#page=7). La moyenne 1880–1889 sert de repère pour 1884. En base 1900, les valeurs de 1910 sont 104 pour les prix et 110 pour les salaires. On les maintient jusqu’en 1914 et on ramène les séries à cette base.
- De 1915 à 1925, [Journal de la Société de statistique de Paris, 1926](https://www.numdam.org/item/JSFS_1926__67__212_0.pdf#page=5), panier parisien de 13 articles rapporté à juillet 1914. Les tableaux NLGH reprenant Dubreuil fournissent les repères de prix de 1926 et 1928, et ceux des salaires journaliers de 1920, 1924, 1926, 1928, 1930 et 1931.
- De 1929 à 1938, [NBER, série FRED M04H3BFR00PARM360NNBR](https://fred.stlouisfed.org/data/M04H3BFR00PARM360NNBR), prix de 34 articles à Paris en octobre. Pour les salaires, la moyenne 1931–1935 de Fourastié est placée en 1933. On estime 1938 à partir du repère de 1939 (1 400 en base 1900), ramené à la base du jeu puis divisé par 1,05, facteur parisien de 1939.
- De 1939 à 1945, [BLS, Monthly Labor Review, août 1947, tableau 1](https://fraser.stlouisfed.org/files/docs/publications/bls_mlr/bls_mlr_194708.pdf#page=16). Les indices d’octobre des prix et des salaires horaires ouvriers masculins qualifiés sont appliqués aux valeurs communes de 1938. La province sert d’approximation pour le village. Les prix officiels ne rendent pas compte du marché noir.

Les années intermédiaires sont interpolées linéairement. Le pouvoir d’achat de référence vaut 100 fois l’indice salarial divisé par l’indice des prix. Le panier est à composition constante. Le résultat individuel dépend aussi des choix du foyer, du métier et des événements. Les sommes sont arrondies au franc. Épargne, dettes, dons fixes et points de réserves ne sont pas indexés.

Une ancienne famille peut activer le calcul à partir de son année en cours. Les contrôles d’import utilisent la date de chaque achat et de chaque paie. Pour comparer une ancienne partie avant et après activation, exporter d’abord sa sauvegarde.
