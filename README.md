# Repères Graine de Pastel

Site statique (HTML/CSS/JS natifs, sans framework ni serveur) : catalogue, conseiller et routines indicatives autour de la marque Graine de Pastel, réalisé comme support personnel d'apprentissage (CAP Esthétique).

**Site personnel d’information et d’aide à l’apprentissage — non affilié à Graine de Pastel.** Aucun cookie, aucun suivi, aucun formulaire d'envoi.

Navigation : une seule section est affichée à la fois (`#accueil`, `#catalogue`, `#conseiller`, `#routines`, `#apropos`), avec une barre d'onglets fixée en bas de l'écran sur téléphone. Les formulaires se replient et indiquent le nombre de critères renseignés ; le conseiller sépare « Produits » et « Routine proposée » en deux onglets.

## Lancer en local

Ouvrir `index.html` dans un navigateur. Option : `python3 -m http.server` puis http://localhost:8000.

## Modifier les données

Tout se trouve dans `data/products.js` :
- `window.PRODUCTS` : la liste des produits (modèle commenté en tête de fichier). Prix (`price`), lien de fiche (`officialUrl`), date de vérification (`verifiedAt`, format AAAA-MM-JJ) et `informationStatus` (`"vérifié"` ou `"à vérifier"`).
- `window.SITE_DATA` : date de dernière vérification globale (`lastVerified`) et liens vers les pages de la marque (visage, corps, histoire).

Routines : `data/routines.js` contient la trame des routines issue des cours CAP Esthétique (visage : matin, soir, compléments ; corps : quotidien, compléments), les besoins retenus par défaut pour chaque type et chaque état de peau, les conseils à donner et, dans `concernRules`, les règles propres à chaque préoccupation (objectif de soin, étapes mises en avant ou ajoutées, conseils). Dans le conseiller, dès qu'une zone, un type de peau, un état de peau ou une préoccupation est choisi, chaque étape est remplie avec le produit du catalogue le mieux adapté selon les indications de la marque (préoccupation, type et état de peau, moment d'utilisation), avec la raison du choix et d'autres possibilités. Les critères « public particulier » et « sans parfum » sont stricts : ils ne sont jamais assouplis, ni dans les suggestions ni dans la routine. La section « Routines » affiche la trame générale.

Types et états de peau : comme dans le cours CAP « Les types et états de peaux », le type de peau (normale, sèche alipidique, mixte, grasse) et l'état de peau (déshydratée, sensible, ridée, atone, mature / sénescente, et tendance atopique, classement de la marque) sont deux critères distincts, que l'on peut combiner (par exemple peau grasse déshydratée). Produits : `skinTypes` et `skinStates`.

Critères adaptés à la zone et à la catégorie : la table `ZONE_RULES` en tête de `js/app.js` fixe, pour chaque zone, les types et états de peau pertinents et les préoccupations proposées. Pour les catégories « parfum » et « accessoire », les critères type et état de peau, préoccupation, texture et sans parfum sont masqués (`NO_SKIN_CATS`). Famille olfactive, concentration et format n'apparaissent que pour les parfums (ou pour la zone hygiène/fragrance sans catégorie choisie). Un critère masqué est remis à zéro.

Règles : ne rien inventer ni déduire du nom d'un produit ; laisser `null`, `[]` ou `""` si l'information n'est pas vérifiée. Actifs, bénéfices et description ne s'affichent que pour les produits « vérifié ». `routineMoment` (`["matin"]`, `["soir"]`) sert au choix des crèmes de jour et de nuit dans les routines.

## Déployer sur Alwaysdata

Déposer `index.html`, `.htaccess`, `css/`, `js/` et `data/` (dont `data/routines.js`) dans le répertoire web du compte (par défaut `www/`), par SFTP ou l'explorateur de fichiers, en conservant l'arborescence. Aucune autre configuration serveur n'est requise.

`.htaccess` demande au navigateur de vérifier à chaque visite que le HTML, le CSS, le JS et les données sont à jour (`Cache-Control: no-cache`), pour que les modifications apparaissent sans vider le cache. C'est un fichier caché : activer l'affichage des fichiers cachés dans le client SFTP pour l'envoyer. Vérification après envoi : `curl -I https://<adresse-du-site>/js/app.js` doit afficher `Cache-Control: no-cache`.

## Avant publication

1. Ouvrir chaque `officialUrl` et chaque lien « sources » : la page doit exister et correspondre au produit.
2. Comparer chaque prix avec le site de la marque (prix indicatifs, ils évoluent).
3. Mettre à jour `verifiedAt` et `SITE_DATA.lastVerified`.

## État des données

41 produits relevés le 2026-11-28 sur la boutique officielle. Zone, catégorie, types et états de peau et préoccupations reprennent les collections et étiquettes de la marque (« Peau sèche », enregistrée comme type « sèche alipidique », « Peau tendance atopique », « Préoccupations › Éclat », « Toniques »…) ; texture et concentration ne sont renseignées que lorsque le nom officiel les indique littéralement (« Huile… », « Eau de parfum… »). Prix : prix public habituel, hors promotion. Ne sont pas repris : les doublons « Imparfait », doses d'essai, soins cabine, routines, coffrets et trousses, cartes cadeau, appareils et objets de décoration, produits épuisés.

Actifs : ingrédients mis en avant dans la rubrique « Formule » de chaque fiche, sans les allégations qui les accompagnent (32 produits ; aucun pour les parfums, la brume hydratante et le gua sha). Ils s'affichent sur les fiches et dans les étapes de la routine, pour les produits « vérifié ».

À compléter : bénéfices, familles olfactives, formats, « sans parfum », publics particuliers et moments d'utilisation (les routines restent vides tant que `routineMoment` n'est pas renseigné). Deux fiches sont « à vérifier » : `serum-raffermissant` (prix) et `celeste` (nom identique à une autre eau de parfum).
