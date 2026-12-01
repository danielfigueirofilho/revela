// Config dos pacotes em packages/*. O app tem a sua, em apps/app.
import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig([
  globalIgnores(['**/dist/**', '**/coverage/**', 'apps/**']),
  js.configs.recommended,
  tseslint.configs.recommended,
]);
