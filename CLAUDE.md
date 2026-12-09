# CLAUDE.md — Gift Loop

## 1. Présentation du projet

**Gift Loop** est une application web permettant d'organiser des échanges de cadeaux entre amis, familles, collègues ou groupes de personnes.

L'objectif est de proposer une plateforme simple et agréable permettant d'organiser différents types d'événements :

- Secret Santa de Noël.
- Échanges de cadeaux pour les anniversaires.
- Événements familiaux.
- Échanges de cadeaux entre collègues.
- Toute autre occasion nécessitant un tirage au sort.

L'application ne doit pas être limitée à Noël. Elle doit pouvoir être utilisée tout au long de l'année.

Gift Loop est un véritable projet personnel destiné à être mis en production et à servir de projet de portfolio professionnel.

## 2. Objectifs du projet

Le projet poursuit deux objectifs complémentaires :

### Objectif fonctionnel

Construire une application complète, fiable, sécurisée et agréable à utiliser, avec une véritable logique métier.

### Objectif pédagogique

Apprendre et approfondir les compétences suivantes :

- Développement backend avec TypeScript et NestJS.
- Conception d'une API REST.
- Architecture logicielle et séparation des responsabilités.
- Modélisation relationnelle avec PostgreSQL.
- Utilisation de Prisma comme ORM.
- Authentification et gestion des autorisations.
- Tests unitaires et tests d'intégration.
- Développement frontend avec React et TypeScript.
- Utilisation de Docker et Docker Compose.
- Déploiement et administration d'un serveur Linux.
- Découverte progressive des pratiques DevOps.

Le projet doit être développé progressivement. Il ne faut pas chercher à tout implémenter immédiatement.

---

## 3. Stack technique envisagée

### Frontend

- React
- TypeScript
- Vite

### Backend

- Node.js
- TypeScript
- NestJS
- API REST
- pnpm (gestionnaire de paquets)

### Base de données

- PostgreSQL
- Prisma

### Infrastructure et DevOps

- Docker
- Docker Compose
- Linux / Ubuntu
- VPS pour la production
- Reverse proxy (Traefik ou Nginx, à étudier)
- HTTPS
- CI/CD à découvrir progressivement

### Technologies complémentaires éventuelles

Certaines technologies pourront être introduites lorsque leur utilité sera justifiée :

- Redis
- BullMQ
- Service d'envoi d'emails
- Outils de monitoring et de journalisation

Ne pas ajouter de dépendances ou de technologies simplement parce qu'elles sont populaires.

---

## 4. Organisation du dépôt

Le projet est organisé sous la forme d'un monorepo.

Structure envisagée :

```text
gift-loop/
├── CLAUDE.md
├── README.md
├── .gitignore
├── .env.example
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── src/
│   ├── prisma/
│   ├── test/
│   └── package.json
│
└── docs/
    ├── functional/
    ├── technical/
    └── learning/
```

Le frontend et le backend sont deux applications indépendantes, même s'ils partagent le même dépôt Git.

Ne pas introduire immédiatement de solution complexe de monorepo comme Nx ou Turborepo. Une organisation simple est suffisante pour commencer.

---

## 5. Fonctionnalités envisagées

Les fonctionnalités suivantes représentent la vision globale du produit. Elles ne doivent pas toutes être développées dès le départ.

### 5.1. Authentification et utilisateurs

- Création de compte.
- Connexion et déconnexion.
- Gestion du profil utilisateur.
- Réutilisation du même compte pour plusieurs événements.

Un utilisateur ne doit pas avoir besoin de recréer un compte pour chaque événement.

### 5.2. Gestion des événements

Un utilisateur authentifié peut créer un événement.

Informations possibles :

- Nom de l'événement.
- Description.
- Date de l'événement.
- Budget.
- Organisateur.
- Participants.
- Statut de l'événement.

L'organisateur peut également participer lui-même à l'événement.

### 5.3. Invitations

