# Caméléo · Récapitulatif et plan de démo

*La fiche produit qui s'adapte à vous.* Projet réalisé pour la Nuit de l'Info 2026 · Défi Decathlon « Description Produit Caméléon ».

## Ce qui est fait

| Niveau | Livré |
| --- | --- |
| 1 · Gabarits caméléon | Score calculé depuis les données (jamais depuis le nom) → 3 gabarits complets : Achat express, Polyvalent, Fiche experte. Explication du calcul sur chaque fiche. |
| 2 · Fonctionnalités intelligentes | Guide des tailles (pointure ou morphologie), tableau de géométrie, mise en situation terrain, accessoires expliqués, seconde vie, indice de résistance, lots, atelier. |
| Catalogue | 22 produits avec photos réelles vérifiées, 7 univers sportifs, recherche, filtres et tri dans l'URL, produits similaires, fil d'Ariane. |
| Interface | Design system clair / sombre, panier latéral sauvegardé, notifications, squelettes de chargement, page 404, responsive de 390 px à 1 280 px. |
| 3 · Accessibilité | Lecture épurée, lecture vocale, taille du texte, interlignage, police dyslexie, réduction des animations, navigation clavier complète. Audit axe : 0 violation. |
| 4 · IA contextuelle | Description réécrite selon le niveau (Débutant / Intermédiaire / Expert), avis analysés par thème avec pourcentages et points forts / faibles, avis mis en avant selon le niveau. Clé uniquement côté serveur, garde-fou anti-invention, cache, limite de requêtes, mode sans IA complet. |
| Qualité | `npm run build` et `npm run lint` sans erreur, code commenté en français, interface entièrement en français. |

## Ce qui reste / limites connues

- **IA non testée avec un vrai fournisseur** : aucune clé disponible pendant le développement. Le chemin IA a été validé avec un serveur simulé compatible OpenAI. À faire avant la démo si une clé est fournie : renseigner `.env.local`, puis vérifier une fiche dans chaque niveau.
- **Le garde-fou vérifie les nombres, pas les mots** : une caractéristique inventée sans chiffre (ex. « imperméable ») ne serait pas détectée automatiquement. Le prompt l'interdit, mais il n'y a pas de contrôle sémantique.
- **Cache et limite de requêtes en mémoire** : remis à zéro au redémarrage et non partagés entre plusieurs serveurs. Suffisant pour une démo ; il faudrait Redis ou équivalent en production.
- **Lecture vocale** : dépend des voix françaises installées sur l'appareil. Elle n'a pas pu être écoutée en test automatisé (vérification fonctionnelle uniquement).
- **Données simulées** : les textes de 20 fiches, les avis détaillés, les lots, l'atelier et l'estimation de reprise sont simulés et signalés à l'écran. Prix et notes relevés le 03/12/2026, sans mise à jour automatique.
- **Pas de tests automatisés** dans le dépôt (les vérifications ont été faites à la main et par audits ponctuels).
- **Panier de démonstration** : aucun paiement ni compte utilisateur.

## Plan de démo (2 minutes)

Préparation : `npm run build && npm start`, navigateur en plein écran, zoom 100 %. Ouvrir à l'avance les onglets `/produits`, `/produits/chaussettes` et `/produits/velo`. Préférences remises à zéro.

| Temps | Écran | À dire / à faire |
| --- | --- | --- |
| **0:00 – 0:15** | `/produits` | « Une même fiche ne peut pas vendre des chaussettes à 4 € et un vélo à 1 150 €. » Montrer l'indicateur **Complexité ●○○○○** et son infobulle : il est calculé depuis les données, pas depuis le nom. |
| **0:15 – 0:40** | `/produits/chaussettes` | **Gabarit Achat express** : ton fun, tutoiement, lots ×1 / ×3 / ×5, ajout en 1 clic. Taper une pointure dans le guide des tailles : la taille est appliquée. Ouvrir « Pourquoi cette page a cette forme ? » → score **≤ 0**. |
| **0:40 – 1:05** | `/produits/velo` | **Même code, autre page** : fiche experte sombre, configurateur, onglets, tableau de géométrie (choisir une taille → la colonne s'éclaire). Score **≥ 5**, expliqué ligne par ligne. |
| **1:05 – 1:35** | `/produits/velo`, section Description | **Niveau 4** : passer d'**Expert** à **Débutant** → la description se réécrit (bénéfices concrets, sans jargon). Montrer le badge d'origine du texte. Descendre aux avis : thèmes avec %, points forts / faibles, « Pourquoi cet avis ? ». Phrase clé : « L'IA ne peut rien inventer : une réponse avec un chiffre absent de la fiche est rejetée automatiquement. » |
| **1:35 – 1:55** | Barre d'accessibilité (**Alt + Maj + A**) | Activer **Lecture épurée** (la page se simplifie), lancer **Écouter la fiche** quelques secondes, augmenter le texte à 125 %. Basculer en mode clair. |
| **1:55 – 2:00** | — | « Caméléo : ajouter un produit = déposer un JSON. Gabarit, ton, fonctionnalités et textes adaptés suivent tout seuls. » |

**Plans B :**
- *Pas de réseau ou pas de clé IA* : la démo est identique. Le badge affiche « Généré automatiquement depuis les données (sans IA) » ; l'expliquer comme une fonctionnalité (« ça marche toujours, sans rien inventer »).
- *Pas de son dans la salle* : montrer seulement les commandes de lecture vocale et passer à la suite.
- *Retard* : supprimer l'étape accessibilité (1:35) et conclure directement.
