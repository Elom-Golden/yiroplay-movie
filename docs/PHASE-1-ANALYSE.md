# Yiroplay Movie — Phase 1 : analyse et clarification

> **Livrable de la phase 1** du cahier des charges v1.0 · 21/12/2026
> Statut : ✅ **réponses reçues le 21/12/2026** — consolidées dans [`DECISIONS.md`](DECISIONS.md) ; propositions de suite dans [`PHASE-2-PROPOSITIONS.md`](PHASE-2-PROPOSITIONS.md).

**Comment répondre** : chaque question porte un identifiant (Q1, Q2…). Répondez simplement « Q7 : B » ou « Q7 : recommandation acceptée ». Les questions marquées **🔴 bloquante** doivent être tranchées avant la phase 2 (conception UI/UX) ; les **🟠** avant la phase 3 (développement) ; les **⚪** peuvent attendre la version de production.

Sommaire

1. Synthèse
2. Ressources graphiques disponibles
3. Ce que le cahier des charges tranche déjà
4. Ce qui change par rapport au cadrage initial
5. Incohérences et points de vigilance
6. Questions de clarification (par thème)
7. Récapitulatif des questions bloquantes
8. Proposition pour la suite

---

## 1. Synthèse

Le cahier des charges est solide et répond à la plupart des grandes questions du cadrage initial : **modèle économique hybride** (gratuit avec publicité + Premium + location), **trois espaces** (spectateur, producteur, administration), **socle technique** (Next.js, TypeScript, Tailwind, Framer Motion, Lucide, Vercel), et surtout un **changement de périmètre majeur** : la première version est une **démonstration Web** aux paiements et données simulés, pas une plateforme de production.

Restent à trancher **43 questions**, dont **23 bloquantes pour la conception**. Les plus structurantes :

1. **Le logo sur fond sombre** : il n'existe pas de version du logo complet lisible sur fond sombre, et le cahier des charges interdit de le recolorer (Q1).
2. **Le rôle de l'orange face au vert** : les deux couleurs ont la même luminosité, ce qui pose un problème d'accessibilité et de hiérarchie (Q5–Q7).
3. **Les visuels du catalogue fictif** : d'où viendront les affiches et les vidéos de démonstration (Q30–Q32) ?
4. **La persistance des données de la démo** : faut-il qu'une soumission faite par un producteur soit visible par un administrateur sur un autre appareil (Q34) ?
5. **Les règles d'accès croisées** : gratuit / Premium / location / publicité (Q12–Q17).
6. **Les livrables de conception** : format du PDF et nature du prototype (Q39–Q41).

---

## 2. Ressources graphiques disponibles

Inventaire du dépôt au 21/12/2026 (`YIROPLAY_MOVIE_ASSETS/`), détaillé dans [`CADRAGE.md` §1](CADRAGE.md) :

| Ressource demandée (CdC §8.1) | Présente ? | Commentaire |
|---|---|---|
| Logo officiel | ✅ | PNG haute définition + JPG CMJN (impression) |
| Variantes du logo | ✅ partiel | Symbole seul en couleur, noir, blanc ; logo complet **uniquement** en version claire (vert + gris foncé) |
| Charte graphique | ❌ | Aucun document |
| Typographies | ❌ | Analyse faite : le logotype est construit sur **Montserrat** — décision validée ([ADR 0001](adr/0001-typographie-montserrat.md)) |
| Références visuelles | ❌ | Aucune |
| Motif de marque | ✅ | JPG CMJN (pavage du symbole) |
| Fichiers vectoriels (SVG, AI, PDF) | ❌ | Indispensables pour un rendu net et les icônes d'application |

**Couleurs mesurées dans les fichiers** : Vert Yiro `#3AAA35` (C75 M0 J100 N0) · Noir Yiro `#20201E` · Blanc `#FFFFFF`.

---

## 3. Ce que le cahier des charges tranche déjà

