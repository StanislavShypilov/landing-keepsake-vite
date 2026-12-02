import vituum from 'vituum';
import pug from '@vituum/vite-plugin-pug';
import path from 'path';

const isGitHubPages = process.env.GITHUB_ACTIONS === 'true';

export default {
  base: isGitHubPages ? '/landing-keepsake-vite/' : '/',
  plugins: [
    vituum({
      imports: {
        filenamePattern: {
          '+.css': [],
          '+.scss': [],
        },
      },
    }),
    pug({ root: './src' }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, 'src'),
      '@assets': path.resolve(import.meta.dirname, 'src/assets'),
    },
  },
  build: {
    assetsInlineLimit: 0,
  },
};