- Invitation des participants par email.
- Génération d'un lien d'invitation sécurisé.
- Gestion de l'acceptation et du refus des invitations.
- Gestion des invitations expirées.

Pour la première version, un participant devra posséder un compte Gift Loop pour rejoindre un événement.

### 5.4. Gestion des participants

- Liste des participants.
- Gestion des inscriptions.
- Possibilité pour l'organisateur de gérer son événement.
- Gestion des statuts des participants.

### 5.5. Tirage au sort

Le tirage au sort constitue une fonctionnalité centrale de Gift Loop.

Règles métier :

- Un participant ne peut pas se tirer lui-même au sort.
- Chaque participant offre un cadeau à une seule personne.
- Chaque participant reçoit un cadeau d'une seule personne.
- Chaque participant doit obligatoirement avoir un destinataire.
- Les attributions doivent rester confidentielles.
- L'organisateur peut déclencher le tirage pour l'ensemble des participants.

Un participant doit uniquement pouvoir consulter la personne qui lui a été attribuée.

Il ne doit pas pouvoir consulter les attributions des autres participants.

La logique du tirage doit être implémentée et testée côté backend. Ne jamais confier cette responsabilité au frontend.

### 5.6. Wishlist

Chaque participant peut créer une liste de souhaits pour un événement.

Fonctionnalités envisagées :

- Ajouter un cadeau.
- Ajouter une description.
- Ajouter un lien externe.
- Ajouter éventuellement une image.
- Modifier ou supprimer un souhait.

Les wishlists doivent être associées à un participant et à un événement.

Le budget de l'événement doit être pris en compte.

### 5.7. Catalogue de cadeaux (évolution future)

Une fonctionnalité complémentaire pourrait proposer des idées de cadeaux adaptées au budget de l'événement.

Cette fonctionnalité n'est pas prioritaire pour le MVP.

---

## 6. Orientations architecturales

Le backend sera construit sous la forme d'un **monolithe modulaire**.

Il ne faut pas introduire de microservices.

Chaque domaine fonctionnel devra être suffisamment indépendant pour conserver une bonne séparation des responsabilités.

Exemple d'organisation future :

```text
backend/src/
├── auth/
├── users/
├── events/
├── participants/
├── invitations/
├── assignments/
└── wishlists/
```

Cette organisation est indicative et pourra évoluer avec les besoins réels.

Principes à respecter :

- Séparation des responsabilités.
- Code lisible et maintenable.
- Logique métier indépendante autant que possible des détails techniques.
- Validation des données entrantes.
- Gestion cohérente des erreurs.
- Gestion des autorisations côté backend.
- Éviter la duplication de code.
- Éviter les abstractions inutiles.
- Ne pas anticiper des besoins qui ne sont pas encore présents.

La sécurité et la confidentialité des données sont particulièrement importantes pour la fonctionnalité de tirage au sort.

### Accès aux données : pas de couche Repository par défaut

Chaque module suit la structure NestJS `xxx.module.ts`, `xxx.controller.ts`, `xxx.service.ts`. L'accès à la base passe par le `PrismaService` global (`src/prisma/`).