| Décision du cadrage | Statut | Ce que dit le cahier des charges |
|---|---|---|
| D4 — Typographie | ✅ Décidé | Montserrat (piste 1), validé le 21/12/2026 |
| D5 — Modèle économique | ✅ Décidé | Hybride : gratuit avec pub (AVOD) + Premium (SVOD) + location (TVOD) |
| D6 — Marchés | 🟡 Orienté | TMoney et Flooz sont des opérateurs **togolais** → lancement probable au **Togo** (zone FCFA). Pays de démo listés (§11.2). Pays de production à confirmer (Q43). |
| D7 — Paiements | ✅ Pour la démo | Simulés. Production : TMoney, Flooz, autres Mobile Money, cartes, international, multi-devises |
| D8 — Vidéo / DRM | ✅ Pour la démo | Vidéos de test libres de droits, pas de DRM revendiqué, architecture prête pour HLS |
| D9 — Back-office | ✅ Décidé | Interface d'administration **intégrée et distincte**, plus un **espace producteur** (nouveau) |
| D10 — Langues | 🟡 Partiel | « Préférences linguistiques » prévues ; langues de l'interface à confirmer (Q38) |
| D11 — Mobile | ✅ Orienté | Android (APK de test) en phase 6, iOS et Windows à étudier ; règles des stores reconnues |
| D12 — Équipe | ✅ Pour la démo | Conception et développement réalisés par Claude, validation humaine à chaque phase |
| D1 — Nom / logo « Movie » | ❌ Ouvert | Q2 |
| D2 — Vecteurs et charte | ❌ Ouvert | Q3 |
| D3 — Logo sur fond sombre | ❌ Ouvert | Q1 |
| D13 — Rangement des fichiers de marque | ❌ Ouvert | Q4 |

**Le socle technique imposé (§10.1) est cohérent avec mes recommandations.** Une précision : *Framer Motion* s'appelle désormais **Motion** (paquet `motion`) — même bibliothèque, mêmes auteurs.

---

## 4. Ce qui change par rapport au cadrage initial

Le cadrage du 21/12 visait une plateforme de production. Le cahier des charges fixe d'abord une **démonstration**. Conséquences :

| Sujet | Cadrage initial | Proposition ajustée pour la démo |
|---|---|---|
| Structure du dépôt | Monorepo (Turborepo) dès le départ | **Une seule application Next.js** avec une séparation stricte en couches (domaine / services / interface). Passage au monorepo au moment de la phase 6 (mobile), sans réécriture, puisque la logique métier sera déjà isolée. |
| Services externes | Mux, PostgreSQL, Stripe, Algolia, Sanity… | **Aucun service payant.** Données fictives derrière des interfaces de « services » remplaçables plus tard par de vraies API. |
| Vidéo | Mux + DRM | Fichiers MP4/HLS libres de droits, lecteur compatible HLS (hls.js) |
| Paiements | Agrégateur + Stripe | Parcours simulés réalistes (TMoney, Flooz, carte), aucune donnée bancaire saisie réellement |
| Espaces | Spectateur + back-office plus tard | **Trois espaces dès la démo** : spectateur, producteur, administration |
| Liste des écrans | 131 vues (plateforme complète) | À réviser : + espace producteur (≈ 12 vues), + publicité, + location ; périmètre démo à arrêter (Q40) |

Principe d'architecture retenu : chaque fonction (catalogue, accès, location, abonnement, publicité, soumission, validation) est écrite **une fois**, sous forme de règles TypeScript indépendantes de l'interface. L'application Web les utilise aujourd'hui ; une API puis l'application Android les réutiliseront demain (CdC §10.3).

---

## 5. Incohérences et points de vigilance

### 5.1 Identité visuelle

1. **Logo sur fond sombre impossible sans recoloration.** Le mot « Play » du logo est gris très foncé (`#20201E`) : posé sur une interface sombre, son contraste est de 1,2:1, il disparaît. Or le CdC §8.1 interdit de recolorer le logo. Il faut une **version négative officielle** ou une autorisation explicite (Q1).
2. **Le nom « Yiroplay Movie » n'apparaît pas dans le logo**, qui indique « YiroPlay » (Q2).
3. **Orange et vert ont la même luminosité.** Mesures :

| Combinaison | Contraste | Conséquence |
|---|---|---|
| Orange (`#F26B1D` à `#FF8A1F`) vs vert `#3AAA35` | **1,0 à 1,3:1** | Indiscernables pour une partie des personnes daltoniennes (deutéranopie, ≈ 8 % des hommes) ; ne jamais coder une information par la seule différence orange/vert |
| Texte **blanc** sur orange | 2,4 à 3,1:1 | ❌ Illisible pour un texte courant → libellés **noirs** sur orange |
| Texte **noir** sur orange | 6,5 à 8,4:1 | ✅ |
| Orange sur fond sombre `#0E0E0D` | 6,3 à 8,2:1 | ✅ Lisible comme texte ou icône |
| Texte blanc sur vert | 3,0:1 | ❌ → libellés noirs sur vert également |

