import { defineConfig } from 'vite'

// Local dev: base defaults to "/".
// GitHub Actions sets VITE_BASE_PATH to "/your-repo-name/" so assets load under Pages.
export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
})
