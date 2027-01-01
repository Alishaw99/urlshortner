const path = require('node:path');
const { defineConfig } = require('vite');

module.exports = defineConfig({
  root: __dirname,
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: false,
      },
      '^/(?!src/|@vite/|@id/|@fs/|@react-refresh|favicon\\.ico$|$)[A-Za-z0-9_-]+/?$': {
        target: 'http://localhost:3001',
        changeOrigin: false,
      },
    },
  },
  build: {
    outDir: path.resolve(__dirname, 'dist'),
    emptyOutDir: true,
  },
});
