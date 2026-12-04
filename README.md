# Gari.km — location de véhicules à Moroni

Site vitrine et parcours de réservation pour **Gari.km**, agence locale de location de
véhicules à Moroni (Grande Comore). L’interface est en français, pensée pour les voyageurs,
les familles, les ONG et les entreprises qui arrivent à Hahaya ou au port de Moroni.

> Réservation directe, sans compte ni paiement en ligne : la demande est enregistrée sur
> l’appareil, puis confirmée avec l’agence par WhatsApp, téléphone ou email.

## Stack

- **React 19** + **TypeScript** + **Vite 8**
- **Tailwind CSS 4** avec un thème terracotta / sable propre au projet
- **lucide-react** pour les icônes
- **Vitest** pour les tests des fonctions métier
- Aucun backend : données de flotte statiques et persistance locale du navigateur

## Fonctionnalités

- **Flotte détaillée** : 4x4, citadines, minibus et motos, avec tarifs jour/semaine, caution,
  équipements et photos locales.
- **Recherche & filtres** : dates, lieu de prise en charge, catégorie, boîte de vitesses et tri.
- **Fiches véhicules** partageables (`#/vehicule/...`) avec estimation de prix en temps réel.
- **Réservation** : validation des dates et coordonnées, détection des conflits de disponibilité,
  récapitulatif WhatsApp, export calendrier `.ics` et copie du récapitulatif.
- **Mes réservations** : historique local, filtres par statut, annulation/rétablissement,
  suivi WhatsApp et suppression.
- **Simulateur de devis** sur la page Services (durée, chauffeur, livraison).
- **Contact** : formulaire local, coordonnées directes, carte et FAQ.
- **Pages légales** : conditions de location, caution, confidentialité et crédits photos.
- **SEO** : métadonnées par page, Open Graph, JSON-LD, sitemap, robots et manifest.
- **Accessibilité** : navigation clavier, focus visible, modale piégée au clavier, libellés ARIA,
  respect de `prefers-reduced-motion` et lien d’évitement.

## Démarrage

Prérequis : **Node.js ≥ 20.19** et npm.

```bash
npm install
npm run dev
```

Le site est servi sur `http://localhost:3000`.

### Scripts

| Commande            | Rôle                                             |
| ------------------- | ------------------------------------------------ |
| `npm run dev`       | Serveur de développement Vite                    |
| `npm run build`     | Vérification TypeScript + build de production    |
| `npm run preview`   | Prévisualisation du build sur le port `4173`     |
| `npm run typecheck` | Vérification TypeScript seule                    |
| `npm test`          | Tests Vitest (dates, tarifs, disponibilité, etc.)|
| `npm run test:watch`| Tests en mode watch                              |
| `npm run clean`     | Suppression de `dist/` et `coverage/`            |

## Configuration

Copiez `.env.example` vers `.env.local` et adaptez les coordonnées de l’agence :

```bash
cp .env.example .env.local
```

| Variable                   | Utilisation                                              |
| -------------------------- | -------------------------------------------------------- |
| `VITE_AGENCY_WHATSAPP`     | Numéro WhatsApp international, sans `+` ni espaces        |
| `VITE_AGENCY_PHONE_DISPLAY`| Numéro affiché dans l’interface                          |
| `VITE_AGENCY_EMAIL`        | Email de contact                                         |
| `VITE_AGENCY_ADDRESS`      | Adresse postale affichée                                 |
| `VITE_AGENCY_HOURS`        | Horaires d’ouverture                                     |
| `VITE_AGENCY_MAP_URL`      | Lien vers la fiche cartographique                        |
| `VITE_SITE_URL`            | URL publique utilisée pour le SEO et les liens canoniques |

Les valeurs par défaut sont définies dans `src/config/site.ts`.

## Organisation du projet