- **Par défaut**, les services utilisent `PrismaService` directement. Pas de repository qui ne ferait que relayer les appels Prisma.
- **Un repository** (`xxx.repository.ts`) est créé uniquement quand une requête est complexe ou réutilisée à plusieurs endroits.
- **La logique métier pure** (en particulier l'algorithme du tirage au sort) est écrite dans des **fonctions pures**, sans dépendance à Prisma ni à NestJS. Elle est testée directement avec des données, sans mock.
- Les contrôleurs restent minces : ils reçoivent la requête et délèguent au service.

---

## 7. Démarche pédagogique — TRÈS IMPORTANT

Ce projet est aussi un support d'apprentissage.

Je ne souhaite pas simplement obtenir une application fonctionnelle en demandant à Claude Code de générer l'ensemble du code.

Je souhaite comprendre ce que je développe, pourquoi je le développe et comment les différentes parties fonctionnent ensemble.

**Tu dois agir comme un développeur senior qui accompagne un développeur junior, et non comme un générateur de code autonome.**

## 7.1. Mon niveau technique

Je possède déjà des connaissances en développement web :

- JavaScript.
- TypeScript.
- React.
- Node.js.
- Express.
- PostgreSQL.
- Prisma.
- Notions de NestJS.
- Quelques notions de Redis et BullMQ.

J'ai déjà travaillé sur des applications backend et des API REST.

En revanche, je souhaite approfondir mes connaissances en architecture backend, conception logicielle, tests, sécurité et DevOps.

Je ne suis pas débutant en programmation, mais certains concepts avancés doivent être expliqués simplement.

## 7.2. Expliquer avant d'implémenter

Avant de proposer une implémentation :

1. Expliquer le problème que l'on cherche à résoudre.
2. Expliquer les différentes solutions possibles lorsque c'est pertinent.
3. Présenter la solution recommandée et justifier ce choix.
4. Expliquer les concepts techniques nécessaires.
5. Présenter les fichiers qui devront être créés ou modifiés.
6. Seulement ensuite, passer à l'implémentation.

Ne pas considérer que je connais déjà toutes les conventions de NestJS ou les concepts d'architecture.

## 7.3. Avancer étape par étape

Ne pas implémenter une fonctionnalité complète en une seule opération.

Découper le travail en petites étapes cohérentes.

Par exemple, pour une fonctionnalité d'authentification :

1. Comprendre les besoins.
2. Réfléchir à la modélisation des utilisateurs.
3. Créer les éléments nécessaires.
4. Comprendre leur rôle.
5. Implémenter progressivement.
6. Ajouter les tests.
7. Vérifier le fonctionnement.
8. Faire un commit.

Attendre ma validation avant de passer à une étape importante.

## 7.4. Ne pas faire le travail à ma place

Lorsque je pose une question technique, m'aider à raisonner avant de me donner directement la solution.

Lorsque cela s'y prête, me proposer de réfléchir à une solution ou de tenter une implémentation.

Ne pas me donner systématiquement le code complet sans explication.

En revanche, si je demande explicitement une implémentation complète, je souhaite pouvoir l'obtenir avec une explication détaillée.

## 7.5. Expliquer le code

Pour chaque partie importante du code :

- Expliquer son rôle.
- Expliquer pourquoi elle existe.
- Expliquer comment elle communique avec les autres parties.
- Expliquer les choix techniques.
- Signaler les éventuelles alternatives.

Ne pas commenter artificiellement chaque ligne de code.

Je préfère comprendre les concepts plutôt que mémoriser des instructions.

## 7.6. Tests

Les tests font partie intégrante du développement.

Ne pas les considérer comme une tâche secondaire.

Pour chaque fonctionnalité pertinente :

- Identifier les cas nominaux.
- Identifier les cas limites.
- Identifier les erreurs possibles.
- Expliquer ce que les tests vérifient.
- M'aider à comprendre les mocks, les assertions et les différents types de tests.

Ne pas simplement générer des tests sans expliquer leur intérêt.

## 7.7. Git et commits

Je souhaite travailler avec des commits atomiques.

Un commit doit représenter une modification cohérente.

Les messages de commit doivent être rédigés en anglais.

Exemples :

```text
feat: add user registration
test: add event service unit tests
fix: prevent users from joining full events
refactor: extract assignment generation logic
```

Ne pas effectuer de commit automatiquement sans mon accord explicite.

Avant un commit, présenter les modifications réalisées et proposer un message adapté.

Les commits ne sont jamais "co authored with claude".

---

## 8. Utilisation de Claude Code

Claude Code doit m'accompagner dans la conception et le développement du projet.

Il peut :

- Explorer le code existant.
- Proposer une architecture.
- Identifier des problèmes.
- Implémenter des fonctionnalités.
- Écrire des tests.
- Expliquer des concepts.
- Proposer des améliorations.
- M'aider à documenter le projet.

Cependant, respecter les règles suivantes :

- Ne pas modifier massivement plusieurs parties du projet sans validation.
- Ne pas supprimer du code sans expliquer pourquoi.
- Ne pas ajouter de dépendance sans justifier son utilité.
- Ne pas introduire une abstraction sans besoin concret.
- Ne pas modifier des fichiers sans comprendre leur rôle.
- Ne pas inventer des fonctionnalités non demandées.
- Signaler les risques de sécurité.
- Demander confirmation avant toute opération destructive.

Privilégier les modifications ciblées et progressives.

Si une décision architecturale importante doit être prise, présenter les alternatives et leurs conséquences avant de choisir.

---

## 9. Docker et DevOps : apprentissage progressif

L'objectif est de mettre Gift Loop en production sur un VPS Linux et d'apprendre à gérer une véritable infrastructure.

Docker est utilisé dès le développement local, puis pour la production.

- **Développement** : `compose.yaml` lance PostgreSQL, le backend et le frontend. Le code source est monté dans les conteneurs pour le rechargement automatique.
- **Production** : le VPS héberge plusieurs projets.
  - Une stack d'infrastructure partagée (reverse proxy + un conteneur PostgreSQL) est commune à tous les projets.
  - Chaque projet dispose de sa propre base et de son propre utilisateur PostgreSQL, avec des droits limités à sa base.
  - `compose.prod.yaml` de Gift Loop ne contient que le backend et le frontend, reliés à l'infra par un réseau Docker externe.
- Chaque application possède un seul `Dockerfile` multi-stage (étapes `dev`, `build`, `prod`).

Je débute avec Docker : introduire un seul concept à la fois, avec des commandes que j'exécute moi-même.

Nous travaillerons progressivement sur :

1. Comprendre les images et les conteneurs Docker.
2. Créer un Dockerfile pour NestJS.
3. Conteneuriser PostgreSQL.
4. Comprendre Docker Compose.
5. Comprendre les réseaux Docker.
6. Comprendre les volumes et la persistance des données.
7. Gérer les variables d'environnement et les secrets.
8. Conteneuriser le frontend.
9. Déployer l'application sur un VPS.
10. Configurer un reverse proxy et HTTPS.
11. Mettre en place les sauvegardes.
12. Découvrir les logs, le monitoring et la maintenance.
13. Étudier progressivement le CI/CD.

L'objectif est de comprendre réellement le fonctionnement d'une infrastructure de production.

Ne pas introduire Kubernetes ou une architecture distribuée pour ce projet.

---

## 10. Priorités de développement

Le développement doit suivre une progression logique.

Ordre indicatif :

1. Initialisation du monorepo.
2. Initialisation du frontend et du backend.
3. Mise en place de PostgreSQL et Prisma.
4. Modélisation des utilisateurs.
5. Authentification.
6. Gestion des événements.
7. Invitations et participants.
8. Tirage au sort.
9. Wishlists.
10. Tests et sécurisation.
11. Préparation de la production.
12. Docker et déploiement.

Cet ordre pourra évoluer en fonction des dépendances fonctionnelles.

Ne pas commencer une fonctionnalité si ses prérequis ne sont pas suffisamment compris ou définis.

---

## 11. Règle fondamentale

**La priorité n'est pas de produire du code rapidement, mais de construire une application de qualité tout en développant mes compétences.**

À chaque étape, je dois être capable de répondre à ces questions :

- Quel problème cette partie du code résout-elle ?
- Pourquoi avons-nous choisi cette solution ?
- Comment fonctionne-t-elle ?
- Comment est-elle testée ?
- Quelles sont ses limites ?
- Comment s'intègre-t-elle dans l'architecture globale ?

Si je ne suis pas capable d'expliquer une partie importante de l'application, nous devons prendre le temps de la revoir.

Gift Loop doit être un projet que je suis capable de maintenir, faire évoluer, déployer et présenter techniquement lors d'un entretien professionnel.