4. **Orange, blanc, vert = drapeau de la Côte d'Ivoire** (et du Niger). Une interface où ces trois couleurs dominent côte à côte peut être perçue comme ivoirienne par un public panafricain. Risque faible mais réel : il se maîtrise par les proportions (noir dominant, vert identitaire, orange ponctuel) (Q6).
5. **« Ne pas créer une interface uniformément noire » (CdC §8.3)** : d'accord. Je proposerai une profondeur par **surfaces** (noirs chauds étagés), **lumières** (halos vert/orange issus des affiches), **dégradés** maîtrisés et le **motif** de marque, plutôt que de grandes surfaces colorées.

### 5.2 Fonctionnel

6. **« Mes favoris » et « Ma liste »** apparaissent tous deux (§3.1, §5.6) : deux fonctions distinctes ou doublon (Q18) ?
7. **Taxonomie qui se chevauche** (§5.2) : « Films » et « Longs-métrages » désignent souvent la même chose ; « Documentaires » peut être court ou long ; « Originales » et « Exclusifs » sont des labels, pas des types. Proposition : **Type** (film, série, documentaire) × **Format** (court, long) × **Label** (Original Yiroplay, Exclusivité) (Q19).
8. **Premium « ne donne pas accès à tout »** : il faut une règle d'accès écrite pour chaque combinaison (gratuit, Premium, location, contenu Premium avec publicité…) avant de concevoir les boutons de la fiche film (Q12–Q15).
9. **Location : « date de début d'accès »** — l'accès commence-t-il au paiement ou au premier visionnage ? Les plateformes utilisent généralement deux délais : X jours pour commencer, puis Y heures une fois commencé (Q16).
10. **Publicité** : l'administration gère des « campagnes », mais aucun espace annonceur n'est prévu. Qui crée les campagnes ? (Q17).
11. **Soumission de fichiers vidéo par les producteurs** : sur Vercel, l'envoi direct de gros fichiers n'est pas possible sans service de stockage externe. Pour la démo, le dépôt sera **simulé** ou se fera **par lien** (Q22).
12. **Données partagées entre rôles** : pour qu'un administrateur valide une production soumise par un producteur, les deux doivent voir les mêmes données. Si les données restent dans le navigateur, cela ne fonctionne que sur **le même appareil** (Q34).
13. **Profils multiples et contrôle parental** : absents du CdC alors que la classification par âge est prévue. À confirmer comme hors périmètre de la démo (Q20).
14. **Statistiques et revenus des producteurs** : la règle de partage des revenus (location, Premium, publicité) n'est pas définie. Pour la démo, les montants seront **fictifs et signalés comme tels** (CdC §11.3) ; pour la production, il faudra un modèle (Q26).

### 5.3 Livrables

15. **Le PDF et le prototype** : je produis les maquettes sous forme de **pages Web haute fidélité** exportées en PDF (et non dans Figma). Avantage : le prototype et le futur code partagent le même rendu. Si vous attendez des fichiers Figma, il faut le dire maintenant (Q39).
16. **Démonstration publique et marque réelle** : une URL publique utilisant le nom et le logo Yiroplay avec des données fictives doit être clairement signalée comme **démonstration** (bandeau, non-indexation par les moteurs de recherche) pour ne pas être prise pour un service réel (Q36).

---

## 6. Questions de clarification

### A. Identité visuelle et marque

**Q1 🔴 — Logo sur fond sombre.** Le logo complet n'existe qu'en version claire.
- A. Vous fournissez une version négative officielle (« iroPlay » en blanc, symbole vert + blanc).
- B. Vous m'autorisez à utiliser, sur fond sombre, le **symbole blanc officiel** + le mot-symbole en blanc, sans autre modification.
- C. Sur fond sombre, on n'utilise que le **symbole** (vert ou blanc), jamais le logo complet.
- *Recommandation : A ; à défaut B, validé par le designer de la marque.*

