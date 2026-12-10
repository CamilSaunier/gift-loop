import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // En dev, Vite fait suivre toutes les requêtes /api/... au backend.
    // "backend" = nom du service dans compose.yaml (réseau Docker), pas localhost :
    // c'est Vite, dans son conteneur, qui fait la requête.
    // Valeur en dur : elle ne change jamais et n'existe qu'en dev
    // (en prod, c'est le reverse proxy qui fera cet aiguillage).
    proxy: {
      '/api': 'http://backend:3000',
    },
  },
})
