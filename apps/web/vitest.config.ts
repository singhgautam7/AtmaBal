import path from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { alias: { '@data': path.resolve(__dirname, '../../data'), '@': path.resolve(__dirname, 'src') } },
  test: { include: ['tests/unit/**/*.test.{ts,tsx}'], server: { deps: { inline: ['next-intl', 'use-intl'] } } },
});
