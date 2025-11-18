import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react({
      // Use React's babel plugin to allow JSX in .js files
      babel: {
        plugins: ['@babel/plugin-transform-react-jsx'],
      },
    }),
  ],
})