# Caméléo

**La fiche produit qui s'adapte à vous.**

Projet réalisé pour la Nuit de l'Info 2026 · Défi Decathlon « Description Produit Caméléon ».

> Une fiche produit qui **change de forme, de ton et de fonctionnalités selon le produit**,
> puis selon **le lecteur** (niveau de pratique, besoins d'accessibilité).
> Une chaussette ne se vend pas comme un vélo gravel à 1 150 € : la page le sait toute seule.

Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · lucide-react. Aucune base de données : tout part des fichiers JSON.

---

## Sommaire

1. [Le défi et notre réponse](#1-le-défi-et-notre-réponse)
2. [Installation](#2-installation)
3. [L'algorithme de profil](#3-lalgorithme-de-profil)
4. [Fonctionnalités par niveau](#4-fonctionnalités-par-niveau)
5. [Ajouter un produit](#5-ajouter-un-produit)
6. [Données réelles et données simulées](#6-données-réelles-et-données-simulées)
7. [Architecture du code](#7-architecture-du-code)
8. [Qualité et vérifications](#8-qualité-et-vérifications)

---

## 1. Le défi et notre réponse

**Le défi** : une fiche produit unique ne convient ni à l'achat d'impulsion (chaussettes à 4 €) ni à l'achat réfléchi (vélo, montre GPS). Il faut une description qui s'adapte au produit.

**Notre réponse, en 4 couches :**

| Niveau | La page s'adapte à… | Comment |
| --- | --- | --- |
| 1 | **la nature du produit** | Un score calculé depuis les données choisit l'un des 3 gabarits : *Achat express*, *Polyvalent*, *Fiche experte* (mise en page, ton, typographie, couleurs). |
| 2 | **l'usage** | Guide des tailles intelligent, mise en situation terrain, accessoires expliqués, seconde vie, lots, atelier… activés seulement quand les données le permettent. |
| 3 | **les besoins du visiteur** | Lecture épurée, lecture vocale, taille du texte, interlignage, police pour la dyslexie, réduction des animations. |
| 4 | **le niveau du lecteur** | L'IA réécrit la description (Débutant / Intermédiaire / Expert) et analyse les avis par thème, **sans jamais inventer**. |

**Principe directeur : aucune donnée inventée.** Ce qui est simulé (avis détaillés, lots supplémentaires, atelier…) est rangé à part dans `data/enrichment/` et signalé à l'écran.

---

## 2. Installation

Prérequis : Node.js 20 ou plus.

```bash
npm install
npm run dev          # http://localhost:3000
```

Version de production :

```bash
npm run build
npm start
```

Contrôle du code : `npm run lint`.

### Activer l'IA (facultatif)

Sans configuration, **l'application fonctionne entièrement** : les textes adaptés sont générés depuis les JSON, sans IA.

Pour brancher un modèle, copier `.env.example` en `.env.local` puis renseigner les 3 variables :

```bash
cp .env.example .env.local
```

```ini
LLM_URL=https://api.openai.com/v1    # toute API compatible OpenAI (POST {LLM_URL}/chat/completions)
LLM_API_KEY=sk-...
LLM_MODEL=nom-du-modele
```

- La clé n'est lue que côté serveur (`lib/ai/llm.ts`), jamais envoyée au navigateur. Ne pas utiliser de préfixe `NEXT_PUBLIC_`.
- `.env.local` est ignoré par git : ne jamais le committer.
- Redémarrer `npm run dev` après modification.

---

## 3. L'algorithme de profil

Fichier : `lib/profile.ts`. **Le gabarit n'est jamais choisi d'après le nom ou l'URL du produit**, uniquement d'après des signaux présents dans ses données :

| Signal (lu dans le JSON) | Points |
| --- | --- |
| Prix < 30 € | 0 |
| Prix 30 – 149 € | +1 |
| Prix 150 – 599 € | +2 |
| Prix ≥ 600 € | +3 |
| 3 à 7 blocs techniques (`functionalities`) | +1 |
| 8 blocs techniques ou plus | +2 |
| Tableau de dimensions par taille détecté (géométrie) | +2 |
| Notice d'utilisation fournie | +1 |
| Niveau de pratique « confirmé » / « expert » | +1 |
| Niveau de pratique « débutant » uniquement | −1 |
| Vendu en lot (plusieurs unités) | −1 |

| Score | Profil | Gabarit | Ton |
| --- | --- | --- | --- |
| ≤ 0 | `quick` | Achat express (`QuickBuyTemplate`) | Tutoiement, fun, achat en 1 clic, sélecteur de lot |
| 1 à 4 | `mid` | Polyvalent (`MidTemplate`) | Vouvoiement, atouts, détails, caractéristiques |
| ≥ 5 | `technical` | Fiche experte (`TechnicalTemplate`) | Sombre, technique, configurateur, onglets, géométrie |

- Chaque point est accompagné d'une **raison lisible**. Le bloc « Pourquoi cette page a cette forme ? » affiche le calcul sur chaque fiche.
- Dans le catalogue, le score devient un indicateur « Complexité : ●●○○○ » avec une infobulle explicative.
- `components/templates/TemplateSwitcher.tsx` associe chaque profil à son gabarit. Pour ajouter un gabarit : une entrée dans ce registre et une valeur de seuil.

Répartition actuelle des 22 produits : **8 express**, **10 polyvalents**, **4 techniques** (vélo gravel, vélo d'appartement, montre GPS, combinaison néoprène).

---

## 4. Fonctionnalités par niveau

### Niveau 1 — Trois gabarits caméléon

- 3 mises en page complètes, chacune avec son thème visuel (`[data-profile="quick|mid|technical"]` dans `app/globals.css`), son ton et son libellé d'achat :
  - **Simple & malin** : vert néon, formes très rondes, petites animations joyeuses, gros bouton ;
  - **Polyvalent** : bleu électrique, équilibré ;
  - **Technique** : ambiance « laboratoire » (grille fine en fond, chiffres en monospace, tableaux à lignes lumineuses, accent orange).
- Galerie avec zoom et visionneuse plein écran, choix du coloris et de la taille, prix et remise, barre d'achat fixe sur mobile.
- Explication du profil sur chaque fiche (transparence pour le visiteur et le jury).

### Niveau 2 — Fonctionnalités intelligentes (activées selon les données)

| Fonctionnalité | Composant | Condition d'affichage |
| --- | --- | --- |
| Guide des tailles : pointure **ou** morphologie, raisonnement affiché, taille appliquée en un clic | `SmartSizeGuide` | Le produit a des tailles exploitables |
| Tableau de géométrie par taille, colonne choisie surlignée | `GeometryTable` | Tableau détecté dans les textes du JSON |
| Mise en situation terrain (petit décor animé + phrases officielles utiles sur ce terrain) | `FieldScene` | Toujours, terrains déduits du sport |
| Accessoires recommandés, chacun avec la raison de sa présence | `AccessoryReco` | Règles dans `lib/accessories.ts` |
| Seconde vie : réparabilité, pièces détachées, estimation de reprise (formule affichée), fin de vie | `SecondLife` | Toujours |
| Indice de résistance expliqué par critères | `DurabilityBadge` | Gabarits express et polyvalent |
| Choix du lot (1 / 3 / 5) avec prix dégressif | `PackSelector` | Produit vendu en lot |
| Disponibilité de l'atelier (montage, entretien) | `WorkshopAvailability` | Services connus pour la catégorie |

S'y ajoutent :
- un **catalogue** : recherche, filtres dans l'URL, tri, pages par sport, produits similaires ;
- un **panier** : tiroir latéral, sauvegardé dans le navigateur, aucun paiement réel ;
- un **mode clair** (le mode sombre est le mode par défaut) et une page 404 originale.

**Direction artistique « Stade de nuit »** : fond très sombre (#070B14 → #0E1526) avec halos lumineux flous, cartes en verre (fond translucide, flou d'arrière-plan, rayon 20 px), accent vert néon #C6FF3D, accent secondaire bleu électrique #3D7BFF, photos produit posées dans une « vitrine » claire (#F1F3F6). Polices : Bricolage Grotesque (titres), Inter (texte), JetBrains Mono (chiffres). Animations Framer Motion (paquet `motion`) : apparition au défilement, transitions de page ; toutes coupées avec `prefers-reduced-motion`, l'option « réduire les animations » ou la lecture épurée. Interface sans emoji : icônes lucide-react uniquement.

### Niveau 3 — Accessibilité

Barre d'accessibilité (icône dans l'en-tête, raccourci **Alt + Maj + A**) :

- **Lecture épurée** : masque les blocs secondaires (`data-secondary`), coupe animations, ombres et effets. Un bandeau permet de tout réafficher.
- **Lecture vocale** de la fiche, en français, avec lecture / pause / arrêt et 3 vitesses. Le texte lu est construit à partir des données (`lib/readAloud.ts`).
- **Taille du texte** de 100 à 150 %, **interlignage** sur 3 niveaux, **police OpenDyslexic** (chargée seulement si activée).
- **Réduction des animations**, en plus de `prefers-reduced-motion`, toujours respecté.

Les préférences sont sauvegardées dans le navigateur et appliquées avant l'affichage, sans clignotement.

Côté code :
- structure HTML sémantique et lien « Aller au contenu » ;
- tout est utilisable au clavier et le focus reste visible ;
- dialogues natifs ; contrastes conformes AA en clair comme en sombre.

### Niveau 4 — IA contextuelle

L'IA **transforme le contenu de la page elle-même** : ce n'est pas un chatbot.

- **Sélecteur Débutant / Intermédiaire / Expert** (`components/ai/LevelSwitch.tsx`).
  - Le niveau par défaut suit le gabarit : express → Débutant, polyvalent → Intermédiaire, technique → Expert.
  - Le choix est mémorisé et partagé par la description et les avis.
- **Description adaptative** (`AdaptiveDescription` → `POST /api/adapt`) :
  - Débutant : bénéfices concrets, sans jargon ;
  - Intermédiaire : l'essentiel ;
  - Expert : fiche technique structurée par rubriques.
- **Avis intelligents** (`SmartReviews` → `POST /api/reviews`) :
  - thèmes (confort, solidité, taille, prix, facilité, performance) avec le pourcentage d'avis concernés et leur tonalité ;
  - points forts / points faibles ;
  - avis mis en avant pour le niveau choisi, avec « Pourquoi cet avis ? ».
- **Réactivité** : le texte de repli s'affiche immédiatement, puis la version IA le remplace dès qu'elle arrive. Un badge indique toujours l'origine du texte.

**Garde-fous :**

| Risque | Protection |
| --- | --- |
| Clé exposée | Appels uniquement côté serveur. Le navigateur n'envoie que `{ slug, level }` et le serveur relit lui-même la fiche. |
| Invention | Prompt système : « N'invente aucune caractéristique absente des données fournies. » Une vérification automatique écarte toute réponse contenant un nombre absent de la fiche ; le texte de repli s'affiche alors avec l'explication. |
| Pourcentages faux | Calculés par notre code à partir des identifiants d'avis renvoyés. Les identifiants et les thèmes inconnus sont filtrés. |
| Injection via un avis | Les avis sont transmis comme données (balises `<donnees>`) et seule une réponse JSON est acceptée. |
| Panne ou lenteur | Délai maximal de 20 s et réponse JSON validée ; sinon, texte de repli. |
| Coût | Cache serveur par produit + niveau (6 h), requêtes identiques mutualisées, limite de 60 requêtes par minute et par adresse, cache dans le navigateur. |

---

## 5. Ajouter un produit

1. Déposer `data/products/<slug>.json` au format des fiches Decathlon (`webLabel`, `brandLabel`, `sports`, `models[].skus[].price`, `models[].medias.images.product[].url`, `functionalities`, `attributes`…). Le nom du fichier devient l'URL `/produits/<slug>` (minuscules, chiffres et tirets).
2. **C'est tout.** Le profil, le gabarit, le sport, la catégorie, les filtres, les badges, les produits similaires, le texte de repli et les fonctionnalités du niveau 2 sont calculés automatiquement.
3. Si son sport n'appartient à aucun univers existant, l'ajouter au champ `sports` d'un univers dans `data/catalog/sports.json`.
4. Images : uniquement des URL réelles de `contents.mediadecathlon.com`, seul domaine autorisé dans `next.config.ts`.
5. Facultatif, et **toujours signalé comme simulé** : des avis détaillés dans `data/enrichment/reviews.json` (clé = slug), des lots dans `packs.json`, des services d'atelier dans `workshop.json`.
6. Vérifier avec `npm run build` : la page est générée de façon statique.

---

## 6. Données réelles et données simulées

| Source | Statut |
| --- | --- |
| `data/products/chaussettes.json`, `velo.json` | Fiches officielles fournies par le défi |
| 20 autres fiches de `data/products/` | Nom, marque, prix, note, nombre d'avis, photos et lien **réels** (relevés sur decathlon.fr le 03/12/2026). Textes, caractéristiques et tailles **simulés** : champ `_demo`, message affiché sur la page. |
| Avis détaillés | **Simulés** (3 par produit), signalés sous la note réelle |
| `data/enrichment/` | **Simulé** : lots supplémentaires, atelier, accessoires, avis. Voir `data/enrichment/README.md`. |

Aucune photo n'est inventée : toutes les URL ont été vérifiées (réponse HTTP 200).

---

## 7. Architecture du code

```
app/
  page.tsx                   Accueil
  produits/page.tsx          Catalogue (filtres dans l'URL)
  produits/[slug]/page.tsx   Fiche caméléon (statique)
  sports/[sport]/page.tsx    Univers sportif
  api/adapt/route.ts         Niveau 4 : description adaptée (POST)
  api/reviews/route.ts       Niveau 4 : analyse des avis (POST)
  globals.css                Design system (jetons clair/sombre, thèmes par profil)
components/
  templates/                 Les 3 gabarits + TemplateSwitcher
  blocks/                    Briques de fiche (galerie, tailles, terrain, seconde vie…)
  ai/                        LevelSwitch, AdaptiveDescription, SmartReviews
  a11y/                      Barre d'accessibilité, lecture vocale
  catalog/ cart/ layout/ ui/
lib/
  products.ts                Lecture et normalisation des JSON
  profile.ts                 Algorithme de profil
  ai/                        types, facts (données envoyées au modèle), fallback (repli),
                             llm (appel serveur), adapt, reviews, cache, request
  userPrefs.ts               Préférences d'accessibilité et niveau de lecture
data/
  products/  catalog/  enrichment/
```

---

## 8. Qualité et vérifications

- `npm run build` et `npm run lint` passent sans erreur.
- Accessibilité : audits axe-core (WCAG 2.0 / 2.1 / 2.2, niveaux A et AA) sur toutes les pages types, en clair et en sombre, avec les préférences actives et pour chaque niveau de lecture : **0 violation**.
- Niveau 4 testé dans les deux modes :
  - **sans clé** : texte de repli ;
  - **avec un serveur IA simulé** : réponse valide acceptée, réponse avec chiffre inventé rejetée, identifiants d'avis invalides filtrés, limite de requêtes, cache.
- Responsive vérifié de 375 px à 1 440 px, sans débordement horizontal.
- Captures de contrôle reproductibles : `node scripts/captures.mjs <dossier>` (Playwright + Microsoft Edge, serveur lancé sur le port 3000). Comparaison avant / après la refonte « Stade de nuit » dans `audit/avant/` et `audit/apres/`.
- Audit QA complet et reproductible : `node scripts/qa.mjs` (36 vérifications : fonctionnalités, clavier, axe-core, API, catalogue, responsive). Résultats dans `audit/qa/resultats.json`, captures dans `audit/qa/`.

### Identité du site

- Nom : **Caméléo** ; slogan : « La fiche produit qui s'adapte à vous. » Le site n'utilise ni le nom ni le logo Decathlon comme identité.
- Logo original en SVG (`components/layout/Logo.tsx`) : un caméléon stylisé sur une tuile en dégradé neon → bleu → orange, les trois couleurs des gabarits. Favicon assorti : `app/icon.svg`.
- Onglets : « Nom du produit · Caméléo » ; description et Open Graph renseignés pour l'accueil, le catalogue, les sports et chaque fiche (avec la photo produit).
- Le pied de page rappelle discrètement le lien avec le défi : « Projet réalisé pour la Nuit de l'Info 2026 · Défi Decathlon « Description Produit Caméléon » ».

### Intégration avec le reste de l'application Nuit de l'Info

Ce dépôt est une application Next.js **autonome**. Aucune autre brique de notre application Nuit de l'Info n'y est présente : l'intégration n'a donc pas pu être testée ici. Pour la brancher :

- **Lien simple** : déployer l'application et y pointer depuis le menu principal (aucune dépendance partagée).
- **Sous un chemin** (ex. `/decathlon`) : ajouter `basePath: '/decathlon'` dans `next.config.ts` ; les liens et images Next.js suivent automatiquement.
- **Réutiliser l'algorithme seul** : `lib/profile.ts` (profil) et `app/api/adapt` / `app/api/reviews` (IA côté serveur) ne dépendent pas de l'interface.

Le récapitulatif du projet et le plan de démo sont dans [`RECAPITULATIF.md`](RECAPITULATIF.md).
#   N u i t I n f o  
 