import { FlatCompat } from '@eslint/eslintrc';
import { createRequire } from 'node:module';
import path from 'node:path';

const compat = new FlatCompat({
  baseDirectory: import.meta.dirname,
  // Bun keeps the plugins beside eslint-config-next, not in this folder.
  resolvePluginsRelativeTo: path.dirname(createRequire(import.meta.url).resolve('eslint-config-next')),
});

const config = [
  { ignores: ['.next/**', '.next-dev/**', 'out/**', 'next-env.d.ts', 'public/**', 'test-results/**', 'playwright-report/**'] },
  ...compat.extends('next/core-web-vitals', 'next/typescript'),
];

export default config;
