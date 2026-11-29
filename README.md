# Repères Graine de Pastel

Site statique (HTML/CSS/JS natifs, sans framework ni serveur) : catalogue (produits, soins en cabine, techniques), conseiller, routines indicatives et histoire de la marque autour de la marque Graine de Pastel, réalisé comme support personnel d'apprentissage (CAP Esthétique).

**Site personnel d’information et d’aide à l’apprentissage — non affilié à Graine de Pastel.** Aucun cookie, aucun suivi, aucun formulaire d'envoi.

Navigation : une seule section est affichée à la fois (`#accueil`, `#catalogue`, `#conseiller`, `#routines`, `#histoire`, `#apropos`, `#glossaire`), avec une barre d'onglets fixée en bas de l'écran sur téléphone. Les formulaires se replient et indiquent le nombre de critères renseignés ; le conseiller sépare « Produits », « Soins et techniques » et « Routine proposée » en trois onglets.

## Lancer en local

Ouvrir `index.html` dans un navigateur. Option : `python3 -m http.server` puis http://localhost:8000.

## Modifier les données

Tout se trouve dans `data/products.js` :
- `window.PRODUCTS` : la liste des produits (modèle commenté en tête de fichier). Prix (`price`), lien de fiche (`officialUrl`), date de vérification (`verifiedAt`, format AAAA-MM-JJ) et `informationStatus` (`"vérifié"` ou `"à vérifier"`).
- `window.SITE_DATA` : date de dernière vérification globale (`lastVerified`) et liens vers les pages de la marque (visage, corps, histoire).

Soins en cabine et techniques : `data/services.js` (modèle commenté en tête de fichier).
- `window.TREATMENTS` : soins en cabine (`kind: "soin"`), avec leurs durées et tarifs (`options`). Le prix utilisé pour le tri et le budget est le tarif le plus bas (« à partir de »).
- `window.TECHNIQUES` : techniques (`kind: "technique"`), sans tarif propre ; `zones` peut en lister plusieurs.
- `window.SERVICES_INFO` : lieu des soins, lien de prise de rendez-vous et page « Soins cabine » de la marque.
Dans le catalogue, le filtre « Type » choisit produits, soins ou techniques ; pour les soins et techniques, catégorie, texture et critères de parfum sont masqués (et le prix pour les techniques). Dans le conseiller, l'onglet « Soins et techniques » applique les mêmes critères (zone visage ou yeux), avec les mêmes précautions strictes : un soin n'est jamais proposé à un public particulier ou « sans parfum » si la marque ne l'indique pas. La routine visage propose aussi, « en complément, en institut », jusqu'à deux soins répondant aux besoins retenus.

Histoire : section `#histoire` de `index.html`, résumé reformulé des pages officielles « Notre histoire », « Nos engagements » et « Entreprise à mission », et de la fiche de la marque sur le site de l'Office de tourisme de Toulouse (texte de la fondatrice) : la fondatrice, le concept fondateur et les dates clés. Certains articles de presse citent aussi Nathalie Juin comme cofondatrice ; le site de la marque ne nomme que Carole Garcia, ce que la page signale. La liste « Des brevets aux soins » est calculée par `js/app.js` à partir des actifs (`PATENT_ACTIVES`) des produits et soins « vérifié ».

Glossaire : `data/glossary.js` (`window.GLOSSARY`, modèle commenté en tête de fichier), affiché dans la section `#glossaire`, accessible depuis le catalogue, « À propos » et le pied de page. Dans les fiches « vérifié » (actifs, bénéfices, description), dans les actifs des étapes de routine, dans les définitions elles-mêmes et dans les textes de la page « Histoire » (`data-gloss`), la première occurrence de chaque terme devient un lien `#glossaire-<id>`. Après un clic, le bouton « Revenir là où j'étais » (ou le retour du navigateur) ramène à la même position. Définitions générales rédigées pour l'apprentissage ; `brand: true` signale celles qui reprennent les indications de la marque (actifs brevetés du pastel).

Routines : `data/routines.js` contient la trame des routines issue des cours CAP Esthétique (visage : matin, soir, compléments ; corps : quotidien, compléments), les besoins retenus par défaut pour chaque type et chaque état de peau, les conseils à donner et, dans `concernRules`, les règles propres à chaque préoccupation (objectif de soin, étapes mises en avant ou ajoutées, conseils). Dans le conseiller, dès qu'une zone, un type de peau, un état de peau ou une préoccupation est choisi, chaque étape est remplie avec le produit du catalogue le mieux adapté selon les indications de la marque (préoccupation, type et état de peau, moment d'utilisation), avec la raison du choix et d'autres possibilités. Les critères « public particulier » et « sans parfum » sont stricts : ils ne sont jamais assouplis, ni dans les suggestions ni dans la routine. La section « Routines » affiche la trame générale.

