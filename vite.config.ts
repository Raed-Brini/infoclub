import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// The site lives at the root of its own domain. scripts/prerender.mjs then writes one HTML file per page.
export default defineConfig(({ isSsrBuild }) => ({ base: '/', plugins: [react()], build: { copyPublicDir: !isSsrBuild } }));