```text
src/
├── App.tsx                 # Shell, routage, état persistant, métadonnées
├── components/
│   ├── ui/                 # Design system : Modal, Toast, SearchForm, Reveal
│   ├── Header.tsx          # Navigation desktop + tiroir mobile accessible
│   ├── HomeView.tsx        # Accueil, hero, flotte mise en avant, étapes
│   ├── FleetView.tsx       # Flotte, filtres, tri
│   ├── VehicleDetailView.tsx
│   ├── ReservationModal.tsx
│   ├── BookingsView.tsx
│   ├── ServicesView.tsx
│   ├── AboutView.tsx
│   ├── ContactView.tsx
│   ├── LegalView.tsx
│   └── NotFoundView.tsx
├── config/site.ts          # Coordonnées, URL, valeurs d’environnement
├── data/
│   ├── fleetData.ts        # Véhicules et points de prise en charge
│   └── imageCredits.ts     # Attributions Wikimedia Commons
├── lib/
│   ├── dates.ts            # Dates ISO, durées, formats français
│   ├── pricing.ts          # Tarif semaine, options, conversion KMF
│   ├── availability.ts     # Chevauchements et références de réservation
│   ├── booking.ts          # Messages WhatsApp, export ICS, presse-papiers
│   ├── storage.ts          # Persistance locale + migration des anciennes clés
│   ├── router.ts           # Routage par hash et métadonnées de routes
│   ├── validation.ts       # Téléphone, email
│   └── meta.ts             # Titres, descriptions, Open Graph, canonical
├── index.css               # Thème Tailwind 4, animations, styles de base
└── main.tsx                # Point d’entrée React
```

## Données et persistance

- Les véhicules et lieux sont définis dans `src/data/fleetData.ts`.
- Les demandes de réservation sont stockées dans `localStorage` sous
  `comoros-auto:v2:reservations` ; les messages de contact sous `comoros-auto:v2:inquiries`.
- Les anciennes clés `comoros_auto_reservations_v1` et `comoros_auto_inquiries_v1` sont
  migrées automatiquement à la lecture.
- Aucune donnée n’est envoyée à un serveur : l’utilisateur peut supprimer ses demandes depuis
  la page **Mes réservations** ou en effaçant les données du site dans son navigateur.

## Tarification

- Le tarif journalier s’applique de 1 à 6 jours.
- Le **tarif semaine** s’applique automatiquement dès 7 jours.
- Le chauffeur est facturé à la journée (obligatoire pour le minibus).
- La livraison est offerte à Hahaya, à l’agence et au port ; forfait de 10 € pour un hôtel.
- La caution n’est jamais débitée en ligne : elle est constatée à la remise des clés.
- Conversion indicative EUR → KMF au taux fixe de **491,9678**.

Toute la logique est testée dans `src/lib/*.test.ts`.

## Images

Les photos sont stockées localement dans `public/images/` et proviennent de Wikimedia Commons,
sous licences libres (CC BY, CC BY-SA ou domaine public). Les attributions complètes sont
affichées sur la page **Mentions légales → Crédits photos** et listées dans
`src/data/imageCredits.ts`. Les modèles sont illustratifs : le véhicule remis peut différer
par la finition ou la couleur.

## Déploiement

Le projet produit un site statique dans `dist/` :

```bash
npm run build
```

Déployez `dist/` sur Netlify, Vercel, Cloudflare Pages, GitHub Pages ou tout hébergement
statique. Le routage utilise des ancres (`#/flotte`, `#/vehicule/...`) : aucune règle de
réécriture serveur n’est nécessaire. Si le site est servi depuis un sous-dossier, adaptez
le `base` dans `vite.config.ts` et les chemins d’images.

Pensez à mettre à jour `VITE_SITE_URL`, `public/sitemap.xml`, `public/robots.txt` et le lien
canonique de `index.html` avec le domaine définitif.

## Qualité

```bash
npm run typecheck
npm test
npm run build
```

Les tests couvrent le calcul des durées, les tarifs et options, les conflits de disponibilité,
la normalisation du stockage et le routage.
