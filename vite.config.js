import { defineConfig } from 'vite';

// Chrome blocks ES module requests from file: URLs. Ship one self-contained
// classic script so the same lesson runs from disk and on GitHub Pages.
export default defineConfig({
  root: 'src',
  publicDir: '../public',
  base: './',
  build: {
    outDir: '../docs',
    emptyOutDir: true,
    cssCodeSplit: false,
    modulePreload: false,
    rollupOptions: { output: { format: 'iife', inlineDynamicImports: true } },
  },
  plugins: [{
    name: 'local-lesson',
    apply: 'build',
    transformIndexHtml(html) {
      return html
        .replace('<script type="module" crossorigin src=', '<script defer src=')
        .replace('<link rel="stylesheet" crossorigin href=', '<link rel="stylesheet" href=');
    },
  }],
});
