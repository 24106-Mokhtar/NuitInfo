# Données d'enrichissement (SIMULÉES)

Ces fichiers ajoutent des informations **absentes des JSON officiels Decathlon**.
Ils sont volontairement séparés de `data/products/` pour ne jamais mélanger
données réelles et données de démonstration.

| Fichier | Contenu | Utilisé par |
| --- | --- | --- |
| `packs.json` | Lots supplémentaires (1 et 5 paires) dérivés du prix unitaire officiel | `PackSelector` |
| `workshop.json` | Services d'atelier par catégorie (tarifs fictifs) | `WorkshopAvailability` |
| `accessories.json` | Catalogue générique d'accessoires + règles de déclenchement (sans prix) | `AccessoryReco` |
| `reviews.json` | Avis détaillés (3 par produit) pour les fiches officielles qui n'ont que la note et le nombre d'avis | `ReviewsList`, `SmartReviews`, `/api/reviews` |

Les créneaux d'atelier sont générés de façon déterministe à l'affichage : ils sont **simulés**.

Autres simulations (calculées dans le code, formule affichée à l'écran) :
- estimation de reprise dans `SecondLife` : prix × taux selon l'état × 0,85 par année (`lib/secondLife.ts`).
