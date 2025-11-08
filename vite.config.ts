import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react({
      babel: {
        plugins: [
          [
            'babel-plugin-react-compiler',
            {
              compilationMode: 'syntax',
            },
          ],
        ],
      },
    }),
  ],
  server: {
    port: 5175,
  },
  preview: {
    port: 4175,
  },
})
