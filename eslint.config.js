import js from '@eslint/js'
import { defineConfig, globalIgnores } from 'eslint/config'
import tseslint from 'typescript-eslint'

export default defineConfig(
  globalIgnores(['dist', '.generated', 'test-results', 'playwright-report']),
  js.configs.recommended,
  tseslint.configs.recommended,
)
