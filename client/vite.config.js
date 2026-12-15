import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./test/setup.js'],
    env: {
      VITE_EARSHOT_REALM_PATH: 'gno.land/r/test/earshot',
      VITE_DEMO_ADDRESS: 'g1manfred47kzduec920z88wfr64ylksmdcedlf5',
    },
  },
});
