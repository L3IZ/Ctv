import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', '');
  return {
    plugins: [react(), tailwindcss()],
    define: {
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
      'process.env.VITE_TMDB_API_KEY': JSON.stringify(env.VITE_TMDB_API_KEY || '46eb27e6b1b5c4bb3468ecad690cfbca'),
      'process.env.VITE_TMDB_ACCESS_TOKEN': JSON.stringify(env.VITE_TMDB_ACCESS_TOKEN || 'eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI0NmViMjdlNmIxYjVjNGJiMzQ2OGVjYWQ2OTBjZmJjYSIsIm5iZiI6MTc3MzkyNTA3My4yNTEwMDAyLCJzdWIiOiI2OWJiZjJkMWY2NDkyMGI1OWQwMGY0ZjMiLCJzY29wZXMiOlsiYXBpX3JlYWQiXSwidmVyc2lvbiI6MX0.L9NqamwoekT6o7CNZcjF1rgFVlejit8rYfloZkH2un4'),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
    },
  };
});