**Q2 🔴 — Nom affiché.** Le logo dit « YiroPlay ». Le produit s'appelle-t-il « Yiroplay Movie » ?
- A. Oui : il faut un logo officiel « YiroPlay Movie » (à fournir).
- B. Oui, mais « Movie » s'ajoute en texte (Montserrat Light, capitales espacées) à côté du logo, selon une règle que je propose.
- C. Non : la plateforme s'affiche simplement « YiroPlay ».
- *Sous-question : YiroPlay est-il une marque mère avec d'autres services (musique, TV…) ? Cela change la façon de présenter « Movie ».*
- *Recommandation : B pour la démo, A pour la production.*

**Q3 🔴 — Fichiers sources.** Pouvez-vous déposer les fichiers vectoriels (SVG, AI ou PDF) du logo et du symbole, et la charte graphique si elle existe ? *Sans vecteurs, je vectoriserai le symbole à partir du PNG haute définition pour un usage interne à la démo — à valider.*

**Q4 🟠 — Rangement des fichiers de marque.** M'autorisez-vous à créer des copies renommées et rognées (ex. `logo-full-color.png`, `symbol-white.svg`) en conservant les originaux intacts ? *Recommandation : oui.*

**Q5 🔴 — Rôle de l'orange.** Les deux couleurs ne peuvent pas jouer le même rôle.
- A. **Vert = identité** (logo, éléments de marque, progression, états « acquis » : Premium actif, film loué) · **Orange = action** (boutons principaux, éléments interactifs, sélection, mise en évidence).
- B. **Vert = action** · **Orange = accent** (badges, nouveautés, promotions, alertes douces).
- C. Orange réservé à un univers précis (offre Premium, ou location, ou contenus Originaux).
- *Recommandation : A — conforme à votre §8.2 (l'orange pour « les boutons d'action, les éléments interactifs, les états actifs »), et le vert garde sa force de signature.*

**Q6 🔴 — Proportions des couleurs.** Validez-vous le principe : **noir dominant (≈ 80 %)**, blanc pour le texte, vert identitaire ponctuel, orange pour l'action uniquement, jamais orange et vert côte à côte en aplats égaux ? *Je proposerai deux ou trois nuances d'orange (entre `#F26B1D` et `#FF8A1F`) dans la palette à valider en phase 2.*

**Q7 🟠 — Accessibilité des couleurs.** Validez-vous la règle : **texte noir sur boutons vert ou orange** (le blanc y est illisible), et aucune information signalée par la seule couleur (toujours accompagnée d'une icône ou d'un mot) ? *Recommandation : oui.*

**Q8 🔴 — Références visuelles.** Avez-vous des plateformes, films, affiches, magazines ou marques dont l'ambiance vous parle (ou au contraire à éviter) ? À défaut, je proposerai un moodboard de deux pistes.

**Q9 🔴 — Direction artistique.** Le cadrage proposait « La salle obscure » : noir de salle de cinéma, les images des films comme source de lumière, le trait segmenté du logo comme langage graphique (cadres coupés, barre de progression segmentée, transitions en coupe franche), le motif de marque en texture. Cette orientation vous convient-elle comme base des pistes de la phase 2 ?

**Q10 ⚪ — Mode clair.** L'application est-elle exclusivement sombre, ou faut-il prévoir un mode clair (pour l'espace producteur et l'administration par exemple) ? *Recommandation : sombre pour l'espace spectateur ; espaces producteur et administration sombres aussi pour la démo, mode clair plus tard si demandé.*

### B. Modèle économique et règles d'accès

