import { defineConfig } from 'astro/config';
import node from '@astrojs/node';
import react from '@astrojs/react';

export default defineConfig({
  // Cambiar por la URL final de Render (o el dominio propio) para los enlaces compartidos
  site: process.env.SITE_URL || 'https://catalogo-oferttt.onrender.com',
  output: 'server',
  session: false,
  adapter: node({ mode: 'standalone' }),
  integrations: [react()],
});
