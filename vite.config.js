import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' lets the built site run from any address, including a sub-folder.
export default defineConfig({ base: './', plugins: [react()] });