**Q11 🔴 — Visiteur non connecté.** Un visiteur sans compte peut-il :
- parcourir le catalogue ? *(recommandé : oui)*
- regarder les bandes-annonces ? *(recommandé : oui)*
- regarder un contenu gratuit avec publicité ? *(recommandé : non, compte gratuit requis — permet l'historique et la reprise)*

**Q12 🔴 — Matrice d'accès.** Validez-vous cette matrice (proposition) ?

| Contenu | Compte gratuit | Premium | Location |
|---|---|---|---|
| **Gratuit** | ✅ avec publicité | ✅ sans publicité | — |
| **Premium** | 🔒 « Passer à Premium » | ✅ sans publicité | — |
| **Location uniquement** | 🔒 « Louer » | 🔒 « Louer » (tarif réduit ? Q14) | ✅ pendant la durée |
| **Premium ou location** (choix du producteur) | « Louer » ou « Passer à Premium » | ✅ | ✅ |

**Q13 🔴 — Publicité et Premium.** Le CdC dit « suppression des publicités sur les contenus **éligibles** ». Existe-t-il des contenus où un abonné Premium voit quand même de la publicité ? *Recommandation : non, jamais de publicité pour un abonné Premium — c'est l'argument de vente le plus clair.*

**Q14 🟠 — Location et Premium.** Un abonné Premium bénéficie-t-il d'une réduction sur les locations ? *Recommandation : oui, une réduction affichée (ex. −20 %), argument de conversion.*

**Q15 🟠 — Formules Premium.** Une seule formule ou plusieurs (mensuelle, hebdomadaire, annuelle) ? Prix de démonstration ? *Une formule hebdomadaire est courante en Afrique de l'Ouest (paiement Mobile Money par petits montants). Je peux proposer des prix fictifs en FCFA si vous le souhaitez.*

**Q16 🔴 — Durée de location.** Quel fonctionnement ?
- A. Accès de X heures à partir du paiement.
- B. X jours pour commencer, puis Y heures à partir du premier visionnage (ex. 30 jours / 48 h).
- *Recommandation : B, configurable par film par l'administration.*

**Q17 🟠 — Publicité.**
- Fréquence des publicités : une pré-roll, et des mid-rolls toutes les X minutes ?
- Possibilité de passer la publicité après 5 secondes ?
- Qui crée les campagnes : uniquement l'administration (recommandé pour la démo) ou un futur espace annonceur ?
- Pour la démo, les publicités seront des **spots fictifs** (marques inventées ou auto-promotion Yiroplay). D'accord ?

### C. Expérience spectateur

**Q18 🔴 — Favoris et Ma liste.**
- A. Deux fonctions : « Ma liste » = à regarder plus tard ; « Favoris » = œuvres aimées (avec un cœur).
- B. Une seule fonction « Ma liste ».
- *Recommandation : A seulement si les favoris servent aux recommandations ; sinon B, plus simple.*

**Q19 🔴 — Taxonomie.** Validez-vous **Type** (film, série, documentaire) × **Format** (court, long) × **Labels** (Original Yiroplay, Exclusivité) × **Genres** (vos 10 genres) ? Faut-il ajouter des genres très présents dans le cinéma africain : **Drame familial, Fantastique / surnaturel, Société, Musique** ?

**Q20 🔴 — Profils et contrôle parental.** Hors périmètre de la démo ? *Recommandation : hors démo, mais architecture prévue (un compte = un profil pour l'instant).*

**Q21 🟠 — Interactions sociales.** Les spectateurs peuvent-ils noter les œuvres (pouce, étoiles) ou laisser des commentaires ? *Recommandation : notation simple (j'aime / j'adore), pas de commentaires (modération nécessaire).*

### D. Espace producteur

**Q22 🔴 — Dépôt de la vidéo dans la démo.**
- A. Envoi simulé : barre de progression réaliste, aucun fichier réellement stocké.
- B. Lien vers un fichier hébergé ailleurs (URL).
- C. Envoi réel (nécessite un service de stockage, hors périmètre gratuit).
- *Recommandation : A pour la vidéo, envoi réel de l'affiche (fichier léger) si la persistance partagée est retenue (Q34).*

**Q23 🔴 — Création des comptes producteurs.**
- A. Inscription libre, puis validation du compte par l'administration (justificatifs ?).
- B. Sur invitation uniquement.
- *Recommandation : A, avec statut « compte en attente de validation ».*

**Q24 🟠 — Une structure, plusieurs utilisateurs ?** Une société de production peut-elle avoir plusieurs membres (producteur, assistant…) ? *Recommandation : un seul utilisateur par compte producteur dans la démo.*

**Q25 🔴 — Soumission de séries.** Le producteur saisit-il lui-même saisons et épisodes, ou soumet-il la série et l'administration structure les épisodes ? *Recommandation : le producteur saisit saisons et épisodes (formulaire par étapes).*

**Q26 ⚪ — Partage des revenus (production).** Quel modèle : pourcentage par location, part d'un fonds Premium au prorata des minutes vues, part des recettes publicitaires ? Fréquence des reversements ? *Pour la démo, chiffres fictifs avec la mention « estimation de démonstration ».*

**Q27 🟠 — Échanges avec l'administration.** Lors d'un refus, l'administration doit-elle indiquer un motif ? Le producteur peut-il corriger et resoumettre ? *Recommandation : oui aux deux, avec un historique des échanges sur chaque production.*

### E. Administration

**Q28 🟠 — Rôles internes.** Un seul niveau administrateur, ou plusieurs (super-admin, modérateur de contenus, gestionnaire financier) ? *Recommandation : un seul rôle dans la démo, architecture prévue pour plusieurs.*

**Q29 🟠 — Restrictions géographiques dans la démo.** Comment les montrer ? *Recommandation : un sélecteur « pays du visiteur (simulation) » dans les paramètres de démo, pour montrer un contenu indisponible dans un pays.*

### F. Données de démonstration et contenus

**Q30 🔴 — Affiches et visuels.** Le catalogue fictif doit avoir des « affiches de qualité ». Origine ?
- A. Images générées par IA (personnages fictifs), signalées comme telles.
- B. Photos libres de droits (Unsplash, Pexels…) de photographes et sujets africains, retravaillées en affiches.
- C. Visuels fournis par Yiroplay ou par des producteurs partenaires, avec leur accord.
- D. Affiches typographiques et graphiques, sans photographie de personnes.
- *Recommandation : C si vous avez des partenaires ; sinon B, complété par D. Attention : aucun visage d'acteur réel sans autorisation.*

**Q31 🔴 — Vidéos de démonstration.** Disposez-vous d'extraits ou de bandes-annonces africaines **autorisés** pour la démo ? À défaut, les films libres (ex. productions de la Blender Foundation sous licence Creative Commons) fonctionnent techniquement mais ne sont **pas africains**, ce qui affaiblit la démonstration.

**Q32 🟠 — Volume du catalogue.** Combien d'œuvres fictives ? *Recommandation : 40 à 60 œuvres (dont 6 à 8 séries) réparties sur les 7 pays listés, assez pour des rangées crédibles.*

**Q33 🟠 — Langues des œuvres.** Les œuvres fictives doivent-elles mettre en avant des langues africaines (éwé, mina, yoruba, twi, wolof, bambara, haoussa, zoulou…) ? *Recommandation : oui, c'est un marqueur fort de différenciation.*

### G. Démonstration : technique et diffusion

**Q34 🔴 — Persistance des données.**
- A. **Locale** (stockée dans le navigateur) : gratuite, sans donnée personnelle, mais chaque testeur a ses propres données ; le parcours producteur → administrateur ne fonctionne que **sur le même appareil** (avec un sélecteur de rôle).
- B. **Partagée** (petite base de données gratuite, type Supabase ou Neon) : un producteur soumet sur son téléphone, l'administrateur valide sur son ordinateur. Nécessite une base hébergée et une remise à zéro régulière.
- *Recommandation : A pour la démo de présentation, avec un bouton « réinitialiser la démo » ; B si vous comptez faire tester par de vrais producteurs à distance.*

**Q35 🔴 — Comptes de démonstration.** Validez-vous des **comptes prêts à l'emploi** (spectateur gratuit, spectateur Premium, producteur, administrateur) accessibles en un clic depuis l'écran de connexion, en plus de l'inscription simulée ? *Recommandation : oui, indispensable pour que des personnes extérieures testent les trois espaces.*

**Q36 🟠 — Accès à la démo publique.**
- A. Totalement publique, avec bandeau « Démonstration » et non-indexation par les moteurs de recherche.
- B. Protégée par un mot de passe partagé.
- *Recommandation : B pendant la conception, A au moment de la présentation.*

**Q37 ⚪ — Nom de domaine.** Possédez-vous un domaine (ex. yiroplay.com) à relier à Vercel, ou l'adresse `….vercel.app` suffit-elle pour la démo ?

**Q38 🟠 — Langues de l'interface.** Français seul pour la démo, ou français + anglais (Nigeria, Ghana, Afrique du Sud sont anglophones) ? *Recommandation : français pour la démo, architecture prête pour l'anglais.*

### H. Livrables de conception (phase 2)

**Q39 🔴 — Outil de conception.** Les maquettes seront réalisées en pages Web haute fidélité, exportées en PDF, et le prototype sera navigable dans le navigateur. Avez-vous besoin de fichiers **Figma** en plus ? *Je ne peux pas produire de fichiers Figma natifs.*

**Q40 🔴 — Périmètre du PDF.** La liste complète comprend plus de 140 vues. Proposition pour le PDF : **≈ 30 écrans clés** déclinés en smartphone / tablette / ordinateur (spectateur ≈ 18, producteur ≈ 6, administration ≈ 6), plus les composants, états (chargement, vide, erreur) et parcours. Cela vous convient-il ? Format : paysage 16:9, en français ?

**Q41 🟠 — Prototype.** Le prototype doit-il être hébergé (lien Vercel de prévisualisation, protégé) ou suffit-il de le livrer dans le dépôt ?

**Q42 ⚪ — Mobile (phase 6).** Trois approches possibles pour l'APK Android : application Web installable empaquetée (la plus rapide, réutilise 100 % de l'interface), Capacitor (Web + accès natif), ou React Native / Expo (natif, réutilise la logique métier). Pas de décision nécessaire maintenant : l'architecture en couches garde les trois options ouvertes.

### I. Version de production

**Q43 🟠 — Pays de lancement et devises.** TMoney et Flooz indiquent un lancement au **Togo**. La démo affichera-t-elle les prix en **FCFA (XOF)** uniquement ? Pour la production : quels pays après le Togo, et faut-il afficher d'autres devises (naira, cedi, rand, euro pour la diaspora) ? *Recommandation : FCFA seul pour la démo, architecture multi-devises prévue.*

---

## 7. Récapitulatif des questions bloquantes pour la phase 2

| # | Sujet | Ma recommandation |
|---|---|---|
| Q1 | Logo sur fond sombre | Version négative officielle |
| Q2 | « YiroPlay » vs « Yiroplay Movie » | « Movie » en texte à côté du logo pour la démo |
| Q3 | Vecteurs et charte | À fournir ; sinon vectorisation interne |
| Q5 | Rôle de l'orange | Vert = identité, orange = action |
| Q6 | Proportions des couleurs | Noir dominant, orange ponctuel |
| Q8 | Références visuelles | Moodboard proposé si aucune |
| Q9 | Direction artistique | « La salle obscure » comme base |
| Q11 | Visiteur non connecté | Catalogue et bandes-annonces libres, lecture avec compte |
| Q12 | Matrice d'accès | Tableau proposé |
| Q13 | Publicité pour Premium | Jamais |
| Q16 | Durée de location | 30 jours pour commencer / 48 h ensuite |
| Q18 | Favoris vs Ma liste | Fusion sauf besoin de recommandations |
| Q19 | Taxonomie | Type × format × label × genre |
| Q20 | Profils / contrôle parental | Hors démo |
| Q22 | Dépôt vidéo producteur | Envoi simulé |
| Q23 | Comptes producteurs | Inscription + validation |
| Q25 | Séries côté producteur | Saisie des épisodes par le producteur |
| Q30 | Origine des affiches | Partenaires, sinon photos libres + graphisme |
| Q31 | Vidéos de démonstration | Extraits africains autorisés si possible |
| Q34 | Persistance des données | Locale + réinitialisation |
| Q35 | Comptes de démonstration | Oui, un par rôle |
| Q39 | Outil de conception | Pages Web → PDF |
| Q40 | Périmètre du PDF | ≈ 30 écrans × 3 formats |

*Raccourci possible : « toutes les recommandations sont acceptées, sauf Q… ». Les points Q1, Q3, Q8, Q30 et Q31 dépendent de ressources que vous seul pouvez fournir.*

---

## 8. Proposition pour la suite

1. **Vous** : réponses aux questions (au minimum les bloquantes) et dépôt des ressources disponibles (vecteurs, logo négatif, références, éventuels visuels et extraits autorisés).
2. **Moi** : mise à jour du cadrage, de la liste des écrans et des règles d'accès selon vos réponses ; consignation de chaque décision structurante dans `docs/adr/`.
3. **Phase 2**, après votre accord explicite : palette complète (dont l'orange) et direction artistique à valider **avant** de produire le PDF et le prototype.
