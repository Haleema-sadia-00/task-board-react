import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' so the built app also works from a GitHub Pages sub-path.
export default defineConfig({ plugins: [react()], base: './' });
