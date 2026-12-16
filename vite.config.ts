import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Amplify provides these on every deployment, and `aws amplifygen3 local run` provides them locally.
// Both values are public by design; row-level security protects the data.
export default defineConfig({
  plugins: [react()],
  define: {
    __BACKEND_URL__: JSON.stringify(process.env.AMPLIFY_BACKEND_URL ?? ''),
    __BACKEND_KEY__: JSON.stringify(process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY ?? ''),
  },
})