Types et états de peau : comme dans le cours CAP « Les types et états de peaux », le type de peau (normale, sèche alipidique, mixte, grasse) et l'état de peau (déshydratée, sensible, ridée, atone, mature / sénescente, et tendance atopique, classement de la marque) sont deux critères distincts, que l'on peut combiner (par exemple peau grasse déshydratée). Produits : `skinTypes` et `skinStates`.

Critères adaptés à la zone et à la catégorie : la table `ZONE_RULES` en tête de `js/app.js` fixe, pour chaque zone, les types et états de peau pertinents et les préoccupations proposées. Pour les catégories « parfum » et « accessoire », les critères type et état de peau, préoccupation, texture et sans parfum sont masqués (`NO_SKIN_CATS`). Famille olfactive, concentration et format n'apparaissent que pour les parfums (ou pour la zone hygiène/fragrance sans catégorie choisie). Un critère masqué est remis à zéro.

Règles : ne rien inventer ni déduire du nom d'un produit ; laisser `null`, `[]` ou `""` si l'information n'est pas vérifiée. Actifs, bénéfices et description ne s'affichent que pour les produits « vérifié ». `routineMoment` (`["matin"]`, `["soir"]`) sert au choix des crèmes de jour et de nuit dans les routines.

## Déployer sur Alwaysdata

Déposer `index.html`, `.htaccess`, `css/`, `js/` et `data/` (dont `data/routines.js`, `data/services.js` et `data/glossary.js`) dans le répertoire web du compte (par défaut `www/`), par SFTP ou l'explorateur de fichiers, en conservant l'arborescence. Aucune autre configuration serveur n'est requise.

`.htaccess` demande au navigateur de vérifier à chaque visite que le HTML, le CSS, le JS et les données sont à jour (`Cache-Control: no-cache`), pour que les modifications apparaissent sans vider le cache. C'est un fichier caché : activer l'affichage des fichiers cachés dans le client SFTP pour l'envoyer. Vérification après envoi : `curl -I https://<adresse-du-site>/js/app.js` doit afficher `Cache-Control: no-cache`.

## Avant publication

1. Ouvrir chaque `officialUrl` et chaque lien « sources » : la page doit exister et correspondre au produit.
2. Comparer chaque prix avec le site de la marque (prix indicatifs, ils évoluent).
3. Mettre à jour `verifiedAt` et `SITE_DATA.lastVerified`.

## État des données

41 produits relevés le 2026-11-28 sur la boutique officielle. Zone, catégorie, types et états de peau et préoccupations reprennent les collections et étiquettes de la marque (« Peau sèche », enregistrée comme type « sèche alipidique », « Peau tendance atopique », « Préoccupations › Éclat », « Toniques »…) ; texture et concentration ne sont renseignées que lorsque le nom officiel les indique littéralement (« Huile… », « Eau de parfum… »). Prix : prix public habituel, hors promotion. Ne sont pas repris : les doublons « Imparfait », doses d'essai, soins cabine, routines, coffrets et trousses, cartes cadeau, appareils et objets de décoration, produits épuisés.

Soins et techniques : 8 soins (7 soins cabine et le Bar à LED) et 6 techniques, relevés le 2026-11-29 sur le flyer « Catalogue des techniques et soins visage » de la marque et sur la collection « Soins cabine » du site (soins réalisés uniquement à la boutique-institut de Toulouse). Descriptions reformulées ; préoccupations, types de peau et zones renseignés seulement lorsque le flyer les cite. Le flyer n'indique pas quelles techniques entrent dans chaque soin, sauf pour le Bar à LED (LED rouge) : le champ `techniques` reste vide ailleurs. Le Bar à LED ne figure pas dans la collection en ligne.

Actifs : ingrédients mis en avant dans la rubrique « Formule » de chaque fiche, sans les allégations qui les accompagnent (32 produits ; aucun pour les parfums, la brume hydratante et le gua sha). Ils s'affichent sur les fiches et dans les étapes de la routine, pour les produits « vérifié ».

À compléter : bénéfices, familles olfactives, formats, « sans parfum », publics particuliers et moments d'utilisation (les routines restent vides tant que `routineMoment` n'est pas renseigné). Deux fiches sont « à vérifier » : `serum-raffermissant` (prix) et `celeste` (nom identique à une autre eau de parfum).
