# SPORTLY V3 · rapport RC1

**Avis de livraison** — version candidate à vérifier sur l’iPhone cible avant fusion. Aucun déploiement, service souscrit ou appel réel à Strava, à un modèle de nutrition ou à un distributeur.

## Périmètre de l’audit

Point de départ Git `Main` à `e42a2e2`. Extraction de l’archive Bêta 04 et examen de ses huit entrées, du code monolithique, du stockage local, du manifeste, des icônes et du service worker. Portage dans v3 uniquement, tests ajoutés au niveau du dépôt. Fichiers V2 laissés en place. Les données de validation sont synthétiques.

| Écart relevé dans la Bêta | Traitement |
| --- | --- |
| Deux à quatre images SVG par ouverture, musique synthétisée en direct | 20 vues alternées en WebP, musique locale, déblocage tactile, réglages, damier et accueil minutés |
| Accueil lié au dernier jour visité, objectif d’eau fixe | Retour au jour courant, compteur configurable, une célébration d’eau par date |
| Durées hors disponibilité, saut d’heure d’été et une seule séance par date | Cycle par semaines calendaires, récupération, saisies multiples, historique |
| Traces sans positions ou sans temps rejetées, altitude manquante | Lecture des tours et compteurs TCX, saisie partielle, ruptures de segments et seuil de 3 m |
| Menus dépendant du sens de navigation, deux repas fixes, ingrédients d’assaisonnement absents | Exclusion des deux semaines voisines, variantes, verrous sur les quatre repas, journal éditable |
| Budget sans conditionnements ni dates affichées | Achat arrondi, placard, ajustements, prix manuels, extrapolations |
| Sixième niveau inaccessible, radar limité à la période | Six niveaux avec 156 objectifs dont six secrets, comparaison de trois situations |
| Restauration peu contrôlée et limites du stockage local | Validation de structure, de dates et des références, migration non destructive, écriture transactionnelle et protection contre une fenêtre obsolète |

## Exécutions réussies

- Syntaxe de chaque JS via Node et contrôle Git des espaces. Chromium 156.0.8078.79 avec Playwright 1.62.0, Linux, profil tactile, fuseau Europe/Paris. Vérification des largeurs 320, 375, 390, 430 et 1024 px sur les cinq onglets et les réglages. Inspection visuelle des captures à 390 × 844. Ces tailles ne reproduisent pas tout le comportement iOS.
- Tests sur 870 noms uniques, existence des ingrédients, quantités, calculs positifs et préparation. 53 semaines couvrant 2027 générées hors ordre, lundis, volumes, filtre saisonnier, 14 plats distincts, exclusion des deux voisins, 28 repas. Rapprochement coût/quantités pour trois tailles de foyer, paquets, ajustements et placard. Verrouillage et renouvellement par l’interface.
- Contrôles sur GPX multisegment, GPX sans altitude, D+ bruité, TCX synthétique avec tour et FC, XML non exploitable. Saisie de deux activités le même jour. Projections sur neuf distances, 52 horizons et trois scénarios. Vérification de la conservation d’un trophée secret.
- Hydratation avec retour sous la cible et second franchissement. Ajout de repas, d’un produit et d’une pesée, case cochée, profil JSON, photo de test, téléchargement JSON, rejet d’un fichier invalide, restauration valide et rechargement hors réseau. Tests de rejet de champs malformés et d’une URL de photo altérée.
- Test distinct avec le HTML et le service worker de l’archive Bêta 04, données créées dans la Bêta, remplacement du dossier sur la même origine, fermeture et réouverture. Conservation des sections existantes et de la clé initiale, vérification du remplacement du cache. Test de conflit entre deux pages.
- Hors connexion après installation du cache, ouverture de l’accueil, décodage d’un motif EAN-13 sur image de test par ZXing et du MP3 avec Web Audio, observation de 20 identifiants de scènes distincts en alternance, du passage au damier pendant environ 1,5 s et de l’accueil pendant au moins 2 s. 365 messages sans doublon par cycle neuf.
- WebKitGTK 2.52 sous Linux avec affichage virtuel, contrôle de démarrage, accès aux cinq vues et réglages, largeur 390 px, lecture de l’état et validation du schéma. Les bibliothèques Debian ont été extraites dans un répertoire isolé et leur chemin de composants adapté. Il ne s’agit pas de Safari iOS.

## Reproduire

Depuis la racine contenant v3 et tests, utiliser Python 3, Chromium système et Playwright Python. Démarrer le serveur de test dans un premier terminal. Lancer les contrôles suivants depuis un second terminal. Utiliser uniquement une archive locale de confiance.

```sh
python3 -m http.server 8320 --bind 127.0.0.1
```

```sh
python3 tests/browser.py
python3 tests/upgrade.py /chemin/vers/Sportly_V3_beta04.zip
# Sur un poste avec PyGObject, GTK 3 et WebKit2 4.1, profil de test vide
xvfb-run -a /usr/bin/python3 tests/webkit.py
```

## Points ouverts avant publication

1. **Safari et iPhone physiques**. En portrait et paysage, tester l’encoche et les marges, le clavier, les sélecteurs de dates, les photos HEIC, le partage, les téléchargements et le réimport depuis Fichiers. Essayer haut-parleur et écouteurs, verrouillage puis reprise et refus d’autorisation caméra. Vérifier la PWA après redémarrage en mode avion.
2. **Données réelles**. Vérifier sur une copie d’export personnel, des traces issues des appareils réels, une longue série de photos, les quotas et l’éviction du stockage. Aucun benchmark de batterie, d’autonomie, de forte charge ou de volume pluriannuel. Données locales en clair, aucune synchronisation distante. Les scripts de l’origine doivent être de confiance. La politique de sécurité tolère encore les gestionnaires HTML intégrés.
3. **Services**. Tester la caméra réelle et la réponse réseau Open Food Facts avec produits connus, absents et sans nutriments. Strava et IA sont uniquement préparés côté client. Serveur, consentements et identifiants manquent. Aucune source de prix magasin autorisée fournie.
4. **Contenu**. Visuels photoréalistes générés, 16 suggestions culinaires partagées entre fiches. Recettes composées de variantes, sans essai en cuisine ni validation diététique. Nutrition, prix, volumes de progression et chronos indicatifs. Le plan ne réagit pas automatiquement à la fatigue ou aux blessures. L’audio a été décodé et la chronologie vérifiée, le rendu acoustique et la synchronisation perçue sur iPhone restent à valider.

Ces essais ciblés ne démontrent pas l’absence de toute régression.
