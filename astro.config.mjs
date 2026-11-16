import { defineConfig, passthroughImageService } from 'astro/config';
import { fileURLToPath } from 'node:url';
import sirv from 'sirv';

const sourceMedia = fileURLToPath(new URL('./content/media/', import.meta.url));

export default defineConfig({
  trailingSlash: 'always',
  build: { inlineStylesheets: 'never' },
  devToolbar: { enabled: false },
  image: { service: passthroughImageService() },
  vite: { plugins: [{
    name: 'local-story-media',
    configureServer(server) {
      server.middlewares.use('/media/stories', sirv(sourceMedia, { dev: true }));
    },
  }] },
});
