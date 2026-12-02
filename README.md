# HOTEL STAR · Marrakech

Site de présentation et prototype de réservation pour un riad de luxe à Marrakech. Le projet utilise React, Vite et CSS, sans backend.

## Démarrer

```bash
npm install
npm run dev
```

Le site est servi par Vite à l’adresse affichée dans le terminal. Pour vérifier le bundle de production et le lint :

```bash
npm run build
npm run lint
```

## Parcours disponibles

- Pages Accueil, Chambres, Réservation, Services, Galerie, À propos et Contact.
- Recherche par dates et nombre de voyageurs, favoris, prix en MAD et vérification des dates qui se chevauchent.
- Création d’une réservation avec référence unique, récapitulatif et historique.
- Galerie filtrable avec lightbox.
- Formulaire de contact, inscription et espace client de démonstration.
- Tableau de bord administrateur local : indicateurs, réservations, chambres et tarifs, clients, comptes, prestations, messages et avis.
- Game Zone premium : dix espaces et équipements, tarifs en MAD, réservation de sessions de 1 à 4 heures et gestion des créneaux, tarifs et disponibilités dans l’administration.
- Interface français / anglais / arabe avec direction RTL pour l’arabe (les contenus éditoriaux restent en français).
- Écran de démarrage premium HOTEL STAR : cercle SVG doré, particules, progression et fondu de sortie d’environ trois secondes.

## Limites de la démonstration

Les réservations, sessions Game Zone, équipements, chambres, messages et comptes sont conservés dans le `localStorage` du navigateur. Les créneaux Game Zone sont vérifiés sur cet appareil uniquement ; ils ne sont pas synchronisés entre visiteurs ou appareils. Les comptes client dérivent un hash de mot de passe dans le navigateur, mais ce stockage local n’est pas une authentification serveur et ne doit pas servir pour des données réelles. L’espace administrateur est un tableau de bord de démonstration accessible depuis le pied de page, sans contrôle d’accès côté serveur.

Aucun paiement, envoi d’e-mail, synchronisation entre appareils, disponibilité d’inventaire réel ou protection contre la modification des données n’est configuré. Un backend avec authentification, base de données et prestataire de paiement est nécessaire avant une mise en production.

Les photographies et les polices sont chargées depuis Unsplash et Google Fonts ; une connexion Internet est nécessaire pour les afficher.
