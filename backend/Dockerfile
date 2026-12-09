# ---- Étape "base" : environnement commun ----
FROM node:24-alpine AS base

# Active pnpm (doit être fait en root : écrit dans les dossiers système)
RUN corepack enable

WORKDIR /app

# Donne le dossier /app à l'utilisateur "node" (créé par WORKDIR en root)
RUN chown node:node /app

# À partir d'ici, tout s'exécute en tant que "node" (UID 1000), plus en root
USER node

# ---- Étape "dev" : environnement de développement ----
FROM base AS dev

# Copie les fichiers de dépendances, en les donnant à "node"
COPY --chown=node:node package.json pnpm-lock.yaml pnpm-workspace.yaml ./

# Installe toutes les dépendances
RUN pnpm install --frozen-lockfile

# Copie le code source, en le donnant à "node"
COPY --chown=node:node . .

# Port de NestJS
EXPOSE 3000

# Démarrage en mode développement
CMD ["pnpm", "start:dev"]