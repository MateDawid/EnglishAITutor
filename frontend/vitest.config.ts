import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'happy-dom',
    setupFiles: './tests/__test_utils/setup.ts',
    server: {
      deps: {
        inline: [
          '@mui/material',
          '@mui/system',
          '@mui/styled-engine',
          '@mui/icons-material',
          'react-transition-group'],
      },
    },
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'json-summary', 'html'],
      exclude: [
        'node_modules/',
        'src/test/',
        '**/*.config.ts',
        '**/*.d.ts',
      ],
    },
  },
  resolve: {
    alias: [
      { find: '@', replacement: fileURLToPath(new URL('./src', import.meta.url)) },
      {
        find: /^react-transition-group\/TransitionGroupContext$/,
        replacement: fileURLToPath(
          new URL('./node_modules/react-transition-group/cjs/TransitionGroupContext.js', import.meta.url)
        ),
      },
    ],
    mainFields: ['module', 'main'],
    conditions: ['import', 'module', 'browser', 'default'],
  },
});
