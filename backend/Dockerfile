
# ---- Étape "base" : environnement commun ----
FROM node:24-alpine AS base

WORKDIR /app

RUN corepack enable

# ---- Étape "dev" : environnement de développement ----
FROM base AS dev

# Copie les fichiers de dépendances
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

# Installe toutes les dépendances
RUN pnpm install --frozen-lockfile

# Copie le code source
COPY . .

# Port de NestJS
EXPOSE 3000

# Démarrage en mode développement
CMD ["pnpm", "start:dev"]
