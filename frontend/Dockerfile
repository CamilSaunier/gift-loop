# ---- Étape "base" : environnement commun ----
FROM node:24-alpine AS base

# Active pnpm (doit être fait en root : écrit dans les dossiers système)
RUN corepack enable

WORKDIR /app

# Donne le dossier /app à l'utilisateur "node" (créé par WORKDIR en root)
RUN chown node:node /app

# À partir d'ici, tout s'exécute en tant que "node" (UID 1000), plus en root
USER node

# ---- Étape "dev" : serveur de développement Vite ----
FROM base AS dev

# Copie d'abord les fichiers de dépendances : tant qu'ils ne changent pas,
# Docker réutilise le cache de l'étape "pnpm install"
COPY --chown=node:node package.json pnpm-lock.yaml ./

RUN pnpm install --frozen-lockfile

# Copie le code source (en dev il sera de toute façon masqué par le bind mount)
COPY --chown=node:node . .

# Port du serveur de dev Vite
EXPOSE 5173

# --host 0.0.0.0 : écoute sur toutes les interfaces du conteneur,
# sinon Vite n'écoute que sur le localhost *du conteneur* et Docker ne peut pas le joindre
CMD ["pnpm", "dev", "--host", "0.0.0.0"]
